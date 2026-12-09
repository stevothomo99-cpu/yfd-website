// Builds the static site: src/pages/**.html + src/layout.html -> public/.
// No dependencies, on purpose. Vercel runs this as the build command.
//
// A page is an HTML fragment (the inside of <main>) that starts with a meta block:
//
//   <!--meta
//   title: Page title | Your Finance Dept
//   description: One or two sentences for Google.
//   noindex: true        (optional: hide from Google and the sitemap)
//   jsonld: org          (optional: add src/jsonld-<name>.html to <head>)
//   -->
//
// src/pages/index.html      -> /           (public/index.html)
// src/pages/bas/index.html  -> /bas/       (public/bas/index.html)
// src/pages/404.html        -> 404 page    (public/404.html)
import { readFileSync, writeFileSync, mkdirSync, rmSync, cpSync, readdirSync, statSync } from 'node:fs';
import { join, dirname, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SRC = join(ROOT, 'src');
const OUT = join(ROOT, 'public');
const ORIGIN = 'https://yourfinancedept.com.au';

const escapeHtml = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function walk(dir) {
  return readdirSync(dir).flatMap(name => {
    const p = join(dir, name);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}

export function parsePage(source, file = 'page') {
  const m = source.match(/^<!--meta\n([\s\S]*?)\n-->\n?/);
  if (!m) throw new Error(`${file}: missing <!--meta ... --> block at the top`);
  const meta = {};
  for (const line of m[1].split('\n')) {
    if (!line.trim()) continue;
    const i = line.indexOf(':');
    if (i < 0) throw new Error(`${file}: bad meta line "${line}"`);
    meta[line.slice(0, i).trim()] = line.slice(i + 1).trim();
  }
  for (const key of ['title', 'description']) {
    if (!meta[key]) throw new Error(`${file}: meta "${key}" is required`);
  }
  return { meta, content: source.slice(m[0].length) };
}

// URL path a page is served at.
export function urlPathFor(relFile) {
  const p = relFile.split(sep).join('/');
  if (p === '404.html') return null;
  if (p === 'index.html') return '/';
  if (!p.endsWith('/index.html')) throw new Error(`${p}: pages must be <slug>/index.html so the URL ends in a slash`);
  return '/' + p.slice(0, -'index.html'.length);
}

export function build() {
  rmSync(OUT, { recursive: true, force: true });
  mkdirSync(OUT, { recursive: true });
  cpSync(join(SRC, 'assets'), join(OUT, 'assets'), { recursive: true });

  const layout = readFileSync(join(SRC, 'layout.html'), 'utf8');
  // Site-wide values (e.g. the Google review count) live in src/site.json and can be used
  // in any page or the layout as {{site.key}}.
  const site = JSON.parse(readFileSync(join(SRC, 'site.json'), 'utf8'));
  const fillSite = s => s.replace(/\{\{site\.(\w+)\}\}/g, (m, k) => {
    if (!(k in site)) throw new Error(`unknown site value ${m}`);
    return site[k];
  });
  const pagesDir = join(SRC, 'pages');
  const sitemap = [];
  const built = [];

  for (const file of walk(pagesDir).filter(f => f.endsWith('.html')).sort()) {
    const rel = relative(pagesDir, file);
    const parsed = parsePage(readFileSync(file, 'utf8'), rel);
    const { meta } = parsed;
    // <!--include name key=value--> pulls in src/partials/name.html, replacing {{key}} with value.
    const content = parsed.content.replace(/<!--include ([\w-]+)((?: [\w-]+=[\w-]*)*)-->/g, (m, name, args) => {
      let part = readFileSync(join(SRC, 'partials', `${name}.html`), 'utf8');
      for (const [, k, v] of args.matchAll(/ ([\w-]+)=([\w-]*)/g)) part = part.replaceAll(`{{${k}}}`, v);
      return part.trimEnd();
    });
    const path = urlPathFor(rel);
    const url = path ? ORIGIN + path : ORIGIN + '/';
    const noindex = meta.noindex === 'true' || path === null;

    let headExtra = '';
    if (noindex) headExtra += '<meta name="robots" content="noindex">\n';
    if (meta.jsonld) headExtra += readFileSync(join(SRC, `jsonld-${meta.jsonld}.html`), 'utf8');
    if (meta.published) {
      // Blog article: Article structured data from the meta block.
      const article = {
        '@context': 'https://schema.org', '@type': 'Article',
        headline: meta.headline || meta.title.split(' | ')[0],
        description: meta.description,
        datePublished: meta.published, dateModified: meta.updated || meta.published,
        author: { '@type': 'Person', name: 'Steve Thomas', jobTitle: 'Founder & CFO, Chartered Accountant' },
        publisher: { '@type': 'Organization', name: 'Your Finance Department Pty Ltd', logo: { '@type': 'ImageObject', url: ORIGIN + '/assets/img/logo.png' } },
        mainEntityOfPage: url,
      };
      headExtra += `<script type="application/ld+json">\n${JSON.stringify(article, null, 2)}\n</script>\n`;
    }

    const html = fillSite(layout
      .replaceAll('{{title}}', escapeHtml(meta.title))
      .replaceAll('{{description}}', escapeHtml(meta.description))
      .replaceAll('{{url}}', url)
      .replace('{{canonical_tag}}', path && !noindex ? `<link rel="canonical" href="${url}">` : '')
      .replace('{{head_extra}}', headExtra)
      .replace('{{content}}', content.trimEnd()));

    const left = html.match(/\{\{\w+\}\}/);
    if (left) throw new Error(`${rel}: unfilled placeholder ${left[0]}`);

    const outFile = join(OUT, rel);
    mkdirSync(dirname(outFile), { recursive: true });
    writeFileSync(outFile, html);
    built.push({ path, file: rel, noindex });
    if (path && !noindex) sitemap.push(url);
  }

  writeFileSync(join(OUT, 'sitemap.xml'),
    '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    sitemap.map(u => `  <url><loc>${u}</loc></url>`).join('\n') + '\n</urlset>\n');
  writeFileSync(join(OUT, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${ORIGIN}/sitemap.xml\n`);
  return built;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const built = build();
  console.log(`Built ${built.length} pages into public/`);
}
