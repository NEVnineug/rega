// Static site generator for REGA. Usage: node scripts/build.mjs
import { mkdirSync, writeFileSync, copyFileSync, readFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'docs');

const { ctx } = await import('../src/lib.mjs');
const { site, courses } = await import('../src/data.mjs');
const { home } = await import('../src/pages/home.mjs');
const { coursePage } = await import('../src/pages/course.mjs');
const P = await import('../src/pages/other.mjs');

// assets
mkdirSync(path.join(OUT, 'assets/css'), { recursive: true });
mkdirSync(path.join(OUT, 'assets/js'), { recursive: true });
const css = readFileSync(path.join(ROOT, 'src/css/main.css'), 'utf8')
  .replace(/\/\*[\s\S]*?\*\//g, '')
  .replace(/\s*\n\s*/g, '\n')
  .replace(/\n{2,}/g, '\n');
writeFileSync(path.join(OUT, 'assets/css/main.css'), css);
copyFileSync(path.join(ROOT, 'src/js/main.js'), path.join(OUT, 'assets/js/main.js'));
ctx.version = createHash('md5').update(css + readFileSync(path.join(ROOT, 'src/js/main.js'))).digest('hex').slice(0, 8);

// favicon (brand cone)
writeFileSync(
  path.join(OUT, 'assets/img/brand/favicon.svg'),
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="6" fill="#1d2024"/><path d="M13.5 5h5l6.5 20H7z" fill="#ff6000"/><path d="M11.6 11.5h8.8l1.2 3.6H10.4zM9.6 17.8h12.8l1.2 3.6H8.4z" fill="#fff"/><rect x="5" y="25" width="22" height="3" rx="1" fill="#ff6000"/></svg>`
);

const pages = [];
function emit(rel, html, { sitemap = true, priority = 0.6 } = {}) {
  const depth = rel === '' ? 0 : rel.split('/').length;
  const file = rel === '' ? 'index.html' : rel.endsWith('.html') ? rel : `${rel}/index.html`;
  ctx.root = '../'.repeat(rel.endsWith('.html') ? 0 : depth);
  ctx.path = rel.replace(/\.html$/, '');
  const out = typeof html === 'function' ? html() : html;
  mkdirSync(path.dirname(path.join(OUT, file)), { recursive: true });
  writeFileSync(path.join(OUT, file), out);
  if (sitemap) pages.push({ loc: `${site.url}/${rel ? rel + '/' : ''}`, priority });
}

emit('', home, { priority: 1 });
emit('courses', P.coursesPage, { priority: 0.9 });
for (const c of courses) emit(c.slug, () => coursePage(c), { priority: c.level === 'licence' ? 0.9 : 0.8 });
emit('prices', P.pricesPage, { priority: 0.9 });
emit('sales', P.salesPage);
emit('free_lesson', P.freeLessonPage, { priority: 0.9 });
emit('corporate', P.corporatePage, { priority: 0.7 });
emit('drivers_test', P.driversTestPage);
emit('about', P.aboutPage, { priority: 0.7 });
emit('cars', P.carsPage);
emit('reviews', P.reviewsPage, { priority: 0.7 });
emit('photo_and_video', P.mediaPage, { priority: 0.5 });
emit('news', P.newsPage, { priority: 0.5 });
for (const n of P.news) emit(`news/${n.slug}`, () => P.articlePage(n), { priority: 0.4 });
emit('polls_archive', P.pollsPage, { priority: 0.2 });
emit('contacts', P.contactsPage, { priority: 0.8 });
// merged page: "Результати" now lives on /about#results
emit('achievement', () => P.redirectPage('about/#results', 'Результати — Про школу REGA'), { sitemap: false });
// 404 is served for arbitrary paths, so it needs absolute asset URLs. Set SITE_BASE=/repo/ for GitHub project pages.
ctx.root = process.env.SITE_BASE || '/';
ctx.path = '404';
{
  const html = P.notFoundPage();
  writeFileSync(path.join(OUT, '404.html'), html);
}

writeFileSync(
  path.join(OUT, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages
    .map((p) => `  <url><loc>${p.loc}</loc><priority>${p.priority.toFixed(1)}</priority></url>`)
    .join('\n')}\n</urlset>\n`
);
writeFileSync(path.join(OUT, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${site.url}/sitemap.xml\n`);
writeFileSync(path.join(OUT, '.nojekyll'), '');
if (!existsSync(path.join(OUT, 'assets/img/brand/apple-touch-icon.png'))) console.warn('apple-touch-icon.png missing — run scripts/images.py');
console.log(`Built ${pages.length + 2} pages → docs/`);
