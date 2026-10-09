const fs = require('fs/promises');
const path = require('path');

const ORIGIN = process.env.PREZUM_ORIGIN || 'http://127.0.0.1:18089';
const OUT_DIR = path.resolve(process.cwd(), 'static_site');
const THEME_SRC = path.resolve(process.cwd(), 'public_html/wp-content/themes/prezum');
const THEME_OUT = path.join(OUT_DIR, 'wp-content/themes/prezum');

const startPaths = [
  '/',
  '/o-nas/',
  '/otrasli-prava/',
  '/dela/',
  '/ceny/',
  '/materialy/',
  '/kontakty/',
  '/faq/',
];

const blockedPrefixes = [
  '/wp-admin',
  '/wp-json',
  '/wp-login.php',
  '/xmlrpc.php',
  '/wp-content/plugins',
  '/wp-content/uploads',
];

function normalizePath(input) {
  try {
    const url = new URL(input, ORIGIN);
    if (url.origin !== ORIGIN) return null;
    if (url.hash) url.hash = '';
    if (url.search) url.search = '';
    let pathname = url.pathname;
    if (!pathname.startsWith('/')) pathname = `/${pathname}`;
    if (blockedPrefixes.some((prefix) => pathname.startsWith(prefix))) return null;
    if (/\.(css|js|png|jpe?g|gif|webp|avif|svg|ico|woff2?|ttf|eot|pdf|zip)$/i.test(pathname)) return null;
    if (!pathname.endsWith('/')) pathname += '/';
    return pathname;
  } catch {
    return null;
  }
}

function pageOutputPath(route) {
  if (route === '/') return path.join(OUT_DIR, 'index.html');
  return path.join(OUT_DIR, route.replace(/^\/+/, ''), 'index.html');
}

function xmlEscape(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

async function sitemapEntry(route) {
  const stats = await fs.stat(pageOutputPath(route));
  const lastmod = stats.mtime.toISOString().slice(0, 10);
  return [
    '  <url>',
    `    <loc>${xmlEscape(`https://prezum.ru${route}`)}</loc>`,
    `    <lastmod>${lastmod}</lastmod>`,
    '  </url>',
  ].join('\n');
}

function rewriteHtml(html) {
  let out = html;
  out = out.replaceAll(ORIGIN, '');
  out = out.replaceAll('http:\\/\\/127.0.0.1:18089', 'https:\\/\\/prezum.ru');
  out = out.replaceAll('http:\\/\\/localhost:18089', 'https:\\/\\/prezum.ru');
  out = out.replace(/<link[^>]+rel=['"]https:\/\/api\.w\.org\/['"][^>]*>\s*/gi, '');
  out = out.replace(/<link[^>]+rel=['"]alternate['"][^>]+wp-json[^>]*>\s*/gi, '');
  out = out.replace(/<link[^>]+rel=['"]shortlink['"][^>]*>\s*/gi, '');
  out = out.replace(/<style[^>]+id=['"](?:global-styles-inline-css|classic-theme-styles-inline-css|wp-block-library-inline-css)['"][^>]*>[\s\S]*?<\/style>\s*/gi, '');
  out = out.replace(/<script[^>]+type=['"]speculationrules['"][^>]*>[\s\S]*?<\/script>\s*/gi, '');
  out = out.replace(/<script[^>]+id=['"]wp-emoji-settings['"][^>]*>[\s\S]*?<\/script>\s*/gi, '');
  out = out.replace(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/gi, (match) => {
    return match.replaceAll(ORIGIN, '');
  });
  out = out.replace(/action=(['"])\/wp-admin\/admin-post\.php\1/gi, 'action="/send.php"');
  out = out.replace(/<input type="hidden" name="action" value="prezum_contact_request">\s*/gi, '');
  out = out.replace(/<input type="hidden" id="prezum_contact_nonce"[^>]+>\s*/gi, '');
  out = out.replace(/<input type="hidden" name="_wp_http_referer"[^>]+>\s*/gi, '');
  out = out.replace(/\?ver=[^'")&<\s]+/g, '');
  return out;
}

function extractLinks(html, route) {
  const links = [];
  const hrefRe = /\s(?:href|src)=["']([^"']+)["']/gi;
  let match;
  while ((match = hrefRe.exec(html))) {
    const value = match[1];
    if (!value || value.startsWith('mailto:') || value.startsWith('tel:') || value.startsWith('javascript:')) continue;
    const normalized = normalizePath(value);
    if (normalized && normalized !== route) links.push(normalized);
  }
  return links;
}

async function fetchPage(route) {
  const response = await fetch(`${ORIGIN}${route}`, {
    headers: { 'User-Agent': 'PrezumStaticBuilder/1.0' },
  });
  if (!response.ok) throw new Error(`${route}: HTTP ${response.status}`);
  const type = response.headers.get('content-type') || '';
  if (!type.includes('text/html')) throw new Error(`${route}: not HTML (${type})`);
  return response.text();
}

async function copyDir(src, dest, allowedExts = null) {
  await fs.mkdir(dest, { recursive: true });
  const entries = await fs.readdir(src, { withFileTypes: true });
  for (const entry of entries) {
    const from = path.join(src, entry.name);
    const to = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      await copyDir(from, to, allowedExts);
      continue;
    }
    if (allowedExts && !allowedExts.has(path.extname(entry.name).toLowerCase())) continue;
    await fs.copyFile(from, to);
  }
}

async function writeStaticSupportFiles() {
  const htaccess = [
    'Options -Indexes',
    'DirectoryIndex index.html',
    'AddDefaultCharset UTF-8',
    'AddType application/pdf .pdf',
    '<IfModule mod_rewrite.c>',
    'RewriteEngine On',
    'RewriteCond %{THE_REQUEST} \\s/+%D0%B3%D0%BB%D0%B0%D0%B2%D0%BD%D0%B0%D1%8F(?:[/?\\s]|$) [NC]',
    'RewriteRule ^ / [R=301,L]',
    'RewriteCond %{THE_REQUEST} \\s/+%D0%BE-%D0%BD%D0%B0%D1%81(?:[/?\\s]|$) [NC]',
    'RewriteRule ^ /o-nas/ [R=301,L]',
    'RewriteCond %{THE_REQUEST} \\s/+%D0%BE%D1%82%D1%80%D0%B0%D1%81%D0%BB%D0%B8-%D0%BF%D1%80%D0%B0%D0%B2%D0%B0(?:[/?\\s]|$) [NC]',
    'RewriteRule ^ /otrasli-prava/ [R=301,L]',
    'RewriteCond %{THE_REQUEST} \\s/+%D0%BF%D1%80%D0%B0%D0%BA%D1%82%D0%B8%D0%BA%D0%B0(?:[/?\\s]|$) [NC]',
    'RewriteRule ^ /dela/ [R=301,L]',
    'RewriteCond %{THE_REQUEST} \\s/+%D1%86%D0%B5%D0%BD%D1%8B(?:[/?\\s]|$) [NC]',
    'RewriteRule ^ /ceny/ [R=301,L]',
    'RewriteCond %{THE_REQUEST} \\s/+%D0%BC%D0%B0%D1%82%D0%B5%D1%80%D0%B8%D0%B0%D0%BB%D1%8B(?:[/?\\s]|$) [NC]',
    'RewriteRule ^ /materialy/ [R=301,L]',
    'RewriteCond %{THE_REQUEST} \\s/+%D0%BA%D0%BE%D0%BD%D1%82%D0%B0%D0%BA%D1%82%D1%8B(?:[/?\\s]|$) [NC]',
    'RewriteRule ^ /kontakty/ [R=301,L]',
    'RewriteCond %{REQUEST_FILENAME} !-f',
    'RewriteCond %{REQUEST_FILENAME} !-d',
    'RewriteRule ^(.+)$ /$1/ [R=301,L]',
    '</IfModule>',
    '<IfModule mod_headers.c>',
    'Header set X-Content-Type-Options "nosniff"',
    'Header set Referrer-Policy "strict-origin-when-cross-origin"',
    'Header set X-Frame-Options "SAMEORIGIN"',
    'Header set Permissions-Policy "geolocation=(self), microphone=(), camera=()"',
    '</IfModule>',
    '<FilesMatch "\\.pdf$">',
    '<IfModule mod_headers.c>',
    'Header set Content-Type "application/pdf"',
    'Header set Content-Disposition "inline"',
    'Header set Cache-Control "public, max-age=86400"',
    '</IfModule>',
    '</FilesMatch>',
    '<FilesMatch "\\.(css|js|png|jpg|jpeg|gif|webp|avif|svg|woff2?)$">',
    'Header set Cache-Control "public, max-age=31536000, immutable"',
    '</FilesMatch>',
    '',
  ].join('\n');
  await fs.writeFile(path.join(OUT_DIR, '.htaccess'), htaccess, 'utf8');

  const robots = [
    'User-agent: *',
    'Disallow: /send.php',
    'Disallow: /wp-admin/',
    'Disallow: /wp-login.php',
    'Disallow: /xmlrpc.php',
    'Allow: /',
    'Allow: /wp-content/themes/prezum/assets/',
    'Allow: /wp-content/themes/prezum/images/',
    'Clean-param: utm_source&utm_medium&utm_campaign&utm_term&utm_content&yclid&gclid&fbclid&from&ref /',
    'Sitemap: https://prezum.ru/sitemap.xml',
    '',
  ].join('\n');
  await fs.writeFile(path.join(OUT_DIR, 'robots.txt'), robots, 'utf8');

  const sendPhp = `<?php
declare(strict_types=1);

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    exit('Method not allowed');
}

function clean_text(string $value, int $limit): string {
    $value = trim(strip_tags($value));
    $value = preg_replace('/[\\x00-\\x1F\\x7F]/u', ' ', $value) ?? '';
    return mb_substr($value, 0, $limit);
}

if (!empty($_POST['website'] ?? '') || empty($_POST['consent'] ?? '')) {
    header('Location: /kontakty/?contact_status=invalid');
    exit;
}

$name = clean_text((string)($_POST['client_name'] ?? ''), 80);
$phone = clean_text((string)($_POST['phone'] ?? ''), 40);
$email = filter_var((string)($_POST['email'] ?? ''), FILTER_VALIDATE_EMAIL) ?: '';
$message = clean_text((string)($_POST['message'] ?? ''), 1200);

if ($name === '' || $phone === '') {
    header('Location: /kontakty/?contact_status=invalid');
    exit;
}

$to = 'info@prezum.ru';
$subject = 'Заявка с сайта Презумпция';
$body = "Новая заявка с сайта Презумпция\\n\\n";
$body .= "Имя: {$name}\\n";
$body .= "Телефон: {$phone}\\n";
if ($email !== '') { $body .= "Email: {$email}\\n"; }
if ($message !== '') { $body .= "Сообщение: {$message}\\n"; }

$headers = ['Content-Type: text/plain; charset=UTF-8'];
if ($email !== '') { $headers[] = 'Reply-To: ' . $email; }

$sent = mail($to, $subject, $body, implode("\\r\\n", $headers));
header('Location: /kontakty/?contact_status=' . ($sent ? 'sent' : 'error'));
`;
  await fs.writeFile(path.join(OUT_DIR, 'send.php'), sendPhp, 'utf8');
}

async function main() {
  await fs.rm(OUT_DIR, { recursive: true, force: true });
  await fs.mkdir(OUT_DIR, { recursive: true });

  const queue = [...startPaths];
  const seen = new Set();
  const failures = [];

  while (queue.length) {
    const route = queue.shift();
    if (!route || seen.has(route)) continue;
    seen.add(route);
    try {
      const html = await fetchPage(route);
      const rewritten = rewriteHtml(html);
      const outPath = pageOutputPath(route);
      await fs.mkdir(path.dirname(outPath), { recursive: true });
      await fs.writeFile(outPath, rewritten, 'utf8');
      for (const link of extractLinks(html, route)) {
        if (!seen.has(link) && !queue.includes(link)) queue.push(link);
      }
      console.log(`saved ${route}`);
    } catch (error) {
      failures.push(`${route} ${error.message}`);
      console.warn(`skip ${route}: ${error.message}`);
    }
  }

  await copyDir(path.join(THEME_SRC, 'assets'), path.join(THEME_OUT, 'assets'));
  await copyDir(path.join(THEME_SRC, 'images'), path.join(THEME_OUT, 'images'));
  await copyDir(path.join(THEME_SRC, 'js'), path.join(THEME_OUT, 'js'));

  const sitemapUrls = (await Promise.all([...seen].sort().map(sitemapEntry))).join('\n');
  await fs.writeFile(path.join(OUT_DIR, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemapUrls}\n</urlset>\n`, 'utf8');
  await writeStaticSupportFiles();

  console.log(`\nStatic site built: ${OUT_DIR}`);
  console.log(`Pages: ${seen.size}`);
  if (failures.length) {
    console.log(`Failures:\n${failures.join('\n')}`);
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
