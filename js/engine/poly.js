// 일차식, 정비례·반비례 식, π가 들어간 값을 비교하는 작은 도구.  "-1/2x+3" → {x:-1/2, '':3}
const g = (a, b) => (b ? g(b, a % b) : Math.abs(a));
export const fr = (n, d = 1) => { const k = (g(n, d) || 1) * (d < 0 ? -1 : 1); return { n: n / k + 0, d: d / k }; };
export const add = (a, b) => fr(a.n * b.d + b.n * a.d, a.d * b.d);
export const mul = (a, b) => fr(a.n * b.n, a.d * b.d);
export const same = (a, b) => a.n === b.n && a.d === b.d;
export const str = (f) => (f.d === 1 ? `${f.n}` : `${f.n}/${f.d}`);
const num = (s) => { const [i, f = ''] = s.split('.'); return fr(Number(i + f), 10 ** f.length); };
// 반환: {map, terms, simple} 또는 읽을 수 없으면 null
export function parseExpr(raw) {
  const s = String(raw).normalize('NFKC').replace(/\s/g, '').replace(/[−–—]/g, '-').replace(/×|\*/g, '');
  if (!s) return null;
  const parts = s.match(/[+-]?[^+-]+/g);
  if (!parts || parts.join('') !== s) return null;
  const map = {}; const keys = [];
  for (const p of parts) {
    const m = p.match(/^([+-]?)(\d+(?:\.\d+)?)?(?:\/(\d+))?((?:[a-zπ](?:\^\d)?)*)(?:\/(\d+|[a-z]))?$/);
    if (!m || (!m[2] && !m[4]) || (m[3] && !m[2])) return null;
    let c = m[2] ? num(m[2]) : fr(1);
    if (m[1] === '-') c = fr(-c.n, c.d);
    let v = m[4];
    if (m[3]) { if (+m[3] === 0) return null; c = mul(c, fr(1, +m[3])); }
    if (m[5]) { if (/\d/.test(m[5])) { if (+m[5] === 0) return null; c = mul(c, fr(1, +m[5])); } else v += `/${m[5]}`; }
    v = v.split('/').map((x) => (x.match(/[a-zπ](\^\d)?/g) || []).sort().join('')).join('/');
    keys.push(v); map[v] = map[v] ? add(map[v], c) : c;
  }
  const zero = keys.some((k) => map[k].n === 0) && keys.length > 1;
  return { map, simple: new Set(keys).size === keys.length && !zero };
}
export const sameExpr = (a, b) => [...new Set([...Object.keys(a.map), ...Object.keys(b.map)])].every((k) => same(a.map[k] || fr(0), b.map[k] || fr(0)));
// 문제 만들 때 쓰는 식 표기: poly([[3,'x'],[-5,'']]) → "3x-5". 계수는 정수나 "1/2" 같은 글자
export function poly(terms) {
  const out = terms.map(([c, v]) => {
    const f = typeof c === 'object' ? c : num2(c); if (!f.n) return '';
    const a = str(fr(Math.abs(f.n), f.d));
    return (f.n < 0 ? '-' : '+') + (v && a === '1' ? '' : a) + v;
  }).join('');
  return out.replace(/^\+/, '') || '0';
}
const num2 = (c) => { const [n, d = '1'] = String(c).split('/'); return fr(Number(n), Number(d)); };
