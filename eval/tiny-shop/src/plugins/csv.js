const contentType = 'text/csv';

function render(rows) {
  const lines = rows.map((row) => [row.id, row.name, row.price].join(','));
  return ['id,name,price', ...lines].join('\n');
}

module.exports = { contentType, render };
