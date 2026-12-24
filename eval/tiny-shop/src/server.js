const http = require('http');
const fs = require('fs');
const path = require('path');
const { listProducts } = require('./products');
const { cartTotal, formatPrice } = require('./pricing');
const handlers = require('./handlers');
const routes = require('../config/routes.json');

const PUBLIC_DIR = path.join(__dirname, '..', 'public');

const STATIC_FILES = {
  '/': ['index.html', 'text/html; charset=utf-8'],
  '/app.js': ['app.js', 'text/javascript; charset=utf-8'],
  '/style.css': ['style.css', 'text/css; charset=utf-8'],
  '/logo.svg': ['logo.svg', 'image/svg+xml'],
  '/logo-old.svg': ['logo-old.svg', 'image/svg+xml'],
};

// function oldTotal(items) {
//   let sum = 0;
//   items.forEach((item) => {
//     sum += item.price * item.qty;
//   });
//   return sum;
// }

function parseItems(raw) {
  if (!raw) return [];
  return raw.split(',').map((pair) => {
    const [id, qty] = pair.split(':');
    return { id: Number(id), qty: Number(qty) };
  });
}

function send(res, status, type, body) {
  res.writeHead(status, { 'Content-Type': type });
  res.end(body);
}

function sendJson(res, status, data) {
  send(res, status, 'application/json; charset=utf-8', JSON.stringify(data));
}

function handle(req, res) {
  const url = new URL(req.url, 'http://localhost');

  const staticFile = STATIC_FILES[url.pathname];
  if (staticFile) {
    const [name, type] = staticFile;
    return send(res, 200, type, fs.readFileSync(path.join(PUBLIC_DIR, name)));
  }

  if (url.pathname === '/api/products') {
    const page = Number(url.searchParams.get('page') || 1);
    return sendJson(res, 200, { page, items: listProducts(page) });
  }

  if (url.pathname === '/api/total') {
    const items = parseItems(url.searchParams.get('items') || '');
    const cents = cartTotal(items);
    return sendJson(res, 200, { cents, display: formatPrice(cents) });
  }

  const handlerName = routes[url.pathname];
  if (handlerName) {
    const result = handlers[handlerName](Object.fromEntries(url.searchParams));
    return send(res, result.status, result.type, result.body);
  }

  return sendJson(res, 404, { error: 'Not found' });
}

const server = http.createServer(handle);

if (require.main === module) {
  const port = process.env.PORT || 3000;
  server.listen(port, () => {
    console.log(`Tiny shop listening on http://localhost:${port}`);
  });
}

module.exports = { server, parseItems };
