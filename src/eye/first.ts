/** İLK GÖRÜNTÜNÜN GÖZÜ (58): dört hattı (küre, pınar, sıvı, raf) çabuk derlenen metin. Yaş sayıları 58'de hep 0'dır: öbür yaşların kolları budanır; `gzGur`ün dört köşesi tek metinle, döngüde (değer aynı). Asıl hatlar arkadan gelir (`Goz.tam`), yüzün tam hatlarıyla aynı karede yerine geçer.
 * Aradığı satırlardan biri değiştiyse atar; göz asıl metinle kurulur. */
import { buda } from '../drawer/bud.ts';

const degis = (k: string, a: string | RegExp, b: string): string => {
  const y = k.replace(a, () => b);
  if (y === k) throw new Error(`ilk göz, yok: ${a}`);
  return y;
};
const fnKes = (k: string, ad: string): string => {
  const m = new RegExp(`fn ${ad}\\s*\\(`).exec(k);
  if (!m) throw new Error(`ilk göz, yok: ${ad}`);
  const g = k.indexOf('{', m.index);
  let d = 0;
  for (let i = g; i < k.length; i++) {
    if (k[i] === '{') d++;
    else if (k[i] === '}' && !--d) return k.slice(m.index, i + 1);
  }
  throw new Error(`ilk göz, yok: ${ad}`);
};
export function ilkGoz(kod: string): string {
  let k = degis(
    kod,
    fnKes(kod, 'gzGur'),
    'fn gzGur(p: vec2f) -> f32 { let i = floor(p); let f = p - i; let u = f * f * (3.0 - 2.0 * f); var r = vec4f(0.0); for (var n = 0; n < 4; n++) { r = vec4f(r.yzw, gzRas(i + vec2f(vec2i(n & 1, n >> 1)))); } return mix(mix(r.x, r.y, u.x), mix(r.z, r.w, u.x), u.y) * 2.0 - 1.0; }',
  );
  k = degis(k, fnKes(k, 'gzW'), 'fn gzW() -> vec4f { return vec4f(0.0, 0.0, 1.0, 0.0); }');
  k = k
    .replace(/(?<!fn )gzGenc24\(\)/g, '0.0')
    .replace(/(?<!fn )gzCocuk\(\)/g, '0.0')
    .replace(/gzW\(\)\.([xyzw])/g, (_, c) => (c === 'z' ? '1.0' : '0.0'));
  return buda(k, { 'gz.yas.x': 0, 'gz.yas.y': 0, 'gz.yas.z': 0, 'gz.yas.w': 0 }).replace(
    /gz\.yas\.[xyzw]\b/g,
    '0.0',
  );
}
