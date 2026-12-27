// 5단원(기본 도형) 그림: 한 점에서 나온 반직선, 평행선, 입체도형, 삼각형
import * as D from './draw.js';
export const cos = (d) => Math.cos((d * Math.PI) / 180);
export const sin = (d) => Math.sin((d * Math.PI) / 180);
const sum = (a) => a.reduce((x, y) => x + y, 0);
export const cen = (p) => [sum(p.map((q) => q[0])) / p.length, sum(p.map((q) => q[1])) / p.length];
const tw = (t, z = 15) => sum([...String(t)].map((c) => (/[가-힣㉠-㉭]/.test(c) ? 0.95 : /[()°.,]/.test(c) ? 0.38 : /[A-Z∠]/.test(c) ? 0.68 : /[ m+-]/.test(c) ? 0.6 : 0.58))) * z / 2; // 글자 너비의 절반
// c에서 멀어지는 쪽에 점 이름 쓰기
export const out = (p, c, t, d = 14, o) => { const l = Math.hypot(p[0] - c[0], p[1] - c[1]) || 1; return D.text(p[0] + ((p[0] - c[0]) / l) * d, p[1] + ((p[1] - c[1]) / l) * d + 5, t, o); };
// 각 표시. 글자가 두 변에 닿지 않는 가장 가까운 자리를 찾는다
export function an(V, P, Q, t = '', o = {}) {
  const u = (p) => { const l = Math.hypot(p[0] - V[0], p[1] - V[1]); return [(p[0] - V[0]) / l, (p[1] - V[1]) / l]; };
  const [a, b] = [u(P), u(Q)]; let m = [a[0] + b[0], a[1] + b[1]]; const l = Math.hypot(...m) || 1; m = [m[0] / l, m[1] / l];
  const r = o.r || 18; const z = o.size || 15; const hw = tw(t, z) + 1; const hh = z * 0.42;
  const far = (d, e) => { const n = [-e[1], e[0]]; const s = Math.sign(n[0] * m[0] + n[1] * m[1]); return Math.min(...[[-hw, -hh], [hw, -hh], [-hw, hh], [hw, hh]].map(([x, y]) => s * (n[0] * (m[0] * d + x) + n[1] * (m[1] * d + y)))); };
  let lr = r + 9; while (lr < 105 && (far(lr, a) < 3.5 || far(lr, b) < 3.5 || Math.abs(m[0]) * hw + Math.abs(m[1]) * hh + r + 2 > lr)) lr++;
  return D.ang(V, P, Q, t, { ...o, r, lr: o.lr || lr, size: z });
}
// 변의 바깥쪽(c의 반대쪽)에 길이 쓰기
export const side = (P, Q, c, t, o = {}) => { const m = [(P[0] + Q[0]) / 2, (P[1] + Q[1]) / 2]; const l = Math.hypot(Q[0] - P[0], Q[1] - P[1]); let n = [(Q[1] - P[1]) / l, -(Q[0] - P[0]) / l]; if (n[0] * (m[0] - c[0]) + n[1] * (m[1] - c[1]) < 0) n = [-n[0], -n[1]]; const d = 5 + Math.abs(n[0]) * tw(t, o.size || 15) + Math.abs(n[1]) * 7; return D.text(m[0] + n[0] * d, m[1] + n[1] * d + 5, t, { size: 15, ...o }); };
// 수학 좌표(위가 +)의 점들을 그림 크기에 맞춘다
export function fit(P, { w = 290, h = 180, pad = 32, x = 0, y = 0 } = {}) {
  const v = Object.values(P); const X = v.map((p) => p[0]); const Y = v.map((p) => p[1]); const [x0, x1, y0, y1] = [Math.min(...X), Math.max(...X), Math.min(...Y), Math.max(...Y)];
  const k = Math.min(w / (x1 - x0 || 1), h / (y1 - y0 || 1));
  return { k, w: (x1 - x0) * k + 2 * pad, h: (y1 - y0) * k + 2 * pad, q: Object.fromEntries(Object.entries(P).map(([n, p]) => [n, [x + pad + (p[0] - x0) * k, y + pad + (y1 - p[1]) * k]])) };
}
// 한 점 O에서 나온 반직선들. dirs: 방향(도), lab: 이웃한 두 반직선 사이의 각 이름, names: 끝점 이름
export function fan({ dirs, lab = [], names = [], half = false, R, right = [], center = 'O', cls = [], alt = '', ends = true }) {
  const w = half ? 300 : 270; const h = half ? 172 : 240; const O = half ? [150, 142] : [135, 120]; const r0 = R || (half ? 112 : 96); const it = []; const p = (d, r = r0) => D.polar(...O, r, d);
  dirs.forEach((d, i) => { it.push(D.seg(O, p(d), { cls: cls[i] || '' })); if (names[i]) it.push(D.text(p(d, r0 + 13)[0], p(d, r0 + 13)[1] + 5, names[i])); });
  lab.forEach((t, i) => { const [a, b] = [p(dirs[i]), p(dirs[(i + 1) % dirs.length])]; if (right.includes(i)) it.push(D.right(O, a, b)); else if (t) it.push(an(O, a, b, t, { r: i % 2 ? 23 : 17, cls: /x/.test(t) ? 'c' : '' })); });
  if (center) { it.push(D.dot(...O, '', {})); if (half) it.push(D.text(O[0], O[1] + 20, center)); }
  return D.svg(w, h, it, alt);
}
// 여러 직선을 한 직선 n이 자른 그림. lines: [{ y, tilt, name, lab: {0: 오른쪽 위, 1: 왼쪽 위, 2: 왼쪽 아래, 3: 오른쪽 아래} }]
export function cut({ lines, theta, w = 300, h, name = 'n', alt = '', marks = true, extra }) {
  const H = h || Math.max(...lines.map((l) => l.y)) + 50; const mid = (lines[0].y + lines.at(-1).y) / 2; const px = (y) => w / 2 - 8 + (mid - y) / Math.tan((theta * Math.PI) / 180);
  const up = [px(16), 16]; const it = [D.seg(up, [px(H - 8), H - 8])]; if (name) it.push(D.text(up[0] + (theta > 90 ? -13 : 13), 20, name));
  for (const l of lines) { const V = [px(l.y), l.y]; const T = Math.tan(((l.tilt || 0) * Math.PI) / 180); const Y = (x) => l.y - (x - V[0]) * T; const [a, b] = [[14, Y(14)], [w - 34, Y(w - 34)]]; it.push(D.seg(a, b), D.text(w - 20, b[1] + 5, l.name));
    const ps = [l.tilt || 0, theta, 180 + (l.tilt || 0), 180 + theta].map((d) => D.polar(...V, 50, d));
    for (const [i, t] of Object.entries(l.lab || {})) it.push(an(V, ps[i], ps[(+i + 1) % 4], t, { r: 16, cls: /x/.test(t) ? 'c' : '', size: String(t).length > 5 ? 14 : 15 })); }
  if (extra) it.push(extra(px));
  return D.svg(w, H, it, alt);
}
// 입체도형. V: { A: [오른쪽, 위, 앞] }, F: 면마다 꼭짓점 이름. 보이지 않는 모서리는 점선
export function solid(V, F, { w = 230, h = 170, names = true, bold = {}, fill = {}, lines = [], alt = '', o = {}, face = {} } = {}) {
  const pr = ([x, y, z]) => [x - 0.42 * z, y - 0.27 * z]; const eye = [0.42, 0.27, 1]; const { q, w: W, h: H } = fit(Object.fromEntries(Object.entries(V).map(([k, p]) => [k, pr(p)])), { w, h, pad: 26 });
  const keys = Object.keys(V); const c3 = [0, 1, 2].map((i) => sum(keys.map((k) => V[k][i])) / keys.length); const sub = (a, b) => a.map((x, i) => x - b[i]); const dot = (a, b) => sum(a.map((x, i) => x * b[i]));
  const seen = (f) => { const [a, b, c] = [...f].map((k) => V[k]); const [u, v] = [sub(b, a), sub(c, a)]; const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; return dot(n, eye) * Math.sign(dot(n, sub(a, c3))) > 1e-9; };
  const E = {}; for (const f of F) { const s = seen(f); [...f].forEach((k, i) => { const e = [k, f[(i + 1) % f.length]].sort().join(''); E[e] = E[e] || s; }); }
  const P = (s) => [...s].map((k) => q[k]); const key = (s) => [...s].sort().join(''); const B = Object.fromEntries(Object.entries(bold).map(([k, v]) => [key(k), v])); const it = [];
  for (const [f, k] of Object.entries(fill)) it.push(D.poly(P(f), typeof k === 'object' ? k : { cls: `${k} f` }));
  for (const [e, s] of Object.entries(E)) { it.push(D.seg(...P(e), { cls: s ? '' : 'dash thin soft' })); if (B[e]) it.push(D.seg(...P(e), typeof B[e] === 'object' ? B[e] : { cls: `${B[e]} bold ${s ? '' : 'dash'}` })); }
  for (const [e, k, dash] of lines) it.push(D.seg(...P(e), typeof k === 'object' ? k : { cls: `${k} ${dash ? 'dash' : ''}` }));
  // 이름은 모서리 사이의 가장 넓은 틈에 쓴다
  if (names) for (const k of keys) { const near = [...Object.keys(E), ...lines.map((l) => l[0])].filter((e) => e.includes(k)).map((e) => [...e].find((x) => x !== k)); const as = near.map((x) => (Math.atan2(q[k][1] - q[x][1], q[x][0] - q[k][0]) * 180) / Math.PI).sort((x, y) => x - y); let best = [0, 0]; as.forEach((x, i) => { const g = (i + 1 < as.length ? as[i + 1] : as[0] + 360) - x; if (g > best[0]) best = [g, x + g / 2]; }); const t = D.polar(...q[k], 13.5, best[1]); it.push(D.text(t[0], t[1] + 5, k)); }
  for (const [f, t] of Object.entries(face)) { const m = cen(P(f)); it.push(D.text(m[0], m[1] + 5, t)); }
  return D.svg(W, H, it, alt);
}
// 각기둥. base: 위에서 본 [오른쪽, 앞] 좌표들, 이름은 윗면 먼저
export function prism(base, ht, names) {
  const n = base.length; const T = names.slice(0, n); const B = names.slice(n); const V = {}; base.forEach(([x, z], i) => { V[T[i]] = [x, ht, z]; V[B[i]] = [x, 0, z]; });
  return [V, [T, B, ...base.map((_, i) => T[i] + T[(i + 1) % n] + B[(i + 1) % n] + B[i])]];
}
export const ring = (n, r = 1, t0 = 90) => Array.from({ length: n }, (_, i) => [r * cos(t0 + (360 * i) / n), -r * sin(t0 + (360 * i) / n)]);
export function pyramid(n, ht = 1.7) { const b = ring(n, 1.1, n === 4 ? 30 : 100); const N = 'BCDEFG'.slice(0, n); const V = { A: [0, ht, 0] }; b.forEach(([x, z], i) => { V[N[i]] = [x, 0, z]; }); return [V, [N, ...b.map((_, i) => `A${N[i]}${N[(i + 1) % n]}`)]]; }
const BOX = [[0, 0], [0, 1.5], [2.2, 1.5], [2.2, 0]];
export const TRI = [[0.95, 0], [0, 1.5], [2.3, 1.2]];
export const box = (o = {}, ht = 1.35, base = BOX) => solid(...prism(base, ht, 'ABCDEFGH'), o);
export const prism3 = (o = {}, ht = 1.7) => solid(...prism(TRI, ht, 'ABCDEF'), o);
// 정육면체 전개도. cells: [[가로 칸, 세로 칸, 이름]]
export const net = (cells, alt = '', s = 44) => { const [mx, my] = [0, 1].map((i) => Math.max(...cells.map((c) => c[i]))); return D.svg((mx + 1) * s + 20, (my + 1) * s + 20, cells.map(([x, y, t]) => [D.poly([[10 + x * s, 10 + y * s], [10 + (x + 1) * s, 10 + y * s], [10 + (x + 1) * s, 10 + (y + 1) * s], [10 + x * s, 10 + (y + 1) * s]]), D.text(10 + (x + 0.5) * s, 16 + (y + 0.5) * s, t)]), alt); };
// 삼각형 좌표: 세 변 a = BC, b = CA, c = AB / 각 B, C와 변 BC
export const triS = (a, b, c) => { const x = (a * a + c * c - b * b) / (2 * a); return { A: [x, Math.sqrt(Math.max(0, c * c - x * x))], B: [0, 0], C: [a, 0] }; };
export const triA = (B, C, a = 1) => { const c = (a * sin(C)) / sin(B + C); return { A: [c * cos(B), c * sin(B)], B: [0, 0], C: [a, 0] }; };
export const turn = (P, deg, flip = false) => Object.fromEntries(Object.entries(P).map(([k, [x, y]]) => { const X = flip ? -x : x; return [k, [X * cos(deg) - y * sin(deg), X * sin(deg) + y * cos(deg)]]; }));
export const rename = (P, names) => Object.fromEntries(Object.values(P).map((v, i) => [names[i], v]));
// 삼각형 하나의 그림 조각. q: 화면 좌표, sides: { AB: '5 cm' }, angs: { A: '50°' }, ticks: { AB: 1 }
export function tri(q, { sides = {}, angs = {}, ticks = {}, o = {}, names = true } = {}) {
  const ks = Object.keys(q); const pts = ks.map((k) => q[k]); const c = cen(pts); const it = [D.poly(pts, o)];
  if (names) ks.forEach((k) => it.push(out(q[k], c, k, 14)));
  for (const [s, t] of Object.entries(sides)) it.push(side(q[s[0]], q[s[1]], c, t));
  for (const [v, t] of Object.entries(angs)) { const [a, b] = ks.filter((k) => k !== v); it.push(t === '90°' ? D.right(q[v], q[a], q[b]) : an(q[v], q[a], q[b], t, { size: 14 })); }
  for (const [s, k] of Object.entries(ticks)) it.push(D.ticks(q[s[0]], q[s[1]], k));
  return it;
}
// 삼각형 두 개를 나란히
export function pair(P1, o1, P2, o2, alt = '', { w = 108, h = 112, gap = 4, pad = 35 } = {}) {
  const span = (P) => { const v = Object.values(P); const f = (i) => Math.max(...v.map((p) => p[i])) - Math.min(...v.map((p) => p[i])); return [f(0), f(1)]; }; const [a, b] = [span(P1), span(P2)]; const k = Math.min(w / a[0], h / a[1], w / b[0], h / b[1]);
  const f1 = fit(P1, { w: a[0] * k, h: a[1] * k, pad }); const f2 = fit(P2, { w: b[0] * k, h: b[1] * k, pad, x: f1.w + gap }); const H = Math.max(f1.h, f2.h);
  return D.svg(f1.w + gap + f2.w, H, [tri(f1.q, o1), tri(f2.q, o2)], alt);
}
// 크기가 같은 각의 작도 그림. 이름: [O, A, B, P, C, D]
export const copyFig = (N, t = 52) => { const one = (x, n, extra) => { const O = [x, 130]; const p = (r, d) => D.polar(...O, r, d); const [a, b] = [p(66, 0), p(66, t)]; return [D.seg(O, p(108, 0)), D.seg(O, p(108, t)), D.arc(...O, 66, -8, t + 9, { cls: 'b thin' }), D.dot(...O, n[0], { dy: 21 }), D.dot(...a, n[1], { cls: 'a', dx: 11, dy: 19 }), D.dot(...b, n[2], { cls: 'a', dx: -5, dy: -12 }), extra && D.arc(...a, 66 * 2 * sin(t / 2), 180 - 90 + t / 2 - 14, 90 + t / 2 + 14, { cls: 'c thin' })]; }; return D.svg(330, 162, [one(30, N.slice(0, 3)), one(200, N.slice(3), true)], '크기가 같은 각의 작도'); };
