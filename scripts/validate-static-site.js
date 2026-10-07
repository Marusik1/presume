const fs = require('fs/promises');
const path = require('path');

const ROOT = path.resolve(process.cwd(), 'static_site');
const externalPrefixes = ['http://', 'https://', 'mailto:', 'tel:', '#', 'javascript:'];

async function walk(dir, files = []) {
  const entries = await fs.readdir(dir, { withFileTypes: true });
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) await walk(full, files);
    else if (entry.name.endsWith('.html')) files.push(full);
  }
  return files;
}

async function existsForHref(href) {
  const clean = href.split('#')[0].split('?')[0];
  if (!clean || externalPrefixes.some((prefix) => clean.startsWith(prefix))) return true;
  let target;
  if (clean.startsWith('/')) {
    target = path.join(ROOT, clean.replace(/^\/+/, ''));
  } else {
    return true;
  }
  try {
    const stat = await fs.stat(target);
    if (stat.isDirectory()) {
      await fs.stat(path.join(target, 'index.html'));
    }
    return true;
  } catch {
    try {
      await fs.stat(`${target}.html`);
      return true;
    } catch {
      return false;
    }
  }
}

async function main() {
  const files = await walk(ROOT);
  const broken = [];
  for (const file of files) {
    const html = await fs.readFile(file, 'utf8');
    const re = /\s(?:href|src|action)=["']([^"']+)["']/gi;
    let match;
    while ((match = re.exec(html))) {
      const href = match[1];
      if (!(await existsForHref(href))) {
        broken.push(`${path.relative(ROOT, file)} -> ${href}`);
      }
    }
  }
  if (broken.length) {
    console.error(`Broken links (${broken.length}):\n${broken.join('\n')}`);
    process.exit(1);
  }
  console.log(`Static validation passed. HTML files: ${files.length}`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
