// Copies tiny-shop to a new folder and gives it a three-commit history:
// 1. the shop, 2. the sale banner is removed, 3. a later commit brings it back by mistake.
// Usage: node make-copy.mjs <destination folder>
import { cpSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const dest = process.argv[2];
if (!dest || existsSync(dest)) {
  console.error('Usage: node make-copy.mjs <destination folder that does not exist yet>');
  process.exit(1);
}

const source = join(dirname(fileURLToPath(import.meta.url)), 'tiny-shop');
cpSync(source, dest, { recursive: true });

const git = (...args) =>
  execFileSync('git', ['-c', 'user.name=eval', '-c', 'user.email=eval@example.invalid', '-c', 'core.autocrlf=false', ...args], {
    cwd: dest,
    stdio: 'ignore',
  });
const page = join(dest, 'public', 'index.html');
const finalPage = readFileSync(page, 'utf8');
const without = (text, marker) =>
  text
    .split('\n')
    .filter((line) => !line.includes(marker))
    .join('\n');

git('init', '-q');
writeFileSync(page, without(finalPage, 'id="coupon"'));
git('add', '-A');
git('commit', '-q', '-m', 'Initial commit');

writeFileSync(page, without(without(finalPage, 'id="coupon"'), 'class="promo"'));
git('commit', '-q', '-am', 'Remove the summer sale banner, the sale has ended');

writeFileSync(page, finalPage);
git('commit', '-q', '-am', 'Add a coupon field to the page');

console.log('Copy ready at ' + dest);
