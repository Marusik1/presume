const fs = require('fs');
const http = require('http');
const path = require('path');

const root = path.resolve(process.cwd(), 'static_site');
const port = Number(process.env.PORT || 18100);
const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.pdf': 'application/pdf',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
};

http.createServer((req, res) => {
  let urlPath = decodeURI((req.url || '/').split('?')[0]);
  if (urlPath.endsWith('/')) urlPath += 'index.html';
  const filePath = path.join(root, urlPath.replace(/^\/+/, ''));
  if (!filePath.startsWith(root)) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }
  fs.readFile(filePath, (error, data) => {
    if (error) {
      res.writeHead(404);
      res.end('Not found');
      return;
    }
    const ext = path.extname(filePath).toLowerCase();
    const headers = { 'content-type': types[ext] || 'application/octet-stream' };
    if (ext === '.pdf') {
      headers['content-disposition'] = 'inline';
    }
    res.writeHead(200, headers);
    res.end(data);
  });
}).listen(port, '127.0.0.1', () => {
  console.log(`static http://127.0.0.1:${port}/`);
});
