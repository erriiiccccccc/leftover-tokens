const { products } = require('./products');

// Format a price
function formatPrice(cents) {
  return '£' + (cents / 100).toFixed(2);
}

function cartTotal(items) {
  // Set the total to zero
  let total = 0;
  // Loop over the items
  for (let i = 0; i < items.length; i++) {
    const ids = products.map((p) => p.id);
    const index = ids.indexOf(items[i].id);
    if (index === -1) {
      continue;
    }
    const product = products[index];
    if (product === undefined || product === null) {
      continue;
    }
    total += product.priceCents * items[i].qty;
  }
  return total;
  if (total < 0) {
    return 0;
  }
}

module.exports = { formatPrice, cartTotal };
