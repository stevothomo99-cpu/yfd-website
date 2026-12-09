// POST /api/enquiry/ - contact form -> HubSpot.
// Creates (or finds) the contact, attaches the message as a note, and opens a
// deal when a pipeline is configured.
//
// Vercel environment variables (Project -> Settings -> Environment Variables):
//   HUBSPOT_TOKEN              required. Private app token with
//                              crm.objects.contacts.write + crm.objects.deals.write
//   HUBSPOT_YFD_PIPELINE_ID    optional. Deal pipeline for website enquiries.
//   HUBSPOT_YFD_STAGE_ID       optional. Entry stage in that pipeline.
//   HUBSPOT_OWNER_ID           optional. Owner for NEW contacts and every deal (existing contacts keep theirs).
// Without the two pipeline variables, enquiries still arrive as a contact + note.
import { validateEnquiry, contactProperties, dealProperties, noteBody, existingContactId } from '../lib/enquiry.mjs';

const HS = 'https://api.hubapi.com';
const escapeHtml = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

async function hs(path, method, body) {
  const res = await fetch(HS + path, {
    method,
    headers: { Authorization: `Bearer ${process.env.HUBSPOT_TOKEN}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  return { ok: res.ok, status: res.status, data };
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'method_not_allowed' });
  }
  if (!process.env.HUBSPOT_TOKEN) {
    console.error('enquiry: HUBSPOT_TOKEN is not set');
    return res.status(503).json({ error: 'not_configured' });
  }

  let body = req.body;
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch { body = null; } }
  const result = validateEnquiry(body);
  if (result.spam) return res.status(200).json({ ok: true });
  if (result.errors) return res.status(400).json({ error: 'invalid', fields: result.errors });
  const d = result.data;

  try {
    // 1. Contact (create, or reuse the existing one - never overwrite it).
    let contactId;
    const c = await hs('/crm/v3/objects/contacts', 'POST', { properties: contactProperties(d, process.env.HUBSPOT_OWNER_ID) });
    if (c.ok) contactId = c.data.id;
    else if (c.status === 409) contactId = existingContactId(c.data.message);
    if (!contactId) throw new Error(`contact create failed: ${c.status} ${c.data.message || ''}`);

    // 2. Deal, if a pipeline is configured.
    let dealId = null;
    const pipeline = process.env.HUBSPOT_YFD_PIPELINE_ID;
    const stage = process.env.HUBSPOT_YFD_STAGE_ID;
    if (pipeline && stage) {
      const deal = await hs('/crm/v3/objects/deals', 'POST', {
        properties: dealProperties(d, pipeline, stage, process.env.HUBSPOT_OWNER_ID),
        associations: [{ to: { id: contactId }, types: [{ associationCategory: 'HUBSPOT_DEFINED', associationTypeId: 3 }] }],
      });
      if (deal.ok) dealId = deal.data.id;
      else console.error('enquiry: deal create failed', deal.status, deal.data.message);
    }

    // 3. The message itself, as a note on the contact (and deal).
    const associations = [{ to: { id: contactId }, types: [{ associationCategory: 'HUBSPOT_DEFINED', associationTypeId: 202 }] }];
    if (dealId) associations.push({ to: { id: dealId }, types: [{ associationCategory: 'HUBSPOT_DEFINED', associationTypeId: 214 }] });
    const note = await hs('/crm/v3/objects/notes', 'POST', {
      properties: { hs_timestamp: new Date().toISOString(), hs_note_body: escapeHtml(noteBody(d)).replace(/\n/g, '<br>') },
      associations,
    });
    if (!note.ok) console.error('enquiry: note create failed', note.status, note.data.message);

    return res.status(200).json({ ok: true });
  } catch (err) {
    console.error('enquiry:', err);
    return res.status(502).json({ error: 'hubspot_failed' });
  }
}
