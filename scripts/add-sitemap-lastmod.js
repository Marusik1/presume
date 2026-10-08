const fs = require('fs');
const path = require('path');

const siteRoot = path.resolve(__dirname, '..', 'static_site');

function xmlEscape(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function routeToFile(route) {
  if (route === '/') return path.join(siteRoot, 'index.html');
  return path.join(siteRoot, route.replace(/^\/+/, ''), 'index.html');
}

const sitemapPath = path.join(siteRoot, 'sitemap.xml');
const sitemap = fs.readFileSync(sitemapPath, 'utf8');
const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);

const entries = locs.map((loc) => {
  const url = new URL(loc);
  const route = url.pathname.endsWith('/') ? url.pathname : `${url.pathname}/`;
  const file = routeToFile(route);
  const stats = fs.statSync(file);
  const lastmod = stats.mtime.toISOString().slice(0, 10);
  return [
    '  <url>',
    `    <loc>${xmlEscape(loc)}</loc>`,
    `    <lastmod>${lastmod}</lastmod>`,
    '  </url>',
  ].join('\n');
});

const xml = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  entries.join('\n'),
  '</urlset>',
  '',
].join('\n');

fs.writeFileSync(sitemapPath, xml, 'utf8');
console.log(`Updated sitemap lastmod for ${entries.length} URLs.`);
