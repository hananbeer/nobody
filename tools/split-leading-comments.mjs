/**
 * Move code that follows a line-leading block comment onto the next line.
 *
 *   node tools/split-leading-comments.mjs
 *   node tools/split-leading-comments.mjs --apply
 */
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const apply = process.argv.includes('--apply');
const SKIP_NAME = new Set(['age_left.ts', 'export-glb.ts', 'export-glb.mjs']);
const CODE_EXT = new Set(['.ts', '.wgsl', '.css', '.html']);

const walk = (dir) =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === 'node_modules' || entry.name === 'dist') return [];
      return walk(full);
    }
    if (SKIP_NAME.has(entry.name)) return [];
    return CODE_EXT.has(path.extname(entry.name)) ? [full] : [];
  });

const files = () =>
  [
    ...walk(path.join(root, 'src')),
    path.join(root, 'index.html'),
    path.join(root, 'vite.config.ts'),
    ...walk(path.join(root, 'tools')),
  ].filter((file) => fs.existsSync(file));

const isRegexStart = (text, i, out) => {
  if (text[i] !== '/' || text[i + 1] === '/' || text[i + 1] === '*') return false;
  const prev = out.replace(/\s+$/g, '').slice(-1);
  if (!prev) return true;
  return '=(:,[!&|?{};~+-*%^<>'.includes(prev);
};

const skipString = (text, i, quote) => {
  i += 1;
  while (i < text.length) {
    if (text[i] === '\\') {
      i += 2;
      continue;
    }
    if (text[i] === quote) return i + 1;
    i += 1;
  }
  return text.length;
};

const skipRegex = (text, i) => {
  i += 1;
  let cls = false;
  while (i < text.length) {
    const ch = text[i];
    if (ch === '\\') {
      i += 2;
      continue;
    }
    if (ch === '[') cls = true;
    else if (ch === ']') cls = false;
    else if (ch === '/' && !cls) {
      i += 1;
      while (i < text.length && /[gimsuy]/.test(text[i])) i += 1;
      return i;
    } else if (ch === '\n') return i;
    i += 1;
  }
  return text.length;
};

/** Block comments in real source only (not inside strings or template literals). */
const collectSplitComments = (text, lang, base = 0, out = []) => {
  let i = 0;
  let seen = '';
  while (i < text.length) {
    const ch = text[i];
    if (lang === 'html') {
      if (text.startsWith('<!--', i)) {
        const end = text.indexOf('-->', i + 4);
        const stop = end < 0 ? text.length : end + 3;
        out.push({ start: base + i, end: base + stop });
        i = stop;
        continue;
      }
      if (text.startsWith('<style', i) || text.startsWith('<STYLE', i)) {
        const openEnd = text.indexOf('>', i);
        const close = text.toLowerCase().indexOf('</style>', openEnd + 1);
        if (openEnd >= 0 && close >= 0) {
          collectSplitComments(text.slice(openEnd + 1, close), 'css', base + openEnd + 1, out);
          i = close;
          continue;
        }
      }
      if (text.startsWith('<script', i) || text.startsWith('<SCRIPT', i)) {
        const openEnd = text.indexOf('>', i);
        const close = text.toLowerCase().indexOf('</script>', openEnd + 1);
        if (openEnd >= 0 && close >= 0) {
          collectSplitComments(text.slice(openEnd + 1, close), 'ts', base + openEnd + 1, out);
          i = close;
          continue;
        }
      }
      i += 1;
      continue;
    }

    if (ch === '"' || (lang !== 'wgsl' && ch === "'")) {
      i = skipString(text, i, ch);
      seen += 's';
      continue;
    }

    if (lang === 'ts' && ch === '`') {
      i += 1;
      while (i < text.length) {
        if (text[i] === '\\') {
          i += 2;
          continue;
        }
        if (text[i] === '`') {
          i += 1;
          break;
        }
        if (text[i] === '$' && text[i + 1] === '{') {
          i += 2;
          let depth = 1;
          const exprStart = i;
          while (i < text.length && depth) {
            if (text[i] === '{') depth += 1;
            else if (text[i] === '}') depth -= 1;
            i += 1;
          }
          collectSplitComments(text.slice(exprStart, i - 1), 'ts', base + exprStart, out);
          continue;
        }
        i += 1;
      }
      seen += 's';
      continue;
    }

    if (lang === 'ts' && isRegexStart(text, i, seen)) {
      i = skipRegex(text, i);
      seen += 'r';
      continue;
    }

    if ((lang === 'css' || lang === 'ts' || lang === 'wgsl') && text.startsWith('/*', i)) {
      const end = text.indexOf('*/', i + 2);
      const stop = end < 0 ? text.length : end + 2;
      out.push({ start: base + i, end: base + stop });
      i = stop;
      seen += 'c';
      continue;
    }

    if ((lang === 'ts' || lang === 'wgsl') && text.startsWith('//', i)) {
      let end = i + 2;
      while (end < text.length && text[end] !== '\n') end += 1;
      i = end;
      seen += 'c';
      continue;
    }

    seen += ch;
    i += 1;
  }
  return out;
};

const langOf = (file) => {
  const ext = path.extname(file);
  if (ext === '.wgsl') return 'wgsl';
  if (ext === '.css') return 'css';
  if (ext === '.html') return 'html';
  return 'ts';
};

const lineStartOf = (text, i) => {
  const nl = text.lastIndexOf('\n', i - 1);
  return nl < 0 ? 0 : nl + 1;
};

const lineEndOf = (text, i) => {
  const nl = text.indexOf('\n', i);
  return nl < 0 ? text.length : nl;
};

const splitOnce = (text, lang) => {
  const comments = collectSplitComments(text, lang);
  let out = text;
  let changed = 0;
  for (const comment of [...comments].sort((a, b) => b.start - a.start)) {
    const lineStart = lineStartOf(out, comment.start);
    const indent = out.slice(lineStart, comment.start);
    if (indent.trim()) continue;
    const lineEnd = lineEndOf(out, comment.end);
    const rest = out.slice(comment.end, lineEnd);
    if (!rest.trim()) continue;
    out = `${out.slice(0, comment.end)}\n${indent}${rest.trimStart()}${out.slice(lineEnd)}`;
    changed += 1;
  }
  return { text: out, changed };
};

const splitFile = (text, lang) => {
  let current = text;
  let total = 0;
  for (let n = 0; n < 20; n++) {
    const next = splitOnce(current, lang);
    if (!next.changed) return { text: current, changed: total };
    current = next.text;
    total += next.changed;
  }
  throw new Error('split did not settle');
};

let filesChanged = 0;
let commentsMoved = 0;
const samples = [];
for (const file of files()) {
  const before = fs.readFileSync(file, 'utf8');
  const { text, changed } = splitFile(before, langOf(file));
  if (!changed) continue;
  filesChanged += 1;
  commentsMoved += changed;
  if (samples.length < 8) {
    const rel = path.relative(root, file);
    samples.push(`${rel}: ${changed}`);
  }
  if (apply) fs.writeFileSync(file, text);
}
console.log(
  `${apply ? 'applied' : 'dry-run'} files ${filesChanged} comments ${commentsMoved}`,
);
for (const sample of samples) console.log(sample);