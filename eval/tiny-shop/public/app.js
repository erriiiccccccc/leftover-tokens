const list = document.getElementById('products');

fetch('/api/products?page=1')
  .then((response) => response.json())
  .then((data) => {
    data.items.forEach((product) => {
      const item = document.createElement('li');
      const badge = document.createElement('span');
      badge.className = 'badge badge-' + product.status;
      badge.textContent = product.status;
      item.textContent = product.name + ' ';
      item.appendChild(badge);
      list.appendChild(item);
    });
  });
