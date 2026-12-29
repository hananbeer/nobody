/**
 * Rename src/ folders and files from Turkish to English; rewrite import paths only.
 * Run from repo root: node tools/rename-to-english.mjs [--apply]
 */
import {
  readdirSync,
  readFileSync,
  writeFileSync,
  mkdirSync,
  renameSync,
  rmSync,
  statSync,
} from 'node:fs';
import { dirname, join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(fileURLToPath(new URL('..', import.meta.url)));
const src = join(root, 'src');
const apply = process.argv.includes('--apply');

const DIR = {
  sayfa: 'page',
  cizici: 'drawer',
  yontu: 'sculpture',
  kafes: 'cage',
  doku: 'texture',
  hucre: 'cell',
  fizik: 'physics',
  kil: 'hair',
  goz: 'eye',
  agiz: 'mouth',
  giysi: 'garment',
  su: 'water',
  alet: 'tool',
  yas: 'age',
  huy: 'temper',
  ses: 'sound',
  ortak: 'shared',
  sozlesme: 'contract',
  bugu: 'mist',
  fener: 'flashlight',
  hava: 'air',
  isi: 'heat',
  kar: 'snow',
  ter: 'sweat',
  yama: 'patch',
};

/** Whole basename (no extension), longest keys first applied via override lookup */
const BASE = {
  sahne_isci: 'scene_worker',
  hesap_isci: 'compute_worker',
  hesap_kucuk: 'compute_small',
  kil_is: 'hair_job',
  kare_ara: 'frame_seek',
  ltc_tablo: 'ltc_table',
  renkharita2: 'color_map2',
  renkharita: 'color_map',
  oksijenharita: 'oxygen_map',
  ortaharita: 'common_map',
  boyunharita: 'neck_map',
  dokuharita: 'texture_map',
  ayrintiharita: 'detail_map',
  yanharita: 'cheek_map',
  kulakharita: 'ear_map',
  hedefiz: 'target_trace',
  cizgisozluk: 'line_dictionary',
  fenerderi: 'flashlight_skin',
  fenergoz: 'flashlight_eye',
  fenerisi: 'flashlight_heat',
  dudakboya: 'lip_paint',
  ogrencikur: 'student_build',
  yuzcizgi90: 'face_line90',
  kulakiz: 'ear_grid',
  kulakonu: 'ear_tip',
  gozag: 'eye_mesh',
  yanakag: 'cheek_mesh',
  yaskabarti90: 'age_emboss90',
  yasburunveri: 'age_nose_data',
  yassapmaharita: 'age_spread_map',
  yasogrenci: 'age_student',
  yasdoksan: 'age_fifty_eight',
  yasharita90: 'age_map90',
  yasharita24: 'age_map24',
  yasharita08: 'age_map08',
  yasharita: 'age_map',
  yassapma: 'age_spread',
  deri_yer: 'skin_place',
  kiltaa: 'hair_taa',
  yamauv: 'patch_uv',
  uvgecis: 'uv_transition',
  uvtek: 'uv_single',
  odakkaro: 'focus_char',
  onkaro: 'front_char',
  cevre_yer: 'surround_place',
  cocuk_dik: 'child_sew',
  disyanak: 'outer_cheek',
  yuzey824: 'surface824',
  yuzey90: 'surface90',
  yaskabart: 'age_emboss',
  yuz90: 'face90',
  gurkisa: 'wr_short',
  arayuz: 'ui',
  tipler: 'types',
  dudak_renk: 'lip_color',
  dudak_tablo: 'lip_table',
  dudak_yuz: 'lip_face',
  kapak_hedef: 'eyelid_target',
  kapak_kart: 'eyelid_card',
  kapak_oynat: 'eyelid_animate',
  kapak_tablo: 'eyelid_table',
  kulak_yas: 'ear_age',
  kulak_tablo: 'ear_table',
  kulak_ek: 'ear_extra',
  boyun_tablo: 'neck_table',
  burun_tablo: 'nose_table',
  cukur_tablo: 'pit_table',
  govde_tablo: 'body_table',
  golge_tablo: 'shadow_table',
  hedef_tablo: 'target_table',
  sablon_tablo: 'template_table',
  taban_tablo: 'base_table',
  cevre_izgara: 'surround_grid',
  cevre_kapak_tablo: 'surround_eyelid_table',
  cevre_kivrim_tablo: 'surround_wrinkle_table',
  cevre_tablo: 'surround_table',
  cevre_yas_tablo: 'surround_age_table',
  kirpik_olcu: 'lash_measure',
  genc_tablo: 'young_table',
  cocuk_tablo: 'child_table',
  yasli_tablo: 'aged_table',
  kose_tablo: 'corner_table',
  ogrenci08: 'student08',
  ogrenci24: 'student24',
  ogrenci90: 'student90',
  tablo08: 'table08',
  tablo24: 'table24',
  tablo90: 'table90',
  sakal58: 'beard58',
  yanak8: 'cheek8',
  boyun8: 'neck8',
  dudak90: 'lip90',
};

const SEG = {
  adam: 'man',
  ag: 'mesh',
  agac: 'tree',
  agiz: 'mouth',
  akan: 'flowing',
  alan: 'field',
  alet: 'tool',
  alt: 'sub',
  ana: 'main',
  arka: 'back',
  bakis: 'gaze',
  bardak: 'glass',
  basta: 'start',
  basvuru: 'apply',
  beden: 'size',
  bekci: 'guard',
  bekleyis: 'waiting',
  bicim: 'shape',
  bolge: 'region',
  bolme: 'partition',
  boru: 'pipe',
  bos: 'empty',
  boyun: 'neck',
  buda: 'bud',
  bugu: 'mist',
  burun: 'nose',
  calici: 'player',
  canli: 'live',
  cene: 'jaw',
  cevre: 'surround',
  cikis: 'output',
  ciz: 'draw',
  cizgi: 'line',
  cizici: 'drawer',
  cizim: 'drawing',
  cocuk: 'child',
  coz: 'solve',
  cozucu: 'solver',
  cukur: 'pit',
  damar: 'vein',
  darbe: 'stroke',
  denetim: 'control',
  deri: 'skin',
  dik: 'sew',
  dikis: 'stitch',
  dil: 'tongue',
  dis: 'tooth',
  dizi: 'row',
  doku: 'texture',
  dudak: 'lip',
  duzelt: 'correct',
  duzle: 'flatten',
  egriler: 'curves',
  ek: 'extra',
  el: 'hand',
  esleme: 'mapping',
  et: 'flesh',
  fener: 'flashlight',
  gecis: 'transition',
  gecmis: 'history',
  genc: 'young',
  girdi: 'input',
  giysi: 'garment',
  golge: 'shadow',
  gorunum: 'view',
  gorus: 'sight',
  govde: 'body',
  goz: 'eye',
  haber: 'message',
  hafif: 'light',
  hal: 'state',
  harita: 'map',
  hatsira: 'history_buf',
  hav: 'draft',
  hava: 'air',
  havuz: 'pool',
  hazir: 'ready',
  hedef: 'target',
  hesap: 'compute',
  hizla: 'accelerate',
  huy: 'temper',
  ileti: 'message',
  ilk: 'first',
  isi: 'heat',
  isik: 'light',
  isikan: 'illuminate',
  isin: 'ray',
  islak: 'wet',
  isler: 'jobs',
  iz: 'trace',
  izdus: 'projection',
  izler: 'traces',
  jet: 'jet',
  kablo: 'cable',
  kademe: 'stage',
  kafa: 'head',
  kalip: 'pattern',
  kamera: 'camera',
  kanal: 'channel',
  kapak: 'eyelid',
  kapsama: 'coverage',
  kar: 'snow',
  kart: 'card',
  kas: 'muscle',
  kaydirici: 'slider',
  kayit: 'recording',
  kesik: 'cut',
  kil: 'hair',
  kilavuz: 'guide',
  kirisik: 'wrinkled',
  kirpik: 'lash',
  kisalt: 'shorten',
  kisi: 'person',
  kisilik: 'personality',
  kivrim: 'wrinkle',
  kod: 'code',
  kok: 'root',
  kol: 'arm',
  kopru: 'bridge',
  kose: 'corner',
  kosegen: 'diagonal',
  kostik: 'cornea',
  kubbe: 'dome',
  kulak: 'ear',
  kumas: 'fabric',
  kur: 'build',
  leke: 'stain',
  liste: 'list',
  maymun: 'monkey',
  metin: 'text',
  mizac: 'temperament',
  nazik: 'gentle',
  nitelik: 'attribute',
  nokta: 'point',
  ogrenci: 'student',
  olay: 'event',
  olcu: 'measure',
  olu: 'shell',
  on: 'front',
  onbellek: 'cache',
  onplan: 'foreground',
  orgu: 'knit',
  ortak: 'common',
  oturt: 'fit',
  parca: 'part',
  parcala: 'split',
  parcali: 'partial',
  parla: 'shine',
  parlak: 'glossy',
  patlama: 'burst',
  perde: 'curtain',
  portre: 'portrait',
  renk: 'color',
  ruzgar: 'wind',
  sablon: 'template',
  sahne: 'scene',
  sakak: 'temple',
  sakal: 'beard',
  sekme: 'bounce',
  serp: 'scatter',
  ses: 'sound',
  soz: 'strings',
  sozluk: 'dictionary',
  studyo: 'studio',
  su: 'water',
  taban: 'base',
  tablo: 'table',
  tane: 'grain',
  temas: 'contact',
  temel: 'base',
  ten: 'complexion',
  tepki: 'reaction',
  ter: 'sweat',
  topla: 'gather',
  tur: 'type',
  tutam: 'strand',
  ucgen: 'triangle',
  uret: 'generate',
  usul: 'gentle',
  yakin: 'near',
  yama: 'patch',
  yanak: 'cheek',
  yari: 'half',
  yas: 'age',
  yasakis: 'forbidden',
  yasboya: 'age_paint',
  yasburun: 'age_nose',
  yascil: 'age_line',
  yasgenc: 'age_young',
  yasisik: 'age_light',
  yaskab: 'age_dome',
  yaskatman: 'age_layer',
  yasli: 'aged',
  yassol: 'age_sol',
  yay: 'spring',
  yel: 'wind',
  yerel: 'local',
  yerles: 'placement',
  yon: 'direction',
  yuk: 'load',
  yukleme: 'loading',
  yumusat: 'soften',
  yuz: 'face',
  yuzey: 'surface',
  zar: 'mucosa',
  maske: 'mask',
  sil: 'erase',
  sirt: 'back',
  biriktir: 'accumulate',
  birles: 'merge',
  sigdir: 'inject',
  odak: 'focus',
  daire: 'circle',
  isinim: 'radiance',
  once: 'prior',
  au: 'au',
  iris: 'iris',
  gpu: 'gpu',
  ltc: 'ltc',
  sdf: 'sdf',
  taa: 'taa',
};

function splitCompound(name) {
  if (BASE[name]) return BASE[name];
  const memo = new Map();
  function eat(s) {
    if (!s) return '';
    if (memo.has(s)) return memo.get(s);
    if (BASE[s]) return s;
    if (/^\d+$/.test(s)) return s;
    const num = s.match(/^([a-z]+)(\d+.*)$/);
    if (num && SEG[num[1]]) {
      const out = `${SEG[num[1]]}${num[2]}`;
      memo.set(s, out);
      return out;
    }
    if (SEG[s]) {
      memo.set(s, SEG[s]);
      return SEG[s];
    }
    let best = null;
    for (let i = 1; i < s.length; i++) {
      const left = s.slice(0, i);
      const right = s.slice(i);
      if (!SEG[left]) continue;
      const r = eat(right);
      if (r == null) continue;
      const cand = `${SEG[left]}_${r}`;
      if (!best || cand.length < best.length) best = cand;
    }
    if (best) {
      memo.set(s, best);
      return best;
    }
    return null;
  }
  const out = eat(name);
  if (!out) throw new Error(`cannot translate basename: ${name}`);
  return out.replace(/__/g, '_');
}

function translateBase(filename) {
  let base = filename;
  let ext = '';
  if (filename.endsWith('.d.ts')) {
    base = filename.slice(0, -5);
    ext = '.d.ts';
  } else {
    const dot = filename.lastIndexOf('.');
    ext = dot === -1 ? '' : filename.slice(dot);
    base = dot === -1 ? filename : filename.slice(0, dot);
  }
  if (BASE[base]) return `${BASE[base]}${ext}`;
  if (base.includes('_')) {
    const parts = base.split('_').map((p) => {
      if (BASE[p]) return BASE[p];
      if (/^\d+$/.test(p)) return p;
      const num = p.match(/^([a-z]+)(\d+.*)$/);
      if (num && SEG[num[1]]) return `${SEG[num[1]]}${num[2]}`;
      if (SEG[p]) return SEG[p];
      return splitCompound(p);
    });
    return `${parts.join('_')}${ext}`;
  }
  return `${splitCompound(base)}${ext}`;
}

function translateDir(relDir) {
  if (!relDir || relDir === '.') return relDir;
  return relDir
    .split(sep)
    .map((p) => DIR[p] ?? p)
    .join(sep);
}

function walk(dir, files = []) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, files);
    else files.push(p);
  }
  return files;
}

const allFiles = walk(src);
const pairs = allFiles.map((abs) => {
  const rel = relative(src, abs);
  const dir = dirname(rel);
  const file = translateBase(rel.split(sep).pop());
  const newRel = join(translateDir(dir), file);
  return { abs, rel: rel.split(sep).join('/'), newRel: newRel.split(sep).join('/') };
});

for (const p of pairs) {
  if (p.rel === p.newRel) continue;
}

const replacements = [];
for (const p of pairs) {
  if (p.rel !== p.newRel) replacements.push([p.rel, p.newRel]);
}
replacements.sort((a, b) => b[0].length - a[0].length);

console.log(`Files to rename: ${replacements.length}`);
if (!apply) {
  for (const [from, to] of replacements.slice(0, 40)) console.log(`  ${from} -> ${to}`);
  if (replacements.length > 40) console.log(`  ... and ${replacements.length - 40} more`);
  console.log('\nDry run. Pass --apply to rename and rewrite imports.');
  process.exit(0);
}

for (const p of pairs) {
  const dest = join(src, p.newRel);
  mkdirSync(dirname(dest), { recursive: true });
  if (p.abs !== dest) renameSync(p.abs, dest);
}

function prune(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) {
      prune(p);
      if (readdirSync(p).length === 0) rmSync(p, { recursive: true });
    }
  }
}
prune(src);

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

const dirReplacements = Object.entries(DIR)
  .map(([from, to]) => [`src/${from}/`, `src/${to}/`])
  .sort((a, b) => b[0].length - a[0].length);

for (const file of walkRoot(root)) {
  let text = readFileSync(file, 'utf8');
  let next = text;
  for (const [from, to] of replacements) {
    const re = new RegExp(from.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g');
    next = next.replace(re, to);
  }
  for (const [from, to] of dirReplacements) {
    next = next.replaceAll(from, to);
  }
  // vite/config path patterns
  next = next.replace(/\/src\/drawer\/drawer\.ts/g, '/src/drawer/drawer.ts');
  if (next !== text) writeFileSync(file, next);
}

console.log('Done. Run npm run typecheck.');
