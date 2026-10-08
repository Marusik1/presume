const fs = require('fs');
const path = require('path');

const siteRoot = path.resolve(__dirname, '..', 'static_site');
const googleVerification = 'PCpacjlfKBw4yfxN6JqVD-3mdhBYJDnHCQTfc6NKor8';
const yandexMetaVerification = 'eea6f8155cb7e276';
const yandexVerification = 'e788f55e5fef0d4c';
const gaId = process.env.PREZUM_GA_ID || '';

function walk(dir) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  return entries.flatMap((entry) => {
    const fullPath = path.join(dir, entry.name);
    return entry.isDirectory() ? walk(fullPath) : [fullPath];
  });
}

function stripExisting(html) {
  return html
    .replace(/\n?\s*<meta name="google-site-verification" content="[^"]*"\s*\/?>\s*/gi, '\n')
    .replace(/\n?\s*<meta name="yandex-verification" content="[^"]*"\s*\/?>\s*/gi, '\n')
    .replace(/\n?\s*<script async src="https:\/\/www\.googletagmanager\.com\/gtag\/js\?id=[^"]*"><\/script>\s*/gi, '\n')
    .replace(/\n?\s*<script>\s*window\.dataLayer = window\.dataLayer \|\| \[\];[\s\S]*?gtag\('config', '[^']*'\);[\s\S]*?<\/script>\s*/gi, '\n');
}

function analyticsSnippet(id) {
  if (!id) return '';
  return [
    `<script async src="https://www.googletagmanager.com/gtag/js?id=${id}"></script>`,
    '<script>',
    '  window.dataLayer = window.dataLayer || [];',
    '  function gtag(){dataLayer.push(arguments);}',
    "  gtag('js', new Date());",
    `  gtag('config', '${id}');`,
    '</script>',
  ].join('\n');
}

const verificationMarkup = [
  `<meta name="google-site-verification" content="${googleVerification}" />`,
  `<meta name="yandex-verification" content="${yandexMetaVerification}" />`,
  analyticsSnippet(gaId),
].filter(Boolean).join('\n');

const htmlFiles = walk(siteRoot).filter((file) => file.endsWith('.html'));
for (const file of htmlFiles) {
  let html = stripExisting(fs.readFileSync(file, 'utf8'));
  if (/<head[^>]*>/i.test(html)) {
    html = html.replace(/<head[^>]*>/i, (match) => `${match}${verificationMarkup}\n`);
    fs.writeFileSync(file, html, 'utf8');
  }
}

const verificationHtml = [
  '<html>',
  '    <head>',
  '        <meta http-equiv="Content-Type" content="text/html; charset=UTF-8">',
  '    </head>',
  `    <body>Verification: ${yandexVerification}</body>`,
  '</html>',
  '',
].join('\n');

fs.writeFileSync(path.join(siteRoot, `yandex_${yandexVerification}.html`), verificationHtml, 'utf8');
fs.writeFileSync(path.join(siteRoot, `${yandexVerification}.html`), verificationHtml, 'utf8');

console.log(`Updated verification tags in ${htmlFiles.length} HTML files.`);
console.log(gaId ? `Google Analytics enabled: ${gaId}` : 'Google Analytics ID is not set. Pass PREZUM_GA_ID=G-XXXXXXXXXX to enable it.');
