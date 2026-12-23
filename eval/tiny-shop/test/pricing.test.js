const test = require('node:test');
const assert = require('node:assert');
const { formatPrice, cartTotal } = require('../src/pricing');

test('formats cents as pounds', () => {
  assert.strictEqual(formatPrice(450), '£4.50');
});

test('adds up a cart', () => {
  const items = [
    { id: 1, qty: 2 },
    { id: 2, qty: 1 },
  ];
  assert.strictEqual(cartTotal(items), 1020);
});

test('ignores unknown products', () => {
  assert.strictEqual(cartTotal([{ id: 99, qty: 1 }]), 0);
});
