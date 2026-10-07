const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..', 'static_site');

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const fullPath = path.join(dir, entry.name);
    return entry.isDirectory() ? walk(fullPath) : [fullPath];
  });
}

const files = walk(root).filter((file) => file.endsWith('.html'));
const missing = [];
const multiple = [];

for (const file of files) {
  const html = fs.readFileSync(file, 'utf8');
  const count = (html.match(/<meta\s+name=["']description["']/gi) || []).length;
  if (!count) missing.push(path.relative(root, file));
  if (count > 1) multiple.push([path.relative(root, file), count]);
}

console.log(JSON.stringify({ totalHtml: files.length, missing, multiple }, null, 2));
