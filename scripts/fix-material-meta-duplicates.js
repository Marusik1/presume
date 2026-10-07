const fs = require('fs');
const path = require('path');

const materialsDir = path.resolve(__dirname, '..', 'static_site', 'materialy');
const catalogMetaStart = '<title>Статьи и материалы — коллегия адвокатов «Презумпция»</title>';
const styleStart = '<style id="wp-img-auto-sizes-contain-inline-css">';

let updated = 0;

for (const entry of fs.readdirSync(materialsDir, { withFileTypes: true })) {
  if (!entry.isDirectory()) continue;

  const file = path.join(materialsDir, entry.name, 'index.html');
  if (!fs.existsSync(file)) continue;

  const html = fs.readFileSync(file, 'utf8');
  const start = html.indexOf(catalogMetaStart);
  const end = html.indexOf(styleStart, start);
  if (start === -1 || end === -1) continue;

  const nextHtml = html.slice(0, start) + html.slice(end);
  fs.writeFileSync(file, nextHtml, 'utf8');
  updated += 1;
}

console.log(`Removed duplicated materials catalog meta from ${updated} article pages.`);
