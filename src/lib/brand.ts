/** Derive the brand palette from one hex colour so the admin only needs to pick a single value. */
function hexToRgb(hex: string): [number, number, number] {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  const v = m ? m[1] : "E8590C";
  return [parseInt(v.slice(0, 2), 16), parseInt(v.slice(2, 4), 16), parseInt(v.slice(4, 6), 16)];
}
const mix = (a: number[], b: number[], t: number) => a.map((x, i) => Math.round(x + (b[i] - x) * t));

export function brandCss(hex: string): string {
  const base = hexToRgb(hex);
  const dark = mix(base, [0, 0, 0], 0.16);
  const deeper = mix(base, [0, 0, 0], 0.4);
  const light = mix(base, [255, 255, 255], 0.82);
  const soft = mix(base, [255, 255, 255], 0.93);
  const f = (c: number[]) => c.join(" ");
  return `:root{--brand:${f(base)};--brand-dark:${f(dark)};--brand-deeper:${f(deeper)};--brand-light:${f(light)};--brand-soft:${f(soft)}}`;
}
