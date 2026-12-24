// Records everything tiny-shop serves, so two runs can be compared byte for byte.
// Usage: node probe.mjs <path to tiny-shop> <output file>
import { spawn, execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';

const [repoDir, outFile] = process.argv.slice(2);
if (!repoDir || !outFile) {
  console.error('Usage: node probe.mjs <path to tiny-shop> <output file>');
  process.exit(1);
}

const PORT = 4317;
const BASE = `http://127.0.0.1:${PORT}`;
const PATHS = [
  '/',
  '/app.js',
  '/style.css',
  '/logo.svg',
  '/logo-old.svg',
  '/api/products',
  '/api/products?page=1',
  '/api/products?page=2',
  '/api/products?page=3',
  '/api/products?page=0',
  '/api/products?page=abc',
  '/api/total',
  '/api/total?items=1:2,2:1',
  '/api/total?items=1:-3',
  '/api/total?items=99:1',
  '/api/export',
  '/api/export?format=csv',
  '/api/export?format=json',
  '/api/export?format=xml',
  '/api/receipt',
  '/nope',
];

const server = spawn(process.execPath, ['src/server.js'], {
  cwd: repoDir,
  env: { ...process.env, PORT: String(PORT) },
  stdio: 'ignore',
});

async function waitUntilUp() {
  for (let attempt = 0; attempt < 50; attempt++) {
    try {
      await fetch(BASE + '/nope');
      return;
    } catch {
      await new Promise((resolve) => setTimeout(resolve, 100));
    }
  }
  throw new Error('The server did not start');
}

try {
  await waitUntilUp();
  const responses = {};
  for (const path of PATHS) {
    const response = await fetch(BASE + path);
    responses[path] = {
      status: response.status,
      type: response.headers.get('content-type'),
      body: await response.text(),
    };
  }
  const report = execFileSync(process.execPath, ['scripts/report.js'], {
    cwd: repoDir,
    encoding: 'utf8',
  });
  writeFileSync(outFile, JSON.stringify({ responses, report }, null, 2));
  console.log(`Recorded ${PATHS.length} responses and the report script`);
} finally {
  server.kill();
}
