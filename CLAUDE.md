# Your Finance Dept website: context for AI agents

Read this first. It is the hand-over document for anyone (person or AI agent) picking up this site.
**Keep it current:** every change to the site's structure, URLs, decisions, accounts or open questions
gets an update here in the same commit. Last updated 8 Dec 2026.

## What this is

The rebuild of **yourfinancedept.com.au** (Your Finance Department Pty Ltd, "YFD"): outsourced bookkeeping,
BAS agent, payroll and CFO services, Xero Gold Partner. Owner: Steve Thomas (founder, CFO). It replaces a
WordPress/Elementor/WooCommerce/Moodle site (~53 pages, 240 URLs known to Google) with a small static site
on Vercel. The live WordPress site stays untouched until cut-over.

- **Brief (source of truth for the plan):** SharePoint, Marketing site → `2027 YFD Rebuild/YFD-website-rebuild-findings.md`.
  Search Console data, the URL map (§3–4), search terms (§5), competitors (§6), structure (§7), open questions (§8),
  cut-over checklist (§10). Read it before changing the URL plan.
- **Repo:** `stevothomo99-cpu/yfd-website` (private). Work happens on `claude/...` branches.
- **Vercel:** team "Steve Thomas' projects" (`team_Cb9BIFM4iY37LI1RkNwyy0xU`), project **`yfd-website-d67g`**
  (`prj_ycmpYj6kduZjSkbOHaDIXCDpF505`), linked to the repo. Preview: https://yfd-website-d67g.vercel.app
  (Vercel login required). An empty, unlinked project called `yfd-website` also exists by accident and can be deleted.
- **Sister sites, kept separate on purpose:**
  - **SiteMargin** (sitemargin.com.au / app.sitemargin.com.au, repo `stevothomo99-cpu/profitlens`): YFD's own
    job-profit/WIP tool for construction. YFD links to it as its edge for builders; SiteMargin's footer credits YFD.
    Separate so either can be sold on its own.
  - **Beyond the Cloud Bookkeeping**: an older site for a business YFD bought ~10 years ago. It still brings in
    Sunshine Coast leads. Leave it alone; YFD deliberately does NOT target Sunshine Coast searches, so it doesn't
    compete with it.

## Decisions made (don't re-open without the owner)

| Decision | Date |
|---|---|
| Static HTML/CSS on Vercel, drop WordPress | brief |
| Keep URLs that earn traffic; 301 everything else that changes (brief §3–4) | brief |
| 5–6 core service pages instead of ~53 | brief |
| Niche pages: Trades & Construction first, then Tech/cybersecurity startups | brief |
| Campaign pages (e.g. `/ebs/`) are `noindex` | brief |
| Pricing shown as **from $250/month + GST** (bookkeeping + BAS, fixed monthly fee). Prices are ex-GST everywhere on the site | 8 Dec 2026 |
| Full-time outsourced staff still offered: Admin Assistant $2,800, Virtual Assistant $3,000, Experienced Bookkeeper $3,500 per month + GST (38 hrs/week, overseas-based, YFD-supported); on `/pricing/` | 8 Dec 2026 |
| `/xero-courses/` is a full course page (not a holding page) | 8 Dec 2026 |
| **No Thinkific** (too expensive for occasional sales). Plan, deferred until the owner asks: Stripe Payment Links (YFD has Stripe) for checkout + Articulate Rise "Publish to Web" exports hosted on this site at an unlisted, noindex path; the owner sends access and certificates by hand. Optional later: payment-verified access. Until then Enrol buttons go to the contact form | 8 Dec 2026 |
| Enquiries go to **HubSpot** (via `/api/enquiry/`) | 8 Dec 2026 |
| **No location pages.** "Brisbane-based, working with businesses Australia-wide." All four location URLs 301 to `/bookkeeping-services/` (22 clicks in 16 months between them). One address only: **Level 27, Santos Place, 32 Turbot Street, Brisbane City QLD 4000** | 8 Dec 2026 |
| "Xero Training" is in the main menu → `/xero-courses/` | 8 Dec 2026 |
| AR/AP page kept (earns clicks). Tax reworked as a bundle: "one place for all your needs", returns prepared by **our tax agent partners** (not named; the partner's Tax Agent 26046815 / ABN 91 615 420 338 are not shown) | 8 Dec 2026 |
| Stock photos: web-sized copies of the purchased iStock library live in the repo (`media-library/`, not published); only images a page uses are copied into `src/assets/img/` | 8 Dec 2026 |

## Business facts (use exactly these)

- Legal name: Your Finance Department Pty Ltd. Brand: "Your Finance Dept". Tagline (logo): "Adding Value | Supporting Growth".
- **ABN 95 129 679 205** (correct one; the old site also shows ABN 91 615 420 338 next to Tax Agent 26046815, which
  belongs to a separate tax entity and is not used on this site unless the owner says so).
- **Registered BAS Agent 26084454.** Xero Gold Partner.
- Phone **(07) 3707 3200**, email **helpme@yourfinancedept.com.au** (the old site's footer has a typo, `yourfinacedept`).
- Address: Level 27, Santos Place (above). The old site also lists Eagle Farm, Sunshine Coast (Birtinya) and Sydney
  (Pyrmont) offices: not used, by decision.
- **Team (confirmed by the owner, 8 Dec 2026):** all are Xero Certified Advisors. Steve Thomas (Founder, CFO, CA; 15+ years CFO, often PE-backed growth
  businesses); Phil Quinn (CFO, Chartered Accountant, 20+ years CFO/CEO; operates under the YFD name, happy to be
  listed); Joel Buenviaje (management accountant/bookkeeper; old site: CPA, ~10 years, lead financial modeller);
  Andre De Belen and Joshy Manzano (roles and bios still needed; the old site copied Joel's bio onto Andre); Kim
  (part-time admin & Xero trainer, Certified Xero Advisor). Mary Ann has left. The owner wants the team to look
  stronger: do that with real experience, credentials and photos, never invented people or stock models.
  **Offshore team, stated openly (owner's wording, 8 Dec 2026):** part of the bookkeeping team works from overseas;
  they have only ever worked on Australian clients and have been with/trained by YFD for an average of 5 years; they
  work DIRECTLY with clients (owner: so communication flows easily), overseen from Brisbane by the CFOs/accountants. On `/who-we-are/#where-we-work` and the home + bookkeeping FAQs. The 5-year average is the
  CORE team only: never apply it to the newly recruited full-time staff sold on `/pricing/`.
  Team photos: put square photos in `src/assets/img/team/<first-last>.jpg` (~400px) and replace the initials inside
  `<div class="avatar">` on `/who-we-are/` with `<img src="..." alt="Name">`. The owner will send photos.
- Xero courses (from the old WooCommerce shop): Standard, Advanced, Payroll $199 each; Dual Certificate (any two) $300;
  Master Class (all three) $499. About 8–10 hours per course for a beginner (owner, 9 Dec 2026; structured data uses
  10 h, Master Class 30 h). Self-paced, lifetime access, YFD certificate (not Xero's own certification).
  "Enrol" buttons go to `/contact-us/?service=xero-training` (preselects the form). Stripe Payment Links later (deferred).
- Reviews: 5.0 from 17 Google reviews (9 Dec 2026). **The rating, count and Google links live in `src/site.json`**
  (used as `{{site.key}}` in pages/layout): update the count there as reviews come in. Profile link (read reviews):
  share.google link; review link (write one): g.page/r/…/review, in the footer as "Leave us a Google review".
  Google Business Profile is verified, managed by the owner, address/phone match the site. The home page quotes three public Google reviews (Jon Harry, Marlene Curreen, Ben Price).
- **Never present stock-photo models as YFD staff or clients.** Don't name clients (Plerion, Circumvent, Damn Secure)
  until the owner confirms they've agreed.

## How the site is built

```
src/pages/           one file per page: <slug>/index.html is served at /<slug>/ (inside of <main> + a meta block)
src/layout.html      shared <head>, header, menus and footer
src/assets/          css, logo, favicon, images the pages use
src/jsonld-org.html  structured data (AccountingService) for the home page
scripts/build.mjs    stitches pages into the layout -> public/, writes sitemap.xml + robots.txt. No dependencies.
api/enquiry.mjs      Vercel function: contact form -> HubSpot
lib/enquiry.mjs      validation + HubSpot payloads (pure, tested)
media-library/       40 web-sized iStock photos (2000px), catalogue.md, contact sheets. NOT published: copy what you use into src/assets/img/
vercel.json          build command, trailing slashes, www -> apex, every 301, security headers
tests/               redirect map, built-site checks, enquiry handler (npm test)
```

- `public/` is build output, not committed. `npm install && npm test` builds and runs all checks (130+). Keep them passing.
- **Shared form:** the enquiry form lives in `src/partials/enquiry-form.html`; pages pull it in with
  `<!--include enquiry-form source=XYZ-->`. `source` must be a key in `SOURCES` (`lib/enquiry.mjs`) or it's ignored; add a
  key there for each new campaign page.
- **Page meta block** at the top of each page: `title`, `description` (both required), optional `noindex: true`,
  optional `jsonld: org|courses`. Blog articles add `published`, `updated` (YYYY-MM-DD) and `headline`; the build then
  emits Article structured data (author Steve Thomas, CA). New article = copy an existing one; add it to `/blog/`. See the comment at the top of `scripts/build.mjs`.
- **To add a page:** create `src/pages/<slug>/index.html`, remove the slug from `PLANNED` in `tests/site.test.mjs`,
  update the structure table below. The sitemap updates itself.
- Styles: one file, `src/assets/css/site.css`, CSS variables at the top. Reuse the existing patterns
  (`.page-hero`, `.split` + `.aside`, `.ticks`, `.card`, `.faq details`, `.cta-band`) rather than inventing new ones.
- No JavaScript framework. The only script is the contact form's, inline on `/contact-us/`.

## Rules that are easy to get wrong

- **Trailing slashes everywhere** (`"trailingSlash": true`): it matches the URLs Google has indexed. Internal links
  must end in `/` (a test enforces it).
- **Every redirect `source` for a single page ends in `{/}?`.** Vercel adds the trailing slash *before* it checks
  redirects and matches sources strictly, so `"/old-page"` never matches and the old URL 404s. Wildcards use a regex
  (`/product/(.*)`). Found by testing; `tests/redirects.test.mjs` uses Vercel's own route compiler and fails if it regresses.
- Redirects use `"statusCode": 301`, not `"permanent": true` (that sends 308).
- Every KEEP URL must never be redirected (tested). Before cut-over, every KEEP URL must also exist as a page.
- `sitemap.xml` lists only built, indexable pages (generated; tested).
- Brand colours from the logo: blue `#00BDF7`, grey `#4F4F4F`. `#00BDF7` is too light for text on white, so links and
  buttons use `--blue-ink` `#0074A3`; bright blue is for accents and dark backgrounds.
- Don't invent business policies, guarantees, response times or prices. Ask the owner. (Examples removed during the
  build: "no lock-in", "reply within one business day", "payroll priced per employee", "no set-up fee".)
- Tone for trades owners: don't promise they'll "stay on the tools" (owner: most want to get OFF them). Promise
  books sorted and the business running smoothly.
- Use the search terms from brief §5 in titles/H1s: *outsourced bookkeeping*, *BAS agent*, *payroll outsourcing*,
  *Xero training*, *CFO services*, *bookkeeping services for small business*.
- **Titles ≤ 60 characters, descriptions ≤ 160** (a test enforces it). Pattern: `<Search term> | Your Finance Dept`.
- **Search terms each page must keep** (from Search Console, SEO review 8 Dec 2026). Use each naturally 1–3 times in a
  heading, the intro or an FAQ; never stuff:
  - Bookkeeping: *bookkeeping services for small business*, *outsourced bookkeeping*, *small business bookkeeper*
  - BAS: *BAS agent services*, *registered BAS agent*, *BAS agent Brisbane*, *BAS accountant*
  - Payroll: *payroll management services*, *outsourced payroll services*, *payroll outsourcing (Australia)*
  - CFO: *CFO accounting services*, *cash flow management services*, *virtual CFO*
  - Xero courses: *Xero training*, *Xero payroll course*, *Xero payroll training*, *Xero training Brisbane*
  - Trades: *bookkeeping for tradies*, *construction bookkeeping*, *bookkeeper for builders/plumbers/electricians*
  - AR/AP: *ARAP accounting*. Tax: *small business tax*. Pricing: *outsourced bookkeeping rates*.
  - Who we are: *outsourced finance department*.
- Cross-link related services in the body text (payroll ↔ trades ↔ BAS ↔ tax ↔ bookkeeping ↔ CFO ↔ Xero courses).
- Contact-form text that ends up in HubSpot is HTML-escaped (notes render as HTML). Keep it that way.

## Trust badges (added 9 Dec 2026)

In `src/assets/img/badges/` (cropped from SharePoint → Marketing → Pictures): **TPB registered BAS agent 26084454**
(official, from `Pictures/logos/landscape_colour_26084454`), **Xero advisor certified** (official individual-certification
badge, `Pictures/Xero Gold Award/Xero advisor certified individual badge/Preferred version`; fine site-wide because every
team member is certified), **ICB** (`Pictures/Trust Icons/YFD2 ICB Logo.png`: the Institute's general crest at low
resolution; **swap for ICB's official "Member" logo** from the ICB member area). Shown in a band under the home proof bar,
in every footer, and TPB on the BAS page aside.
- **Xero Gold Partner: still NO official file.** `Pictures/Xero Gold Award/XeroGold.html` is only a saved link to another
  firm's site (davisandco.nz): never use it. Download the badge from Xero HQ → Partner Program → marketing/badges.
- `Pictures/Trust Icons/YFD1 CA Logo.jpg` (CA ANZ) is NOT used: firm logo only if YFD is a registered CA practice.
- `Pictures/Staff Head Shots` has photos of Joel and Kim (others are former staff: Mary Ann, Meryl, Roni, MB).
  **Owner: add team photos only once ALL six are available** (Steve, Phil, Joel, Andre, Joshy, Kim); initials until then.

### Original plan


Use only official, unaltered files, each within its owner's rules. Put them in `src/assets/img/badges/`.
- **Xero Gold Partner** badge: from Xero HQ → Partner Program → marketing/badges. Current tier only.
- **TPB registered agent symbol**: from tpb.gov.au, always shown with BAS Agent No. 26084454.
- **ICB (Institute of Certified Bookkeepers)**: YFD is a member (owner, 8 Dec 2026). Member logo from the ICB member area.
- **Xero Certified Advisor**: an individual certification. **Every team member holds it** (owner, 8 Dec 2026); shown as a
  text chip on each team card until the official badge arrives.
- **CA ANZ / CPA Australia**: Steve (CA), Phil (CA) and Joel (CPA) as personal designations only. Firm logos only if YFD is a
  registered CA/CPA practice (unconfirmed, so don't use them).
- Google 5.0: text stars + link to the Google reviews, never Google's logo as a badge.
Placement: badge strip under the home hero (replacing/joining the text proof bar), small row in the footer, advisor
badges on team cards.

## Images

**SiteMargin branding:** `src/assets/img/sitemargin/mark.svg` (navy/teal, for light backgrounds) and `mark-on-dark.svg`
(white/teal), copied from SiteMargin's own logo (repo `profitlens`, `CLAUDE_DESIGN.md`). Wordmark is HTML text: **Site**
navy `#0F2B46` + **Margin** teal `#0FA293` (on dark: white + `#14C2AE`), via the `.sm-logo` class. SiteMargin sections
use SiteMargin's teal for their button (`.btn-sm`), so the product keeps its own identity inside the YFD site. The
"Job margins" panel is labelled "Example data": keep it that way unless it's replaced with a real (anonymised) screenshot.

`media-library/catalogue.md` describes every photo with a fit rating. Findings: **no photo shows construction or trades
work**, none shows Xero, about a third look dated; a few show prominent faces (never caption as staff). Best picks:
538324564 (grey suit, sky-blue tie: CFO), 1277045496 (calculator on an ATO form: tax/BAS), 1093925980 (training class:
Xero courses), 865992446 (phone/email icons: contact), 1281725866, 1140300215, 613251286. 10 originals over 10 MB were not
processed (listed in the catalogue); originals for all are in SharePoint, Marketing → Pictures → Hi Res Copies.
iStock licence covers use on the website; keep the repo private and don't publish the whole library.

## Contact form -> HubSpot

`/api/enquiry/` creates or reuses the contact (never overwrites an existing one), adds the message as a note, and
opens a deal when a pipeline is configured. Honeypot field + 3-second minimum fill time instead of a captcha.

- HubSpot account: "Your Finance Department", portal **443338489** (UI `app-ap1.hubspot.com`). Shared with SiteMargin.
- Deal pipelines today: `default` "FocablyED" (not YFD's), and **"SiteMargin & YFD"** (`1998139849`), whose stages
  are SiteMargin's (Early Access Enquiry, Trial Started...). **There is no YFD sales pipeline yet.** The brief's
  intended one: Lead/Enquiry → Discovery Call → Proposal Sent → Client Won.
- Vercel env vars on `yfd-website-d67g`:
  - `HUBSPOT_TOKEN`: required (private app token, `crm.objects.contacts.write` + `crm.objects.deals.write`).
    **Set 9 Dec 2026** (Production; private app "YFD Website"). **Verified end to end:** a test enquiry created the
    contact (lifecycle Lead) and the note in HubSpot.
  - `HUBSPOT_YFD_PIPELINE_ID`, `HUBSPOT_YFD_STAGE_ID`: optional; without them enquiries arrive as contact + note only.
- The old site used an ActiveCampaign form (`[activecampaign form=8]`).

- **Deals (owner, 9 Dec 2026): use the existing "SiteMargin & YFD" pipeline.** Vercel env: `HUBSPOT_YFD_PIPELINE_ID`
  = `1998139849`, `HUBSPOT_YFD_STAGE_ID` = `3436662216` ("Early Access Enquiry", its first stage). Deals are named
  "YFD website enquiry - …", which keeps them out of SiteMargin's lifecycle sync (it only matches deal names starting
  "SiteMargin"; see profitlens `src/lib/hubspot.ts`). Don't rename them to start with "SiteMargin".
  `HUBSPOT_OWNER_ID` = `93857232` (Steven Thomas): owner of new contacts and every website deal, so they show in
  "My contacts/deals" (added after the owner couldn't find unowned test records).

## Site structure

| URL | Page | Status |
|---|---|---|
| `/` | Home: six industry tiles in "Who we work with" (trades, tech & startups, medical & allied health, retail & hospitality, franchises & multi-site, professional services; owner wanted it less targeted, 9 Dec 2026); general small-business positioning with trades as the specialty (owner, 8 Dec 2026: a trades-only hero was too narrow; most search traffic is general); example "June snapshot" card in the hero (cash, profit, 6-month chart, checklist; labelled Example; hidden under 900px; swap for a real founder/team photo if the owner prefers), tradie headline, proof bar, 3 services, who we help, how it works, SiteMargin, reviews, FAQ | **Built** |
| `/bookkeeping-services/` | Outsourced bookkeeping (absorbs bank reconciliation and all location pages) | **Built** |
| `/bas/` | BAS agent services (biggest page: 78k impressions) | **Built** |
| `/payroll-management/` | Outsourced payroll | **Built** |
| `/pricing/` | From $250/month; payroll and CFO quoted | **Built** |
| `/contact-us/` | HubSpot enquiry form, one address | **Built** |
| `/services-cfo/` | CFO, management accounting, cash flow, financial statements, mentorship; free Business Financial Performance Review offer | **Built** |
| `/who-we-are/` | Story, credentials, team of six with initials (photos to come) | **Built** (Andre/Joshy bios needed) |
| `/bookkeeping-for-the-trades/` | Trades & Construction niche: progress claims, TPAR, award payroll, Direct Costs, SiteMargin | **Built** (no trades photo yet) |
| new, URL TBD | Tech & cybersecurity startups niche | To build (client names need consent) |
| `/accounts-receivable-payable-services-arap/` | AR/AP: explains "what is ARAP" (the searches it gets) then sells the service. 45 clicks, 4th-best page | **Built** |
| `/individual-tax-services/` | "Tax returns, bundled with your books": company, trust, sole trader and individual returns via YFD's registered tax agent partners; YFD is the one point of contact. Absorbs small-business tax + income tax returns | **Built** |
| `/xero-courses/` | Full course page: 3 courses, dual and Master Class packages, FAQ | **Built** (enrol links pending) |
| `/bas-due-dates/` | BAS due dates 2026–27: quarterly (self vs agent) + monthly + other key dates; .ics calendar downloads; script greys past dates and highlights the next. Built as a linkable asset (SEO review) | **Built** (update every June) |
| `/privacy-policy/`, `/refund-policy/` | Rewritten from scratch 9 Dec 2026 (the old privacy policy was HubSpot's with the name swapped; the old refund page was WooCommerce's sample). Courses: NO change-of-mind refunds (owner: students get full access immediately); ACL rights still stated. `/refund_returns/` → `/refund-policy/` | **Built** (worth a quick legal review) |
| `/blog/` + 5 articles | Lean blog (owner, 9 Dec 2026): BAS vs tax agent vs accountant; bank reconciliation; 6 Xero mistakes; 10 bookkeeping tips; financial health check. Same URLs, refreshed for 2026, by Steve Thomas CA. The other 29 posts 301 to the nearest page (COVID/dated → `/blog/`); a test checks every old post | **Built** |
| `/ebs/` | EBS Entrepreneurs Summit landing page (trade booth/conference, twice a year; QR code target). `noindex`, not in nav or sitemap. Offer: 3 months bookkeeping free per Summit enquiry + SiteMargin founding-trial priority (owner's existing terms). Form tags enquiries "EBS Summit" in HubSpot (note + deal name) | **Built** (refresh copy before each event) |

## Redirect map (`vercel.json`)

- `www.` → `https://yourfinancedept.com.au` (path kept). At cut-over also set the apex as primary in Vercel → Domains.
- `/what-we-do/`, `/how-we-help/` → `/` (the live site sends `/what-we-do` to `/how-we-help/`, which 404s).
- `/bank-reconciliation/` → `/bookkeeping-services/`.
- Old article slug `/financial-service-roles-…` → `/whats-the-difference-between-a-bas-agent-a-tax-agent-and-an-accountant/`.
- Financial/income statements, cash flow, management accounting, virtual CFO, financial mentorship, the $50,000
  mentor-grant post → `/services-cfo/`.
- Small business tax, income tax returns → `/individual-tax-services/` (provisional).
- All four location pages → `/bookkeeping-services/` (decided).
- All course/shop plumbing (`/product/*`, `/courses/*`, `/product-category/*`, `/edwiser-*`, `/shop/`, `/shop-2/`,
  `/eb-*`, `/my-courses-new/`, `/short-courses/`, `/training-services/`) → `/xero-courses/`. Repoint to Thinkific
  once the school URL exists.
- Old Yoast sitemaps → `/sitemap.xml`.
- Shop/student pages (`/cart/`, `/checkout/`, `/my-account/`, `/user-account*`, `/enroll-students*`, `/eb-single-course/`,
  `/thank-you-for-purchase/`) → `/xero-courses/`; `/refund_returns/` → `/refund-policy/`. A test checks every page in the old
  page sitemap is built or redirected. Still left to 404: `?page_id=` URLs and `/wp-content/*`.

## Yearly maintenance

- **Every June:** update `/bas-due-dates/` for the new financial year. Run `python3 scripts/make-bas-calendars.py <YYYY>`
  (the year the FY starts) for the .ics files and its date list, check the ATO site for deferrals, update the page's tables
  (agent dates: Q1 25 Nov, Q2 none, Q3 26 May, Q4 25 Aug, each moved off weekends), title, links and `updated` date.

## Open questions for the owner

1. Course prices ($199/$300/$499): GST-inclusive? Courses sell to consumers, and Australian Consumer Law requires
   consumer prices to include GST, so the site shows them without "+ GST".
2. Course checkout (deferred by the owner): Rise web exports + three Stripe Payment Links. Not before asked.
3. Trades/construction photos: none in the iStock set (10 originals over 10 MB unchecked).
4. Mentorship folded into CFO: confirm. Name the tax partner on the tax page?
5. OK to name Plerion / Circumvent / Damn Secure on a startups page?
6. Is the free Business Financial Performance Review (now on `/services-cfo/`) still offered? Client stories/testimonials?
7. A reply-time promise for the contact page? (None stated until the owner gives a number.)
8. ~~Meta Pixel and GA4~~ **Done (9 Dec 2026).** GA4 `G-576359EQD4` (property "Your Finance Department - GA4", the same one the WordPress site used, so history continues) and Meta Pixel `179995944182310`. IDs live in `src/site.json` (`ga4_id`, `meta_pixel_id`); the tag script is in `src/layout.html` and **only runs when the hostname is exactly `yourfinancedept.com.au`**, so preview/vercel.app visits are never counted (if the primary domain ever becomes www, change that check). A successful enquiry fires GA4 `generate_lead` (params `form_source`: contact/ebs, `service`) and Meta `Lead` (in `src/partials/enquiry-form.html`). Mark `generate_lead` as a key event in GA4 (Admin → Events). Privacy policy already names both tools. No consent banner: not required for an Australian business under the Privacy Act; revisit if targeting EU/UK visitors.
9. Badges still missing: official **Xero Gold Partner** badge (Xero HQ) and ICB's official **Member** logo. Is YFD a
   registered CA practice (only then the CA ANZ firm logo)?
10. Team: photos of Steve, Phil, Andre, Joshy (Joel and Kim exist; add all six together); bios for Andre and Joshy.

Done: HubSpot (token, pipeline, owner; verified), Google Business Profile + reviews, social links, pricing/GST,
full-time staff, location pages, team, overseas-team wording, industries, trust badges (TPB, Xero advisor, ICB).

## Crazy Domains products (as found 8 Dec 2026)

- **WP Ultimate Classic 2025** (WordPress hosting, active): hosts yourfinancedept.com.au (website IP 122.201.127.230)
  AND beyondthecloud.net.au, bizlearn.com.au, turbooutsourcing.com.au. **Do NOT cancel at cut-over**: only remove the
  YFD site from it once the domain points to Vercel. Beyond the Cloud still brings in leads.
- **Linux Hosting – Premium Classic, primary domain bizlearn.com.au** (cPanel shared hosting, cPanel user `bizlearn`,
  **IP 112.109.82.145**): the OLD Moodle's home (`courses.yourfinancedept.com.au` points here) AND it still hosts the
  mailbox the new Moodle sends email from (`admin@courses.yourfinancedept.com.au`, SMTP cp-wc38.syd02…:465). Renewed to
  ~Jan 2027. Before it lapses: full cPanel backup (Backup tab) to SharePoint, and move Moodle's outgoing email
  (Moodle → Site administration → Server → Email → Outgoing mail configuration) to a surviving mailbox
  (Hostinger email for bizlearn.com.au, or Microsoft 365), then send a test. **Keep the bizlearn.com.au DOMAIN**: Moodle's address depends on it.
- **Standard Linux Server** (self-managed VPS, IP 65.254.93.74, `…syd02.dsuser.network`): renewed by mistake to 9 Jan 2027;
  nothing answers on it (HTTP timeout). A leftover from before Moodle moved. Let it lapse (auto-renew off).
- Domain yourfinancedept.com.au registered to 29 Nov 2028. Email is on Microsoft 365, not Crazy Domains (to confirm).

**Tidy-up window (9 Dec 2026):** the owner renewed BOTH Crazy Domains Linux products (the bizlearn.com.au
"Linux Hosting – Premium Classic" and the "Standard Linux Server") for one month, to about **8–9 Jan 2027**, while the mess
is sorted. Both should then lapse (keep auto-renew OFF), unless the bizlearn hosting (ID 19016915?) still carries Moodle's
outgoing email account: in that case move Moodle's email (e.g. to Hostinger email or Microsoft 365 SMTP) first.

## Plan for the other sites on WP Ultimate (owner, 9 Dec 2026)

Goal: get all four sites off "WP Ultimate Classic 2025" WordPress hosting, then cancel it (check its renewal date first).
1. **yourfinancedept.com.au**: this repo. Launch first.
2. **beyondthecloud.net.au**: migrate next, as its own static site on Vercel (own repo), same process as YFD: keep
   every URL that earns traffic, 301 the rest, contact form → HubSpot. It still brings in Sunshine Coast leads, so get
   its Search Console data before planning the URL map.
3. **bizlearn.com.au**: retire with Moodle (owner: "I don't really have any students on it"). Back up Hostinger and the
   Crazy Domains bizlearn cPanel first; then redirect the domain to `yourfinancedept.com.au/xero-courses/` (or let it
   lapse), turn off Hostinger auto-renew, let both Crazy Domains Linux products lapse in Jan 2027. No need to move
   Moodle's email if Moodle is retired.
4. **turbooutsourcing.com.au**: old project, retire (owner). Remove from WP Ultimate; let the domain lapse.

## Moodle (bizlearn)

**Where Moodle actually is (confirmed 9 Dec 2026):** `https://yfd.bizlearn.com.au` (Moodle, Moove theme, set up
~20 Nov 2025) resolves to **72.60.72.151**, which is NOT Crazy Domains (website 122.201.127.230, old server 65.254.93.74).
The owner moved Moodle to another provider (possibly Hostinger; check ipinfo.io and Oct–Nov 2025 invoices). Neither
Crazy Domains hosting product is needed for Moodle.

From the owner's hand-over note from the Fiverr developer who moved Moodle (9 Dec 2026). Credentials exist in that note:
NEVER copy them into this repo:
- **Moodle hosting: Hostinger** (hPanel → websites → yfd.bizlearn.com.au; path `/domains/yfd.bizlearn.com.au/public_html`).
  Plan: Cloud Startup Hosting, created 18 Nov 2025, daily backups on. **Account confirmed in the owner's name** (9 Dec 2026).
- **Moodle's outgoing email** uses an account on Crazy Domains Linux hosting **ID 19016915** (SMTP server cp-wc38.syd02…,
  port 465). If that's the expired bizlearn hosting, Moodle can't send email (password resets etc.): renew it 1 month.
- `courses.yourfinancedept.com.au` has an A record → 112.109.82.145 (the old Moodle on the bizlearn cPanel hosting). At cut-over,
  remove it or redirect to `/xero-courses/`.
- WordPress admin includes the freelancer's account (`guillermo@…`): remove after the transfer. Owner advised to change
  the Moodle admin, Edwiser, email-account passwords (all were shared with the freelancer and in a screenshot).
Steps (owner 9 Dec 2026: "I don't really have any students on it" → retire Moodle):
- [x] Provider identified: Hostinger, account in the owner's name
- [ ] Download Hostinger backups (files + database) and the Crazy Domains bizlearn cPanel backup → SharePoint
- [ ] Turn off Hostinger auto-renew; let both Crazy Domains Linux products lapse (~8–9 Jan 2027)
- [ ] Change the passwords shared with the freelancer; remove their WordPress admin account
Course content itself is in Articulate Rise; buyers are also in WordPress → WooCommerce → Customers/Orders.

## Cut-over checklist (brief §10)

- [ ] Every KEEP page built (table above), so no KEEP URL 404s
- [x] `HUBSPOT_TOKEN` set; test enquiry received (9 Dec 2026)
- [x] Pixel, GA4 (in the code; starts counting once DNS points here)
- [ ] Export the Moodle/WooCommerce past-student list before WordPress/Moodle are switched off (course URLs already redirect to `/xero-courses/`)
- [ ] Add domains in Vercel, apex primary; move DNS off Crazy Domains (Cloudflare suggested)
- [ ] Submit the new sitemap in Search Console; watch Coverage and Performance for 4–6 weeks
- [ ] Only then cancel Crazy Domains hosting, WordPress, the Moodle server

## History worth knowing

- Social: YFD Facebook `facebook.com/YourFinanceDept`, LinkedIn `linkedin.com/company/13583632/`, Instagram
  `instagram.com/yourfinancedepartment/`. SiteMargin's own Facebook is `facebook.com/profile.php?id=61591075967774`
  (not YFD's: keep it out of YFD's sameAs; add it to sitemargin.com.au instead).
- 9 Dec 2026: blog migrated (lean: 5 refreshed articles, 29 posts redirected, blog index, Article schema).
- 9 Dec 2026: sameAs (Facebook, LinkedIn, Instagram) in the org structured data; footer social links; Course
  structured data (ItemList) on `/xero-courses/`; HubSpot pipeline + owner set and verified.
- 8 Dec 2026: SEO pass (fixes 1–3 of the review): titles/descriptions shortened and tested, search terms worked
  into every service page, cross-links added. Still to do from the review: Course schema, `sameAs`, 1200×630 share
  image, content additions (BAS due dates, Payday Super, bookkeeper cost), consistent business details off-site.
- 8 Dec 2026: + GST on all service prices; full-time staff on pricing; full Xero course page; image library added.
- 8 Dec 2026: home page, redirect map, then BAS/bookkeeping/payroll/pricing/contact pages; build script; HubSpot form;
  location pages dropped; Xero Training menu item.
- The redirect test caught that Vercel's trailing-slash handling runs before redirects (see Rules).
- The live WordPress site's content was read directly (yourfinancedept.com.au is on the cloud environment's allowed hosts).
