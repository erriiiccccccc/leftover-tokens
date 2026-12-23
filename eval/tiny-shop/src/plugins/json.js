const contentType = 'application/json';

function render(rows) {
  return JSON.stringify({ rows });
}

module.exports = { contentType, render };
