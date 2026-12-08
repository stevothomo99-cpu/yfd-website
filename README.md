# yourfinancedept.com.au — static rebuild

Replaces the WordPress/Elementor site with plain HTML/CSS on Vercel.
Source brief: SharePoint → Marketing → `2027 YFD Rebuild/YFD-website-rebuild-findings.md`
(Search Console data, URL map, competitor notes, open questions). Read it before changing the URL plan.

## Layout

```
src/pages/           one file per page: <slug>/index.html = /<slug>/ (inside of <main> + a meta block)
src/layout.html      shared <head>, header and footer
src/assets/          css, logo, favicon
src/jsonld-org.html  structured data for the home page
scripts/build.mjs    stitches pages into the layout -> public/ (+ sitemap.xml, robots.txt). No dependencies.
api/enquiry.mjs      contact form -> HubSpot (Vercel function)
lib/enquiry.mjs      validation + HubSpot payloads (pure, tested)
vercel.json          build, trailing slashes, www -> apex, every 301, security headers
tests/               redirects, built-site checks (links, titles, sitemap), enquiry handler
```

`public/` is build output and is not committed. `npm install && npm test` builds and runs every check.
To add a page: create `src/pages/<slug>/index.html` with the meta block (see `scripts/build.mjs`), and
remove the slug from `PLANNED` in `tests/site.test.mjs`.

## Contact form -> HubSpot

`/api/enquiry/` creates (or reuses) the HubSpot contact, adds the message as a note, and opens a deal if a
pipeline is configured. Set these in Vercel -> Project -> Settings -> Environment Variables:

| Variable | |
|---|---|
| `HUBSPOT_TOKEN` | Required. Private app token with `crm.objects.contacts.write` and `crm.objects.deals.write` |
| `HUBSPOT_YFD_PIPELINE_ID`, `HUBSPOT_YFD_STAGE_ID` | Optional. Pipeline and entry stage for website enquiries. Without them, enquiries arrive as contact + note only |

Without `HUBSPOT_TOKEN` the form shows "please call or email" instead of failing silently.

## Rules that are easy to get wrong

- **Trailing slashes everywhere** (`"trailingSlash": true`): it matches the URLs Google has indexed.
- **Every redirect `source` for a single page ends in `{/}?`.** Vercel adds the trailing slash *before*
  it checks redirects, and matches sources strictly, so `"/old-page"` never matches and the old URL
  404s. Wildcards use a regex (`/product/(.*)`). `npm test` fails if this regresses.
- Redirects are `301` (`statusCode`), not `"permanent": true` (that sends 308).
- `sitemap.xml` lists **only pages that exist**. Add each page as it is built.
- Brand: blue `#00BDF7` and grey `#4F4F4F` (sampled from the logo). `#00BDF7` is too light for text
  on white, so links and buttons use `--blue-ink` `#0074A3`. Bright blue is for accents and dark backgrounds.
- Correct ABN: **95 129 679 205**. BAS Agent 26084454.

## Site structure (proposed, from brief §7)

| URL | Page | Status |
|---|---|---|
| `/` | Home: tradie headline, proof bar, 3 services, who we help, how it works, SiteMargin, reviews, FAQ | **Built** |
| `/bookkeeping-services/` | Outsourced bookkeeping (absorbs bank reconciliation) | **Built** |
| `/bas/` | BAS agent services (biggest page: 78k impressions) | **Built** |
| `/payroll-management/` | Payroll / outsourced payroll | **Built** |
| `/services-cfo/` | CFO, management accounting, cash flow, financial statements, mentorship | To build |
| `/pricing/` | From $250/month, fixed fee | **Built** |
| `/who-we-are/` | About + team | To build |
| `/contact-us/` | Contact + HubSpot enquiry form | **Built** |
| `/bookkeeping-for-the-trades/` | Trades & Construction niche | To build |
| new | Tech & cybersecurity startups niche | To build (needs Q5; URL TBD) |
| `/accounts-receivable-payable-services-arap/` | AR/AP (45 clicks, kept) | To build |
| `/individual-tax-services/` | Tax returns (absorbs small-business tax + income tax returns) | To build (Q3) |
| `/xero-courses/` | Short page linking to the course platform | To build (Q4) |
| `/blog/` + evergreen articles | Same slugs as today | To migrate |
| `/ebs/` | Campaign page, `noindex` | To build |

Every KEEP URL above is checked by `tests/redirects.test.mjs` to make sure it is never redirected.

## Redirects in `vercel.json` (brief §3–4)

- `www.` → `https://yourfinancedept.com.au` (path kept). Also set the apex as primary in Vercel → Domains.
- `/what-we-do/`, `/how-we-help/` → `/` (live site sends `/what-we-do` to `/how-we-help/`, which now 404s)
- `/bank-reconciliation/` → `/bookkeeping-services/`
- Old article slug `/financial-service-roles-…` → `/whats-the-difference-between-a-bas-agent-a-tax-agent-and-an-accountant/`
- Financial statements, income statements, cash flow, management accounting, virtual CFO, mentorship,
  the $50,000 mentor grant post → `/services-cfo/`
- Small business tax, income tax returns → `/individual-tax-services/` *(provisional, Q3)*
- All four location pages (Brisbane, Sunshine Coast, Gold Coast, Sydney) → `/bookkeeping-services/`. Decided 8 Dec 2026:
  YFD is Brisbane-based and works Australia-wide; one address (Level 27, Santos Place). The pages earned 22 clicks
  in 16 months. Sunshine Coast local search is served by the separate Beyond the Cloud Bookkeeping site, which
  still brings in leads; YFD shouldn't compete with it.
- All course/shop plumbing (`/product/*`, `/courses/*`, `/product-category/*`, `/edwiser-*`, `/shop/`,
  `/shop-2/`, `/eb-*`, `/my-courses-new/`, `/short-courses/`, `/training-services/`) → `/xero-courses/`
  *(provisional: repoint to Thinkific once the school URL exists, Q4)*
- Yoast sitemaps → `/sitemap.xml`
- Left to 404 on purpose: `/my-account/`, `/user-account*`, `/thank-you-for-purchase/`, `/refund_returns/`,
  `/blog/page/N/`, `?page_id=` URLs, `/wp-content/*`

## Open questions (brief §8)

1. ~~Starting price~~ — from $250/month
2. ~~Location pages~~ — all redirected; "Australia-wide", one address
3. `/financial-mentorship/` and `/individual-tax-services/`: separate pages? (currently: mentorship folded into CFO; tax kept as the one tax page)
4. Thinkific confirmed?
5. OK to name Plerion / Circumvent / Damn Secure?
6. Reviews/testimonials: home uses 3 of the Google reviews shown on the current site
7. ~~Enquiry destination~~ — HubSpot (no YFD pipeline exists yet; see "Contact form")
8. Meta Pixel + GA4: not added yet; add at cut-over

## Cut-over checklist

See brief §10. Not before every KEEP page exists, or those URLs 404.
