// Checks vercel.json's redirect map against the URL plan in README.md, using
// Vercel's own route compiler (@vercel/routing-utils) so the patterns are
// matched exactly as Vercel will match them.
//
// Why this exists: with "trailingSlash": true, Vercel adds the slash BEFORE
// it checks the redirects, and compiled sources match strictly. A source
// written as "/old-page" therefore never matches and the old URL 404s.
// Sources need a "{/}?" suffix (or a regex), and this test catches that.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { getTransformedRoutes } from '@vercel/routing-utils';

const config = JSON.parse(readFileSync(new URL('../vercel.json', import.meta.url)));
const { routes, error } = getTransformedRoutes(config);
const APEX = 'yourfinancedept.com.au';

// Follow redirects the way a browser would. Returns the final host+path
// and the list of hops.
function resolve(host, path) {
  const hops = [];
  for (let i = 0; i < 6; i++) {
    let next = null;
    for (const r of routes) {
      if (r.handle || !r.src) continue;
      const m = path.match(new RegExp(r.src));
      if (!m) continue;
      if (r.has && !r.has.every(h => h.type === 'host' && h.value === host)) continue;
      if (!(r.status && r.headers?.Location)) continue;
      const loc = r.headers.Location.replace(/\$(\d+)/g, (_, n) => m[n] ?? '');
      const abs = loc.match(/^https?:\/\/([^/]+)(\/.*)?$/);
      next = { status: r.status, host: abs ? abs[1] : host, path: abs ? (abs[2] || '/') : loc };
      break;
    }
    if (!next) return { host, path, hops };
    hops.push(next.status);
    ({ host, path } = next);
  }
  throw new Error(`redirect loop starting at ${host}${path}`);
}

test('vercel.json compiles', () => {
  assert.equal(error, null);
});

// [old URL, where it must end up]
const MOVED = [
  ['/what-we-do/', '/'],
  ['/how-we-help/', '/'],
  ['/bank-reconciliation/', '/bookkeeping-services/'],
  ['/financial-service-roles-whats-the-difference-between-a-bas-agent-a-tax-agent-and-an-accountant/',
    '/whats-the-difference-between-a-bas-agent-a-tax-agent-and-an-accountant/'],
  ['/financial-statement-preparation/', '/services-cfo/'],
  ['/income-statement-preparation/', '/services-cfo/'],
  ['/cash-flow-management/', '/services-cfo/'],
  ['/management-accounting-services/', '/services-cfo/'],
  ['/hiring-virtual-cfo-services/', '/services-cfo/'],
  ['/financial-mentorship/', '/services-cfo/'],
  ['/get-up-to-50000-towards-engaging-a-business-mentor-or-financial-advisor/', '/services-cfo/'],
  ['/small-business-tax-services/', '/individual-tax-services/'],
  ['/income-tax-returns/', '/individual-tax-services/'],
  ['/accounting-bookkeeping-gold-coast/', '/bookkeeping-services/'],
  ['/accounting-sydney/', '/bookkeeping-services/'],
  ['/accounting-brisbane/', '/bookkeeping-services/'],
  ['/accounting-sunshine-coast/', '/bookkeeping-services/'],
  ['/product/xero-training-advanced/', '/xero-courses/'],
  ['/product/xero-training-master-class/', '/xero-courses/'],
  ['/product/xero-training-payroll/', '/xero-courses/'],
  ['/product/xero-training-standard/', '/xero-courses/'],
  ['/product/xero-training-payroll-standard/', '/xero-courses/'],
  ['/product/xero-training-advanced-payroll/', '/xero-courses/'],
  ['/product-category/certificate-in-xero/', '/xero-courses/'],
  ['/courses/certificate-in-xero-master-class/', '/xero-courses/'],
  ['/courses/certificate-in-xero-master-class/feed/', '/xero-courses/'],
  ['/short-courses/', '/xero-courses/'],
  ['/training-services/', '/xero-courses/'],
  ['/eb-my-courses/', '/xero-courses/'],
  ['/eb-all-courses/', '/xero-courses/'],
  ['/my-courses-new/', '/xero-courses/'],
  ['/shop/', '/xero-courses/'],
  ['/shop-2/', '/xero-courses/'],
  ['/edwiser-shop/', '/xero-courses/'],
  ['/edwiser-cart/', '/xero-courses/'],
  ['/edwiser-checkout/', '/xero-courses/'],
  ['/edwiser-single-product/false/', '/xero-courses/'],
  ['/sitemap_index.xml', '/sitemap.xml'],
  ['/page-sitemap.xml', '/sitemap.xml'],
  ['/post-sitemap.xml', '/sitemap.xml'],
];

for (const [from, to] of MOVED) {
  test(`${from} → ${to} (one 301)`, () => {
    const r = resolve(APEX, from);
    assert.equal(r.path, to);
    assert.deepEqual(r.hops, [301]);
  });
  if (from.endsWith('/')) {
    test(`${from.slice(0, -1)} (no slash) still reaches ${to}`, () => {
      assert.equal(resolve(APEX, from.slice(0, -1)).path, to);
    });
  }
}

// Section 3 "KEEP" URLs: must be served as-is, never redirected.
const KEEP = [
  '/', '/bas/', '/who-we-are/', '/accounts-receivable-payable-services-arap/', '/pricing/',
  '/xero-courses/', '/bookkeeping-services/', '/services-cfo/', '/payroll-management/',
  '/bookkeeping-for-the-trades/',
  '/individual-tax-services/', '/contact-us/', '/blog/', '/ebs/',
  '/whats-the-difference-between-a-bas-agent-a-tax-agent-and-an-accountant/',
  '/6-common-bookkeeping-mistakes-on-your-xero-file-and-how-to-avoid-them/',
  '/10-tips-for-better-small-business-bookkeeping/',
  '/7-effective-management-tips-for-the-modern-finance-department/',
  '/5-crucial-factors-to-consider-when-checking-your-business-financial-health/',
  '/how-to-grow-your-business-10-tried-and-true-ways/',
  '/what-is-a-bank-reconciliation-and-why-does-your-business-need-it/',
  '/bookkeeping-basics-concepts-and-definitions-you-need-for-your-business/',
  '/sitemap.xml', '/robots.txt',
];

for (const url of KEEP) {
  test(`KEEP ${url} is not redirected`, () => {
    const r = resolve(APEX, url);
    assert.equal(r.path, url);
    assert.deepEqual(r.hops, []);
  });
}

test('www → apex, path preserved, single 301', () => {
  for (const p of ['/', '/contact-us/', '/bas/']) {
    const r = resolve(`www.${APEX}`, p);
    assert.equal(r.host, APEX);
    assert.equal(r.path, p);
    assert.deepEqual(r.hops, [301]);
  }
});

test('missing trailing slash is added (matches the indexed URLs)', () => {
  assert.equal(resolve(APEX, '/services-cfo').path, '/services-cfo/');
  assert.equal(resolve(APEX, '/who-we-are').path, '/who-we-are/');
});
