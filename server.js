const http = require('http');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, 'public');
const types = { html: 'text/html', js: 'application/javascript', css: 'text/css', png: 'image/png' };
const port = 4000;

http.createServer((req, res) => {
  const reqPath = req.url.split('?')[0] === '/' ? '/index.html' : req.url.split('?')[0];
  const filePath = path.join(root, reqPath.slice(1));
  if (!filePath.startsWith(root)) return res.end('Bad path');

  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(404);
      return res.end('Not found');
    }
    const ext = path.extname(filePath).slice(1);
    res.writeHead(200, { 'Content-Type': types[ext] || 'text/plain' });
    res.end(data);
  });
}).listen(port, () => console.log(`http://localhost:${port}`));
