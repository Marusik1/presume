const fs = require('fs');
const path = require('path');

const siteRoot = path.resolve(__dirname, '..', 'static_site');
const faviconLinks = [
  '<link rel="icon" href="/favicon.svg" type="image/svg+xml">',
  '<link rel="icon" href="/favicon-120.png" type="image/png" sizes="120x120">',
  '<link rel="shortcut icon" href="/favicon-v3.ico" type="image/x-icon">',
  '<link rel="icon" href="/favicon-v3.ico" sizes="any">',
  '<link rel="apple-touch-icon" href="/apple-touch-icon-v3.png">',
].join('\n');

function walk(dir) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  return entries.flatMap((entry) => {
    const fullPath = path.join(dir, entry.name);
    return entry.isDirectory() ? walk(fullPath) : [fullPath];
  });
}

const htmlFiles = walk(siteRoot).filter((file) => file.endsWith('.html'));
for (const file of htmlFiles) {
  let html = fs.readFileSync(file, 'utf8');
  html = html
    .replace(/\n?\s*<link rel="shortcut icon" href="\/favicon(?:-[^"]*)?\.ico(?:\?[^"]*)?" type="image\/x-icon">\s*/g, '\n')
    .replace(/\n?\s*<link rel="icon" href="\/favicon(?:-[^"]*)?\.svg(?:\?[^"]*)?" type="image\/svg\+xml">\s*/g, '\n')
    .replace(/\n?\s*<link rel="icon" href="\/favicon(?:-[^"]*)?\.png(?:\?[^"]*)?" type="image\/png" sizes="[^"]*">\s*/g, '\n')
    .replace(/\n?\s*<link rel="alternate icon" href="\/favicon(?:-[^"]*)?\.ico(?:\?[^"]*)?" sizes="any">\s*/g, '\n')
    .replace(/\n?\s*<link rel="icon" href="\/favicon(?:-[^"]*)?\.ico(?:\?[^"]*)?" sizes="any">\s*/g, '\n')
    .replace(/\n?\s*<link rel="apple-touch-icon" href="\/apple-touch-icon(?:-[^"]*)?\.png(?:\?[^"]*)?">\s*/g, '\n');

  if (html.includes('</head>')) {
    html = html.replace('</head>', `${faviconLinks}\n</head>`);
    fs.writeFileSync(file, html, 'utf8');
  }
}

console.log(`Updated favicon links in ${htmlFiles.length} HTML files.`);
