const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const batchRoot = path.join(root, 'tmp_articles_bpla', 'organic_articles_bpla');
const dataFile = path.join(root, 'public_html', 'wp-content', 'themes', 'prezum', 'data', 'materials-articles.php');
const imageOutDir = path.join(root, 'public_html', 'wp-content', 'themes', 'prezum', 'assets', 'images', 'materials', 'organic');

const articles = [
  ['01_ushcherb-posle-ataki-bpla', '12-ushcherb-posle-ataki-bpla'],
  ['02_strahovaya-vyplata-posle-ataki-bpla', '13-strahovaya-vyplata-posle-ataki-bpla'],
  ['03_ataka-bpla-fors-mazhor', '14-ataka-bpla-fors-mazhor'],
];

function phpString(value) {
  return `'${String(value).replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;
}

function cleanBody(html) {
  return html
    .trim()
    .replace(/^<h1[^>]*>[\s\S]*?<\/h1>\s*/i, '')
    .trim();
}

function phpEntry(folder, id) {
  const dir = path.join(batchRoot, folder);
  const seo = JSON.parse(fs.readFileSync(path.join(dir, 'seo.json'), 'utf8'));
  const body = cleanBody(fs.readFileSync(path.join(dir, 'body.html'), 'utf8'));
  const notes = fs.readFileSync(path.join(dir, 'source_notes.md'), 'utf8').trim();
  const imageName = `${id}.png`;

  fs.copyFileSync(path.join(dir, 'featured.png'), path.join(imageOutDir, imageName));

  const fields = {
    id,
    slug: seo.slug,
    category: seo.category,
    h1: seo.h1,
    title: seo.title,
    description: seo.description,
    card: seo.preview,
    alt: seo.alt,
    image: `assets/images/materials/organic/${imageName}`,
    image_source_page: '',
    image_direct: '',
    image_license: notes,
    last_legal_review: '2026-10-08',
    body,
  };

  const lines = Object.entries(fields).map(([key, value]) => `\t\t'${key}' => ${phpString(value)},`);
  return `\tarray(\n${lines.join('\n')}\n\t),`;
}

let php = fs.readFileSync(dataFile, 'utf8');
const entries = articles
  .filter(([folder]) => {
    const seo = JSON.parse(fs.readFileSync(path.join(batchRoot, folder, 'seo.json'), 'utf8'));
    return !php.includes(`'slug' => '${seo.slug}'`);
  })
  .map(([folder, id]) => phpEntry(folder, id));

if (entries.length) {
  php = php.replace(/\n\);\s*$/, `\n${entries.join('\n')}\n);\n`);
  fs.writeFileSync(dataFile, php);
}

console.log(`Imported BPLA materials: ${entries.length}`);
