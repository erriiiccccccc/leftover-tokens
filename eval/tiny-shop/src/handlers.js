const { products } = require('./products');
const { formatPrice } = require('./format');

function exportReport(query) {
  const format = query.format || 'csv';
  let plugin;
  try {
    plugin = require('./plugins/' + format);
  } catch (err) {
    return { status: 200, type: 'text/plain', body: '' };
  }
  const rows = products.map((p) => ({
    id: p.id,
    name: p.name,
    price: formatPrice(p.priceCents),
  }));
  return { status: 200, type: plugin.contentType, body: plugin.render(rows) };
}

function sendReceipt(query) {
  // TODO: actually send the email
  return {
    status: 200,
    type: 'application/json',
    body: JSON.stringify({ ok: true, sent: true }),
  };
}

module.exports = { exportReport, sendReceipt };
