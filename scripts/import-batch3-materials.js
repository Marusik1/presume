const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const batchRoot = path.join(root, 'tmp_articles_batch_3', 'organic_articles_batch_3');
const dataFile = path.join(root, 'public_html', 'wp-content', 'themes', 'prezum', 'data', 'materials-articles.php');

const imageByFolder = {
  '01_dolg_po_raspiske': 'assets/images/materials/organic/05-dolg-po-raspiske.jpg',
  '02_dolg_bez_raspiski': 'assets/images/materials/organic/06-dolg-bez-raspiski.jpg',
  '03_ipoteka_pri_razvode': 'assets/images/materials/organic/07-ipoteka-pri-razvode.jpg',
  '04_lishenie_roditelskih_prav': 'assets/images/materials/organic/08-lishenie-roditelskih-prav.jpg',
  '05_vyzov_na_dopros': 'assets/images/materials/organic/09-vyzov-na-dopros.jpg',
  '06_obzhalovanie_prigovora': 'assets/images/materials/organic/10-obzhalovanie-prigovora.jpg',
  '07_obzhalovanie_nalogovoy': 'assets/images/materials/organic/11-obzhalovanie-nalogovoy.jpg',
};

function phpString(value) {
  return `'${String(value).replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;
}

function phpEntry(folder) {
  const dir = path.join(batchRoot, folder);
  const seo = JSON.parse(fs.readFileSync(path.join(dir, 'seo.json'), 'utf8'));
  const body = fs.readFileSync(path.join(dir, 'body.html'), 'utf8').trim();
  const license = fs.readFileSync(path.join(dir, 'PHOTO_SOURCE_LICENSE.md'), 'utf8').trim();
  const sourcePageMatch = license.match(/SOURCE PAGE:\s*(.+)/);
  const directMatch = license.match(/DIRECT IMAGE URL:\s*(.+)/);
  const id = imageByFolder[folder].replace(/^assets\/images\/materials\/organic\//, '').replace(/\.jpg$/, '');

  const fields = {
    id,
    slug: seo.url,
    category: seo.category,
    h1: seo.h1,
    title: seo.title,
    description: seo.description,
    card: seo.card,
    alt: seo.alt,
    image: imageByFolder[folder],
    image_source_page: sourcePageMatch ? sourcePageMatch[1].trim() : '',
    image_direct: directMatch ? directMatch[1].trim() : '',
    image_license: license,
    last_legal_review: seo.last_legal_review || '2026-10-07',
    body,
  };

  const lines = Object.entries(fields).map(([key, value]) => `\t\t'${key}' => ${phpString(value)},`);
  return `\tarray(\n${lines.join('\n')}\n\t),`;
}

let php = fs.readFileSync(dataFile, 'utf8');
const entries = Object.keys(imageByFolder)
  .filter((folder) => !php.includes(JSON.parse(fs.readFileSync(path.join(batchRoot, folder, 'seo.json'), 'utf8')).url))
  .map(phpEntry);

if (entries.length) {
  php = php.replace(/\n\);\s*$/, `\n${entries.join('\n')}\n);\n`);
  fs.writeFileSync(dataFile, php);
}

console.log(`Imported materials: ${entries.length}`);
