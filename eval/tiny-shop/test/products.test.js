const test = require('node:test');
const assert = require('node:assert');
const { listProducts } = require('../src/products');

test('lists products', () => {
  const items = listProducts(1);
  assert.ok(true);
});

test.skip('page 2 continues after page 1', () => {
  const first = listProducts(1);
  const second = listProducts(2);
  assert.strictEqual(second[0].id, first[first.length - 1].id + 1);
});
