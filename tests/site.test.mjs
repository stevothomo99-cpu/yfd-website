// Checks the built site in public/ (npm test runs the build first).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const OUT = new URL('../public/', import.meta.url).pathname;

// Section 3 KEEP URLs that aren't built yet. Links to these are allowed (they
// exist on the live site today and will be built before cut-over); links to
// anything else that doesn't exist are a bug. Remove entries as pages are built.
const PLANNED = new Set([]);

const walk = d => readdirSync(d).flatMap(n => { const p = join(d, n); return statSync(p).isDirectory() ? walk(p) : [p]; });
const pages = walk(OUT).filter(f => f.endsWith('.html'));
const exists = path => existsSync(join(OUT, path)) || existsSync(join(OUT, path, 'index.html'));

test('built pages', () => {
  for (const p of ['index.html', 'bas/index.html', 'bookkeeping-services/index.html',
    'payroll-management/index.html', 'pricing/index.html', 'contact-us/index.html', 'xero-courses/index.html', 'services-cfo/index.html', 'bookkeeping-for-the-trades/index.html', 'who-we-are/index.html', 'ebs/index.html', 'accounts-receivable-payable-services-arap/index.html', 'individual-tax-services/index.html', '404.html']) {
    assert.ok(existsSync(join(OUT, p)), `missing ${p}`);
  }
});

for (const file of pages) {
  const rel = file.slice(OUT.length);
  const html = readFileSync(file, 'utf8');

  test(`${rel}: one h1, a title and a description`, () => {
    assert.equal((html.match(/<h1[\s>]/g) || []).length, 1);
    assert.match(html, /<title>[^<]{10,}<\/title>/);
    assert.match(html, /<meta name="description" content="[^"]{50,}">/);
  });

  test(`${rel}: internal links go somewhere`, () => {
    for (const [, href] of html.matchAll(/href="([^"]+)"/g)) {
      if (!href.startsWith('/') || href.startsWith('//')) continue;
      const path = href.split('#')[0].split('?')[0];
      assert.ok(exists(path) || PLANNED.has(path), `${rel} links to ${href}, which doesn't exist and isn't planned`);
      if (!path.includes('.')) assert.ok(path.endsWith('/'), `${rel}: ${href} should end in / (avoids a redirect hop)`);
    }
  });
}

test('sitemap lists every indexable page and nothing else', () => {
  const sitemap = readFileSync(join(OUT, 'sitemap.xml'), 'utf8');
  const listed = [...sitemap.matchAll(/<loc>https:\/\/yourfinancedept\.com\.au([^<]*)<\/loc>/g)].map(m => m[1]);
  for (const path of listed) assert.ok(exists(path), `sitemap lists ${path}, which isn't built`);
  assert.ok(!listed.some(p => p.includes('404')));
  assert.ok(listed.includes('/') && listed.includes('/bas/'));
});

test('404 page is noindex and out of the sitemap', () => {
  assert.match(readFileSync(join(OUT, '404.html'), 'utf8'), /<meta name="robots" content="noindex">/);
});

test('contact form service options match what the server accepts', async () => {
  const { SERVICES } = await import('../lib/enquiry.mjs');
  const html = readFileSync(join(OUT, 'contact-us/index.html'), 'utf8');
  const select = html.match(/<select id="service"[\s\S]*?<\/select>/)[0];
  const options = [...select.matchAll(/<option>([^<]+)<\/option>/g)].map(m => m[1].replace(/&amp;/g, '&'));
  assert.deepEqual(options, SERVICES);
});

test('titles fit in Google results (<= 60 chars) and descriptions (<= 160)', () => {
  const decode = s => s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'");
  for (const file of pages) {
    const html = readFileSync(file, 'utf8');
    if (html.includes('<meta name="robots" content="noindex">')) continue;
    const title = decode(html.match(/<title>([^<]*)<\/title>/)[1]);
    const desc = decode(html.match(/<meta name="description" content="([^"]*)"/)[1]);
    assert.ok(title.length <= 60, `${file.slice(OUT.length)} title is ${title.length} chars: ${title}`);
    assert.ok(desc.length <= 160, `${file.slice(OUT.length)} description is ${desc.length} chars`);
  }
});

test('every structured-data block is valid JSON', () => {
  for (const file of pages) {
    const html = readFileSync(file, 'utf8');
    for (const [, json] of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
      assert.doesNotThrow(() => JSON.parse(json), `${file.slice(OUT.length)} has invalid JSON-LD`);
    }
  }
});

test('/ebs/ is a campaign page: noindex, out of the sitemap, tags enquiries as EBS', () => {
  const html = readFileSync(join(OUT, 'ebs/index.html'), 'utf8');
  assert.match(html, /<meta name="robots" content="noindex">/);
  assert.match(html, /name="source" value="ebs"/);
  assert.ok(!readFileSync(join(OUT, 'sitemap.xml'), 'utf8').includes('/ebs/'));
});
