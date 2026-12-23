const { products } = require('../src/products');

const value = products.reduce((sum, p) => sum + p.priceCents, 0);

console.log(`Products: ${products.length}`);
console.log(`Catalogue value: ${(value / 100).toFixed(2)}`);
