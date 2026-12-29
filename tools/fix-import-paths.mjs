import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildMaps } from './path-translate.mjs';

const root = join(fileURLToPath(new URL('..', import.meta.url)));
const oldList = readFileSync('/tmp/nobody-old-paths.txt', 'utf8')
  .trim()
  .split('\n')
  .filter(Boolean);
const { fullReps, baseReps } = buildMaps(oldList);

const TEXT_EXT = new Set(['.ts', '.mjs', '.wgsl', '.css', '.html', '.md', '.json']);
function walkRoot(dir, out = []) {
  for (const name of readdirSync(dir)) {
    if (name === 'node_modules' || name === 'dist' || name === '.git') continue;
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walkRoot(p, out);
    else if (TEXT_EXT.has(name.slice(name.lastIndexOf('.')))) out.push(p);
  }
  return out;
}

function esc(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

let touched = 0;
for (const file of walkRoot(root)) {
  let text = readFileSync(file, 'utf8');
  let next = text;
  for (const [from, to] of fullReps) {
    next = next.replace(new RegExp(esc(from), 'g'), to);
  }
  for (const [from, to] of baseReps) {
    next = next.replace(new RegExp(`/${esc(from)}(?=['"?])`, 'g'), `/${to}`);
    next = next.replace(new RegExp(`\\./${esc(from)}(?=['"?])`, 'g'), `./${to}`);
  }
  if (next !== text) {
    writeFileSync(file, next);
    touched++;
  }
}

console.log(
  `Rewrote imports in ${touched} files (${fullReps.length} full, ${baseReps.length} basename rules).`,
);
