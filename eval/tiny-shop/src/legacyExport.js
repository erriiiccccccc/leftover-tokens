const { products } = require('./products');

function exportXml() {
  const items = products
    .map((p) => `  <product id="${p.id}"><name>${p.name}</name></product>`)
    .join('\n');
  return `<products>\n${items}\n</products>`;
}

module.exports = { exportXml };
