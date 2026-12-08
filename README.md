# yourfinancedept.com.au — static rebuild

Replaces the WordPress/Elementor site with plain HTML/CSS on Vercel.
Source brief: SharePoint → Marketing → `2027 YFD Rebuild/YFD-website-rebuild-findings.md`
(Search Console data, URL map, competitor notes, open questions). Read it before changing the URL plan.

## Layout

```
public/            everything Vercel serves (outputDirectory)
  index.html       home
  404.html         noindex, links to the main pages
  assets/css/site.css
  assets/img/      logo.png, logo-footer.png (white), favicon.png
  robots.txt, sitemap.xml
vercel.json        trailing slashes, www → apex, every 301, security headers
tests/             redirect map checked with Vercel's own route compiler
```

No build step, no framework. `npm test` runs the redirect tests (`npm install` first).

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
| `/bookkeeping-services/` | Outsourced bookkeeping (absorbs bank reconciliation) | To build |
| `/bas/` | BAS agent services (biggest page: 78k impressions) | To build |
| `/payroll-management/` | Payroll / outsourced payroll | To build |
| `/services-cfo/` | CFO, management accounting, cash flow, financial statements, mentorship | To build |
| `/pricing/` | "From $X/month", fixed fee | To build (needs Q1) |
| `/who-we-are/` | About + team | To build |
| `/contact-us/` | Contact + enquiry form | To build (needs Q7) |
| `/bookkeeping-for-the-trades/` | Trades & Construction niche | To build |
| new | Tech & cybersecurity startups niche | To build (needs Q5; URL TBD) |
| `/accounting-brisbane/`, `/accounting-sunshine-coast/` | Location pages with real local content | To build |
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
- Gold Coast, Sydney location pages → `/bookkeeping-services/` *(provisional, Q2)*
- All course/shop plumbing (`/product/*`, `/courses/*`, `/product-category/*`, `/edwiser-*`, `/shop/`,
  `/shop-2/`, `/eb-*`, `/my-courses-new/`, `/short-courses/`, `/training-services/`) → `/xero-courses/`
  *(provisional: repoint to Thinkific once the school URL exists, Q4)*
- Yoast sitemaps → `/sitemap.xml`
- Left to 404 on purpose: `/my-account/`, `/user-account*`, `/thank-you-for-purchase/`, `/refund_returns/`,
  `/blog/page/N/`, `?page_id=` URLs, `/wp-content/*`

## Open questions (brief §8)

1. Starting price for `/pricing/` and service pages
2. Gold Coast / Sydney: keep or redirect (currently redirected)
3. `/financial-mentorship/` and `/individual-tax-services/`: separate pages? (currently: mentorship folded into CFO; tax kept as the one tax page)
4. Thinkific confirmed?
5. OK to name Plerion / Circumvent / Damn Secure?
6. Reviews/testimonials: home uses 3 of the Google reviews shown on the current site
7. Enquiry destination: HubSpot form?
8. Meta Pixel + GA4: not added yet; add at cut-over

## Cut-over checklist

See brief §10. Not before every KEEP page exists, or those URLs 404.
