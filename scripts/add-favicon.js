const fs = require('fs');
const path = require('path');

const siteRoot = path.resolve(__dirname, '..', 'static_site');
const faviconLinks = [
  '<link rel="shortcut icon" href="/favicon-v3.ico" type="image/x-icon">',
  '<link rel="icon" href="/favicon-v3.ico" sizes="any">',
  '<link rel="apple-touch-icon" href="/apple-touch-icon-v3.png">',
].join('\n');

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <rect width="64" height="64" rx="10" fill="#f8f5f0"/>
  <path d="M14 12h36v8h-5v32h5v8H14v-8h5V20h-5z" fill="#b51212"/>
  <path d="M26 20h12v32H26z" fill="#f8f5f0"/>
  <path d="M21 12h22v8H21zM21 52h22v8H21z" fill="#b51212"/>
</svg>
`;

function walk(dir) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  return entries.flatMap((entry) => {
    const fullPath = path.join(dir, entry.name);
    return entry.isDirectory() ? walk(fullPath) : [fullPath];
  });
}

fs.writeFileSync(path.join(siteRoot, 'favicon.svg'), svg, 'utf8');

const htmlFiles = walk(siteRoot).filter((file) => file.endsWith('.html'));
for (const file of htmlFiles) {
  let html = fs.readFileSync(file, 'utf8');
  html = html
    .replace(/\n?\s*<link rel="shortcut icon" href="\/favicon(?:-[^"]*)?\.ico(?:\?[^"]*)?" type="image\/x-icon">\s*/g, '\n')
    .replace(/\n?\s*<link rel="icon" href="\/favicon(?:-[^"]*)?\.svg(?:\?[^"]*)?" type="image\/svg\+xml">\s*/g, '\n')
    .replace(/\n?\s*<link rel="alternate icon" href="\/favicon(?:-[^"]*)?\.ico(?:\?[^"]*)?" sizes="any">\s*/g, '\n')
    .replace(/\n?\s*<link rel="icon" href="\/favicon(?:-[^"]*)?\.ico(?:\?[^"]*)?" sizes="any">\s*/g, '\n')
    .replace(/\n?\s*<link rel="apple-touch-icon" href="\/apple-touch-icon(?:-[^"]*)?\.png(?:\?[^"]*)?">\s*/g, '\n');

  if (html.includes('</head>')) {
    html = html.replace('</head>', `${faviconLinks}\n</head>`);
    fs.writeFileSync(file, html, 'utf8');
  }
}

console.log(`Updated favicon links in ${htmlFiles.length} HTML files.`);
