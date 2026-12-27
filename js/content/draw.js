// 문제, 설명, 영상이 함께 쓰는 그림 도구(SVG). 모든 함수는 글자(HTML)를 돌려준다.
// 공통 옵션 o: { cls: 'a'|'b'|'c'|'d'|'soft' 색 + 'dash' 점선 + 'f' 옅게 칠하기, at, off, hl: 영상에서 나타날/사라질/강조할 대사 번호 }
import { esc, fmt } from '../ui.js';
const n1 = (x) => Math.round(x * 10) / 10;
const A = (o = {}, base = '') => {
  const c = `${base} ${o.cls || ''}`.trim();
  return o.at ? `class="v svgv ${c}" data-at="${o.at}"${o.off ? ` data-off="${o.off}"` : ''}${o.hl ? ` data-hl="${o.hl}"` : ''}` : `class="${c}"`;
};
const minus = (t) => esc(String(t)).replace(/-(?=[\da-zπ(])/g, '−');
export const svg = (w, h, items, alt = '') => `<svg class="dr" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${esc(alt)}">${items.flat(9).filter(Boolean).join('')}</svg>`;
// 설명 페이지의 그림 칸
export const vis = (inner, cap = '') => `<figure class="vis">${inner}${cap ? `<figcaption>${fmt(cap)}</figcaption>` : ''}</figure>`;
export const group = (o, ...items) => `<g ${A(o)}>${items.flat(9).join('')}</g>`;
// 분수는 '1/2'로 쓰면 위아래로 그린다. o.size 글자 크기, o.anchor start|middle|end
export const text = (x, y, t, o = {}) => {
  const f = String(t).match(/^(-?)(\d+)\/(\d+)$/); const z = o.size || 16;
  if (f) { const w = Math.max(f[2].length, f[3].length) * z * 0.6; return `<g ${A(o, 'tx')} style="font-size:${z * 0.86}px">${f[1] ? `<text x="${n1(x - w / 2 - z * 0.35)}" y="${n1(y)}">−</text>` : ''}<text x="${n1(x)}" y="${n1(y - z * 0.42)}">${f[2]}</text><line class="ln thin" x1="${n1(x - w / 2)}" x2="${n1(x + w / 2)}" y1="${n1(y - z * 0.26)}" y2="${n1(y - z * 0.26)}"/><text x="${n1(x)}" y="${n1(y + z * 0.58)}">${f[3]}</text></g>`; }
  return `<text ${A(o, 'tx')} x="${n1(x)}" y="${n1(y)}" style="font-size:${z}px${o.anchor ? `;text-anchor:${o.anchor}` : ''}">${minus(t)}</text>`;
};
export const seg = ([x1, y1], [x2, y2], o) => `<line ${A(o, 'ln')} x1="${n1(x1)}" y1="${n1(y1)}" x2="${n1(x2)}" y2="${n1(y2)}"/>`;
const head = ([x1, y1], [x2, y2]) => { const t = Math.atan2(y2 - y1, x2 - x1); const p = (d) => `${n1(x2 - 9 * Math.cos(t + d))},${n1(y2 - 9 * Math.sin(t + d))}`; return `<polygon class="hd" points="${n1(x2)},${n1(y2)} ${p(0.42)} ${p(-0.42)}"/>`; };
export const arrow = (p, q, o) => `<g ${A(o)}><line class="ln" x1="${n1(p[0])}" y1="${n1(p[1])}" x2="${n1(q[0])}" y2="${n1(q[1])}"/>${head(p, q)}</g>`; // p에서 q로
export const line2 = (p, q, o) => `<g ${A(o)}><line class="ln" x1="${n1(p[0])}" y1="${n1(p[1])}" x2="${n1(q[0])}" y2="${n1(q[1])}"/>${head(p, q)}${head(q, p)}</g>`; // 양쪽 화살표
export const poly = (pts, o) => `<polygon ${A(o, 'ln')} points="${pts.map((p) => p.map(n1).join(',')).join(' ')}"/>`;
export const path = (d, o) => `<path ${A(o, 'ln')} d="${d}"/>`;
export const curve = (pts, o) => path(`M${pts.map((p) => p.map(n1).join(' ')).join('L')}`, o);
export const circle = (cx, cy, r, o) => `<circle ${A(o, 'ln')} cx="${n1(cx)}" cy="${n1(cy)}" r="${r}"/>`;
export const ellipse = (cx, cy, rx, ry, o) => `<ellipse ${A(o, 'ln')} cx="${n1(cx)}" cy="${n1(cy)}" rx="${rx}" ry="${ry}"/>`;
// 점과 이름. o.dx, o.dy 이름 위치
export const dot = (x, y, label = '', o = {}) => `<g ${A(o)}><circle class="pt" cx="${n1(x)}" cy="${n1(y)}" r="4"/>${label ? text(x + (o.dx ?? 0), y + (o.dy ?? -10), label, { size: o.size }) : ''}</g>`;
// 각도는 오른쪽이 0°, 반시계 방향. polar(중심x, 중심y, 반지름, 각도) → [x, y]
export const polar = (cx, cy, r, deg) => [cx + r * Math.cos((deg * Math.PI) / 180), cy - r * Math.sin((deg * Math.PI) / 180)];
const arcD = (cx, cy, r, a, b) => { const p = polar(cx, cy, r, a); const q = polar(cx, cy, r, b); return `M${p.map(n1).join(' ')}A${r} ${r} 0 ${b - a > 180 ? 1 : 0} 0 ${q.map(n1).join(' ')}`; };
export const arc = (cx, cy, r, a, b, o) => path(arcD(cx, cy, r, a, b), o); // a에서 b까지 반시계 방향(b > a)
export const sector = (cx, cy, r, a, b, o) => path(`${arcD(cx, cy, r, a, b)}L${n1(cx)} ${n1(cy)}Z`, o);
// 꼭짓점 V에서 VA와 VB 사이의 각 표시(180° 미만). label은 각 안쪽에 쓴다. o.r 반지름, o.lr 글자까지 거리
export const ang = (V, P, Q, label = '', o = {}) => {
  const d = (p) => (Math.atan2(V[1] - p[1], p[0] - V[0]) * 180) / Math.PI; let a = d(P); let b = d(Q); if ((b - a + 360) % 360 > 180) [a, b] = [b, a]; b = a + ((b - a + 360) % 360);
  const r = o.r || 20; const m = polar(V[0], V[1], o.lr || r + 15, (a + b) / 2);
  return `<g ${A(o)}><path class="ln thin" d="${arcD(V[0], V[1], r, a, b)}"/>${label ? text(m[0], m[1] + 5, label, { size: o.size || 15 }) : ''}</g>`;
};
export const right = (V, P, Q, o = {}) => { const s = o.r || 12; const u = (p) => { const l = Math.hypot(p[0] - V[0], p[1] - V[1]); return [((p[0] - V[0]) / l) * s, ((p[1] - V[1]) / l) * s]; }; const [a, b] = [u(P), u(Q)]; return curve([[V[0] + a[0], V[1] + a[1]], [V[0] + a[0] + b[0], V[1] + a[1] + b[1]], [V[0] + b[0], V[1] + b[1]]], { ...o, cls: `thin ${o.cls || ''}` }); };
// 길이가 같다는 표시(k줄), 평행 표시
export const ticks = (P, Q, k = 1, o = {}) => { const m = [(P[0] + Q[0]) / 2, (P[1] + Q[1]) / 2]; const l = Math.hypot(Q[0] - P[0], Q[1] - P[1]); const u = [(Q[0] - P[0]) / l, (Q[1] - P[1]) / l]; return `<g ${A(o)}>${Array.from({ length: k }, (_, i) => { const s = (i - (k - 1) / 2) * 5; const c = [m[0] + u[0] * s, m[1] + u[1] * s]; return seg([c[0] - u[1] * 6, c[1] + u[0] * 6], [c[0] + u[1] * 6, c[1] - u[0] * 6]); }).join('')}</g>`; };
export const para = (P, Q, o = {}) => { const m = [(P[0] + Q[0]) / 2, (P[1] + Q[1]) / 2]; const t = Math.atan2(Q[1] - P[1], Q[0] - P[0]); const p = (d) => [m[0] - 9 * Math.cos(t + d), m[1] - 9 * Math.sin(t + d)]; return curve([p(0.6), m, p(-0.6)], o); };
// 변의 가운데 바깥쪽에 길이 쓰기. o.d 거리(음수면 반대쪽)
export const side = (P, Q, label, o = {}) => { const l = Math.hypot(Q[0] - P[0], Q[1] - P[1]); const d = o.d ?? 16; return text((P[0] + Q[0]) / 2 + ((Q[1] - P[1]) / l) * d, (P[1] + Q[1]) / 2 - ((Q[0] - P[0]) / l) * d + 5, label, { size: 15, ...o }); };

// 수직선. points: [[수, 이름, o]], jumps: [[시작, 끝, 이름, o]] (위로 뛰는 화살표), labels: 눈금 이름을 쓸 수(없으면 정수 모두)
export function numline({ min, max, w = 360, points = [], jumps = [], labels, step = 1, alt = '', o = {} }) {
  const X = (v) => 24 + ((v - min) / (max - min)) * (w - 48); const y = jumps.length ? 78 : 46; const it = [line2([4, y], [w - 4, y], o)];
  for (let i = 0; min + i * step <= max + 1e-9; i++) { const v = Math.round((min + i * step) * 1000) / 1000; it.push(seg([X(v), y - 5], [X(v), y + 5], { cls: 'thin' })); if (labels ? labels.includes(v) : Number.isInteger(v)) it.push(text(X(v), y + 24, v, { size: 14 })); }
  for (const [v, name, p = {}] of points) it.push(dot(X(v), y, name, { cls: 'a', dy: -12, ...p }));
  jumps.forEach(([a, b, name, p = {}]) => { const h = Math.min(44, 16 + Math.abs(X(b) - X(a)) * 0.22); const [p0, p1] = [X(a), X(b)]; const s = p1 > p0 ? 1 : -1;
    it.push(`<g ${A({ cls: 'c', ...p })}><path class="ln" d="M${n1(p0)} ${y - 6}Q${n1((p0 + p1) / 2)} ${n1(y - 6 - 2 * h)} ${n1(p1)} ${y - 8}"/>${head([p1 - s * 5, y - 22], [p1, y - 6])}${name ? text((p0 + p1) / 2, y - h - 14, name, { size: 15 }) : ''}</g>`); });
  return svg(w, y + 34, it, alt);
}
// 좌표평면. draw: (X, Y) => [그림들], X(3), Y(-2)는 화면 위치. points: [[x, y, 이름, o]]
export function plane({ x = [-5, 5], y = [-5, 5], size = 290, points = [], draw, grid = true, alt = '', every = 1 }) {
  const u = (size - 44) / Math.max(x[1] - x[0], y[1] - y[0]); const w = (x[1] - x[0]) * u + 44; const h = (y[1] - y[0]) * u + 44;
  const X = (v) => 22 + (v - x[0]) * u; const Y = (v) => 22 + (y[1] - v) * u; const it = [];
  for (let i = x[0]; i <= x[1]; i++) { if (grid) it.push(seg([X(i), Y(y[0])], [X(i), Y(y[1])], { cls: 'grid' })); if (i && i % every === 0) it.push(text(X(i), Y(0) + 14, i, { size: 11, cls: 'soft' })); }
  for (let i = y[0]; i <= y[1]; i++) { if (grid) it.push(seg([X(x[0]), Y(i)], [X(x[1]), Y(i)], { cls: 'grid' })); if (i && i % every === 0) it.push(text(X(0) - 5, Y(i) + 4, i, { size: 11, cls: 'soft', anchor: 'end' })); }
  it.push(arrow([X(x[0]) - 12, Y(0)], [X(x[1]) + 16, Y(0)]), arrow([X(0), Y(y[0]) + 12], [X(0), Y(y[1]) - 16]), text(X(x[1]) + 15, Y(0) - 8, 'x', { size: 15 }), text(X(0) + 11, Y(y[1]) - 8, 'y', { size: 15 }), text(X(0) - 8, Y(0) + 14, 'O', { size: 12 }));
  if (draw) it.push(draw(X, Y));
  for (const [a, b, name, p = {}] of points) it.push(dot(X(a), Y(b), name, { cls: 'c', dx: 9, dy: -8, ...p }));
  return svg(w, h, it, alt);
}
// 함수 그래프의 점들(좌표평면 draw 안에서): D.curve(D.trace(X, Y, (x) => 6 / x, 0.8, 5), { cls: 'a' })
export const trace = (X, Y, f, a, b, k = 40) => Array.from({ length: k + 1 }, (_, i) => a + ((b - a) * i) / k).map((v) => [X(v), Y(f(v))]);
// 0부터 시작하는 그래프(시간-거리 등). x, y: [최댓값, 눈금 간격, '시간(분)'], lines: [[[x, y], …], o]
export function graph({ x, y, w = 330, h = 230, lines = [], draw, alt = '' }) {
  const X = (v) => 46 + (v / x[0]) * (w - 80); const Y = (v) => h - 36 - (v / y[0]) * (h - 76); const it = [];
  for (let v = 0; v <= x[0] + 1e-9; v += x[1]) { it.push(seg([X(v), Y(0)], [X(v), Y(y[0])], { cls: 'grid' }), text(X(v), Y(0) + 17, Math.round(v * 100) / 100, { size: 12 })); }
  for (let v = y[1]; v <= y[0] + 1e-9; v += y[1]) { it.push(seg([X(0), Y(v)], [X(x[0]), Y(v)], { cls: 'grid' }), text(X(0) - 7, Y(v) + 4, Math.round(v * 100) / 100, { size: 12, anchor: 'end' })); }
  it.push(arrow([X(0), Y(0)], [w - 14, Y(0)]), arrow([X(0), Y(0)], [X(0), 22]), text(w - 6, h - 4, x[2], { size: 12, anchor: 'end' }), text(8, 14, y[2], { size: 12, anchor: 'start' }));
  for (const [p, o = {}] of lines) it.push(curve(p.map(([a, b]) => [X(a), Y(b)]), { cls: 'a', ...o }));
  if (draw) it.push(draw(X, Y));
  return svg(w, h, it, alt);
}
