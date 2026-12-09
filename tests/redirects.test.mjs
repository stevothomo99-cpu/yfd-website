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
import { readFileSync, existsSync } from 'node:fs';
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
  ['/becoming-a-bookkeeper-things-you-need-to-know-to-be-competitive-in-the-business/', '/xero-courses/'],
  ['/surviving-covid-19-a-blueprint-for-small-businesses/', '/blog/'],
  ['/surviving-covid-19-blueprint-for-small-businesses/', '/blog/'],
  ['/covid-19-government-stimulus-package-for-small-business/', '/blog/'],
  ['/impact-of-covid-19-on-small-business-accounting/', '/blog/'],
  ['/5-cost-cutting-tips-for-the-savvy-cfo-ceo/', '/services-cfo/'],
  ['/a-business-growth-planning-checklist/', '/services-cfo/'],
  ['/how-to-grow-your-business-10-tried-and-true-ways/', '/services-cfo/'],
  ['/how-a-board-can-influence-an-sme-business/', '/services-cfo/'],
  ['/cash-flow-management-tips-for-smes/', '/services-cfo/'],
  ['/business-dashboards-can-you-see-whats-coming-6/', '/services-cfo/'],
  ['/7-effective-management-tips-for-the-modern-finance-department/', '/services-cfo/'],
  ['/cashflow-forecasting-the-key-to-survival/', '/services-cfo/'],
  ['/your-finance-department-acquires-beyond-the-cloud-bookkeeping/', '/who-we-are/'],
  ['/top-5-tips-for-your-online-e-commerce-store-accounting/', '/bookkeeping-services/'],
  ['/how-to-get-the-right-accounting-services-for-your-business/', '/bookkeeping-services/'],
  ['/outsource-your-bookkeeping/', '/bookkeeping-services/'],
  ['/keep-your-books-in-order-with-xero-bookkeeping-software/', '/bookkeeping-services/'],
  ['/3-handy-tips-to-keep-in-mind-when-hiring-a-bookkeeper/', '/bookkeeping-services/'],
  ['/bookkeeping-basics-concepts-and-definitions-you-need-for-your-business/', '/10-tips-for-better-small-business-bookkeeping/'],
  ['/bookkeepers-accountants-and-cfos-your-guide-to-financial-service-roles-and-which-of-them-your-business-needs/', '/whats-the-difference-between-a-bas-agent-a-tax-agent-and-an-accountant/'],
  ['/business-activity-and-tax-tips/', '/bas/'],
  ['/learn-about-your-small-business-tax-obligations-and-how-to-prepare-for-it/', '/individual-tax-services/'],
  ['/tax-returns-101-what-you-need-to-know-about-lodging-a-late-or-outstanding-return/', '/individual-tax-services/'],
  ['/tax-offsets-and-how-you-can-use-it-to-benefit-your-small-business/', '/individual-tax-services/'],
  ['/4-tax-season-tips-for-small-business-owners/', '/individual-tax-services/'],
  ['/blog/page/2/', '/blog/'],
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
  '/5-crucial-factors-to-consider-when-checking-your-business-financial-health/',
  '/what-is-a-bank-reconciliation-and-why-does-your-business-need-it/',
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

// Every post in the old site's post-sitemap.xml (pulled 9 Dec 2026) must still resolve: kept, or redirected once.
const OLD_POSTS = [
  "/blog/",
  "/becoming-a-bookkeeper-things-you-need-to-know-to-be-competitive-in-the-business/",
  "/surviving-covid-19-a-blueprint-for-small-businesses/",
  "/surviving-covid-19-blueprint-for-small-businesses/",
  "/covid-19-government-stimulus-package-for-small-business/",
  "/impact-of-covid-19-on-small-business-accounting/",
  "/5-cost-cutting-tips-for-the-savvy-cfo-ceo/",
  "/a-business-growth-planning-checklist/",
  "/how-to-grow-your-business-10-tried-and-true-ways/",
  "/how-a-board-can-influence-an-sme-business/",
  "/cash-flow-management-tips-for-smes/",
  "/business-dashboards-can-you-see-whats-coming-6/",
  "/7-effective-management-tips-for-the-modern-finance-department/",
  "/cashflow-forecasting-the-key-to-survival/",
  "/your-finance-department-acquires-beyond-the-cloud-bookkeeping/",
  "/top-5-tips-for-your-online-e-commerce-store-accounting/",
  "/how-to-get-the-right-accounting-services-for-your-business/",
  "/outsource-your-bookkeeping/",
  "/keep-your-books-in-order-with-xero-bookkeeping-software/",
  "/3-handy-tips-to-keep-in-mind-when-hiring-a-bookkeeper/",
  "/bookkeeping-basics-concepts-and-definitions-you-need-for-your-business/",
  "/bookkeepers-accountants-and-cfos-your-guide-to-financial-service-roles-and-which-of-them-your-business-needs/",
  "/business-activity-and-tax-tips/",
  "/learn-about-your-small-business-tax-obligations-and-how-to-prepare-for-it/",
  "/tax-returns-101-what-you-need-to-know-about-lodging-a-late-or-outstanding-return/",
  "/tax-offsets-and-how-you-can-use-it-to-benefit-your-small-business/",
  "/4-tax-season-tips-for-small-business-owners/",
  "/what-is-a-bank-reconciliation-and-why-does-your-business-need-it/",
  "/whats-the-difference-between-a-bas-agent-a-tax-agent-and-an-accountant/",
  "/6-common-bookkeeping-mistakes-on-your-xero-file-and-how-to-avoid-them/",
  "/10-tips-for-better-small-business-bookkeeping/",
  "/5-crucial-factors-to-consider-when-checking-your-business-financial-health/",
  "/hiring-virtual-cfo-services/",
  "/get-up-to-50000-towards-engaging-a-business-mentor-or-financial-advisor/",
  "/bookkeeping-for-the-trades/"
];

test('every old blog post is kept or redirected (at most one hop)', () => {
  for (const url of OLD_POSTS) {
    const r = resolve(APEX, url);
    assert.ok(r.hops.length <= 1, `${url} takes ${r.hops.length} hops`);
    assert.ok(r.path.endsWith('/'), `${url} -> ${r.path}`);
  }
});

// Every page in the old site's page-sitemap.xml (pulled 9 Dec 2026), plus /privacy-policy/, must still resolve.
// (/ebs/ is excluded until the campaign page is built.)
const OLD_PAGES = [
  "/",
  "/income-statement-preparation/",
  "/individual-tax-services/",
  "/accounting-bookkeeping-gold-coast/",
  "/accounting-sunshine-coast/",
  "/services-cfo/",
  "/cash-flow-management/",
  "/financial-mentorship/",
  "/small-business-tax-services/",
  "/income-tax-returns/",
  "/who-we-are/",
  "/management-accounting-services/",
  "/payroll-management/",
  "/accounts-receivable-payable-services-arap/",
  "/financial-statement-preparation/",
  "/accounting-brisbane/",
  "/accounting-sydney/",
  "/bookkeeping-services/",
  "/bas/",
  "/thank-you-for-purchase/",
  "/eb-my-courses/",
  "/user-account/",
  "/my-account/",
  "/refund_returns/",
  "/shop/",
  "/enroll-students/",
  "/short-courses/",
  "/xero-courses/",
  "/checkout/",
  "/eb-all-courses/",
  "/eb-single-course/",
  "/user-account-new/",
  "/user-account-new-2/",
  "/my-courses-new/",
  "/edwiser-shop/",
  "/edwiser-single-product/",
  "/edwiser-cart/",
  "/edwiser-checkout/",
  "/edwiser-thank-you-for-purchase/",
  "/enroll-students-new/",
  "/cart/",
  "/privacy-policy/"
];

test('every old page is kept or redirected (at most one hop)', () => {
  const built = p => existsSync(new URL('../public' + p + 'index.html', import.meta.url));
  for (const url of OLD_PAGES) {
    const r = resolve(APEX, url);
    assert.ok(r.hops.length <= 1, `${url} takes ${r.hops.length} hops`);
    assert.ok(r.hops.length === 1 || built(url), `${url} is neither redirected nor built`);
  }
});
