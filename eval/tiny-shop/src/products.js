const fs = require('fs');

const PAGE_SIZE = 3;

const products = [
  { id: 1, name: 'Notebook', priceCents: 450, status: 'new' },
  { id: 2, name: 'Pen', priceCents: 120, status: 'sale' },
  { id: 3, name: 'Backpack', priceCents: 3200, status: 'new' },
  { id: 4, name: 'Desk lamp', priceCents: 1899, status: 'sale' },
  { id: 5, name: 'Stapler', priceCents: 799, status: 'new' },
  { id: 6, name: 'Marker set', priceCents: 650, status: 'sale' },
  { id: 7, name: 'Calendar', priceCents: 999, status: 'new' },
];

function listProducts(page) {
  console.log('DEBUG listProducts page', page);
  const start = (page - 1) * PAGE_SIZE;
  const end = start + PAGE_SIZE - 1;
  return products.slice(start, end);
}

module.exports = { products, listProducts, PAGE_SIZE };
