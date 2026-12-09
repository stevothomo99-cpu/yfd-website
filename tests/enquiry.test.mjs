import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateEnquiry, contactProperties, dealProperties, noteBody, existingContactId } from '../lib/enquiry.mjs';
import handler from '../api/enquiry.mjs';

const NOW = 1_800_000_000_000;
const good = { firstname: ' Sam ', lastname: 'Lee', email: ' Sam@Example.com ', phone: '0400 000 000',
  company: 'Lee Building', service: 'Payroll', message: 'Need help', started: NOW - 60_000 };

test('valid enquiry is cleaned', () => {
  const r = validateEnquiry(good, NOW);
  assert.equal(r.data.firstname, 'Sam');
  assert.equal(r.data.email, 'sam@example.com');
});

test('missing name, bad email and empty message are rejected', () => {
  const r = validateEnquiry({ email: 'nope', started: NOW - 60_000 }, NOW);
  assert.deepEqual(Object.keys(r.errors).sort(), ['email', 'firstname', 'message']);
});

test('unknown service is rejected', () => {
  assert.ok(validateEnquiry({ ...good, service: 'Crypto' }, NOW).errors.service);
});

test('honeypot and too-fast submissions are treated as spam', () => {
  assert.equal(validateEnquiry({ ...good, website: 'http://spam' }, NOW).spam, true);
  assert.equal(validateEnquiry({ ...good, started: NOW - 500 }, NOW).spam, true);
});

test('known source is recorded; unknown source ignored', () => {
  const d = validateEnquiry({ ...good, source: 'ebs' }, NOW).data;
  assert.equal(d.source, 'EBS Summit');
  assert.equal(dealProperties(d, 'p', 's').dealname, 'YFD website enquiry (EBS Summit) - Lee Building');
  assert.match(noteBody(d), /Source: EBS Summit/);
  assert.equal(validateEnquiry({ ...good, source: '<script>' }, NOW).data.source, '');
});

test('HubSpot payloads', () => {
  const d = validateEnquiry(good, NOW).data;
  assert.deepEqual(contactProperties(d), { email: 'sam@example.com', firstname: 'Sam', lifecyclestage: 'lead',
    lastname: 'Lee', phone: '0400 000 000', company: 'Lee Building' });
  const deal = dealProperties(d, 'p1', 's1');
  assert.equal(deal.dealname, 'YFD website enquiry - Lee Building');
  assert.equal(deal.pipeline, 'p1');
  assert.match(noteBody(d), /Interested in: Payroll[\s\S]*Need help$/);
  assert.equal(existingContactId('Contact already exists. Existing ID: 987'), '987');
});

// ── handler, against a fake HubSpot ──────────────────────────
function fakeRes() {
  return { code: 0, body: null, headers: {},
    status(c) { this.code = c; return this; }, json(b) { this.body = b; return this; },
    setHeader(k, v) { this.headers[k] = v; } };
}

async function run(body, { env = {}, replies = {} } = {}) {
  const calls = [];
  const saved = { ...process.env };
  Object.assign(process.env, { HUBSPOT_TOKEN: 'test' }, env);
  const realFetch = globalThis.fetch;
  globalThis.fetch = async (url, init) => {
    const path = new URL(url).pathname;
    calls.push({ path, body: JSON.parse(init.body) });
    const [status, json] = replies[path] || [201, { id: String(calls.length) }];
    return { ok: status < 300, status, json: async () => json };
  };
  try {
    const res = fakeRes();
    await handler({ method: 'POST', body }, res);
    return { res, calls };
  } finally {
    globalThis.fetch = realFetch;
    process.env = saved;
  }
}

test('creates contact + note; no deal without a pipeline', async () => {
  const { res, calls } = await run({ ...good, started: Date.now() - 60_000 });
  assert.equal(res.code, 200);
  assert.deepEqual(calls.map(c => c.path), ['/crm/v3/objects/contacts', '/crm/v3/objects/notes']);
});

test('owner is set on new contacts and deals when configured', async () => {
  const { calls } = await run({ ...good, started: Date.now() - 60_000 },
    { env: { HUBSPOT_YFD_PIPELINE_ID: 'p1', HUBSPOT_YFD_STAGE_ID: 's1', HUBSPOT_OWNER_ID: '42' } });
  assert.equal(calls[0].body.properties.hubspot_owner_id, '42');
  assert.equal(calls[1].body.properties.hubspot_owner_id, '42');
});

test('no owner property when HUBSPOT_OWNER_ID is unset', () => {
  const d = validateEnquiry(good, NOW).data;
  assert.equal('hubspot_owner_id' in contactProperties(d), false);
  assert.equal('hubspot_owner_id' in dealProperties(d, 'p', 's'), false);
});

test('creates a deal when a pipeline is configured', async () => {
  const { calls } = await run({ ...good, started: Date.now() - 60_000 },
    { env: { HUBSPOT_YFD_PIPELINE_ID: 'p1', HUBSPOT_YFD_STAGE_ID: 's1' } });
  assert.deepEqual(calls.map(c => c.path), ['/crm/v3/objects/contacts', '/crm/v3/objects/deals', '/crm/v3/objects/notes']);
  assert.equal(calls[1].body.properties.dealstage, 's1');
  assert.equal(calls[2].body.associations.length, 2);
});

test('reuses an existing contact on 409', async () => {
  const { res, calls } = await run({ ...good, started: Date.now() - 60_000 },
    { replies: { '/crm/v3/objects/contacts': [409, { message: 'Contact already exists. Existing ID: 555' }] } });
  assert.equal(res.code, 200);
  assert.equal(calls[1].body.associations[0].to.id, '555');
});

test('visitor HTML is escaped in the note', async () => {
  const { calls } = await run({ ...good, message: '<img src=x onerror=alert(1)>', started: Date.now() - 60_000 });
  const note = calls.find(c => c.path === '/crm/v3/objects/notes').body.properties.hs_note_body;
  assert.ok(!note.includes('<img'));
  assert.ok(note.includes('&lt;img'));
});

test('spam gets a quiet 200 and touches nothing', async () => {
  const { res, calls } = await run({ ...good, website: 'x', started: Date.now() - 60_000 });
  assert.equal(res.code, 200);
  assert.equal(calls.length, 0);
});

test('missing token -> 503, HubSpot failure -> 502', async () => {
  const saved = process.env.HUBSPOT_TOKEN;
  delete process.env.HUBSPOT_TOKEN;
  const r1 = fakeRes(); await handler({ method: 'POST', body: good }, r1);
  if (saved !== undefined) process.env.HUBSPOT_TOKEN = saved;
  assert.equal(r1.code, 503);
  const { res } = await run({ ...good, started: Date.now() - 60_000 },
    { replies: { '/crm/v3/objects/contacts': [500, { message: 'boom' }] } });
  assert.equal(res.code, 502);
});
