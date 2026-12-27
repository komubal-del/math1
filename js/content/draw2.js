// 2단원 그림: 셈돌, 화살표로 걷는 수직선, 온도계, 수 상자
import * as D from './draw.js';
const n1 = (x) => Math.round(x * 10) / 10;
// 셈돌 하나: s는 1(+1) 또는 -1
export const stone = (x, y, s, o = {}, r = 14) => { const c = o.cls || (s > 0 ? 'a' : 'c'); return D.group(o, D.circle(x, y, r, { cls: `${c} f` }), D.text(x, y + r * 0.42, s > 0 ? '+' : '−', { size: r * 1.35, cls: c })); };
// k개를 한 줄로. o는 물건 또는 (번호) => 물건
export const stones = (x, y, s, k, o = {}, gap = 34) => Array.from({ length: k }, (_, i) => stone(x + i * gap, y, s, typeof o === 'function' ? o(i) : o));
export const pair = (x, y1, y2, o = {}) => D.ellipse(x, (y1 + y2) / 2, 18, (y2 - y1) / 2 + 19, { cls: 'b dash', ...o });
// 위에는 +1, 아래에는 -1 셈돌
export const stoneRows = (p, m, alt) => { const w = Math.max(p, m) * 34 + 16; return D.svg(w, 88, [stones(25, 24, 1, p), stones(25, 64, -1, m)], alt); };
// 수직선 위를 화살표로 차례로 걷는다. moves: [[시작, 끝, 이름, o]]
export function walk({ min, max, w = 360, moves = [], points = [], alt = '', every = 1 }) {
  const X = (v) => 22 + ((v - min) / (max - min)) * (w - 44); const y = 32 * moves.length + 26; const it = [D.line2([3, y], [w - 3, y])];
  for (let v = min; v <= max; v++) { it.push(D.seg([X(v), y - 5], [X(v), y + 5], { cls: 'thin' })); if (v % every === 0) it.push(D.text(X(v), y + 22, v, { size: 13 })); }
  moves.forEach(([a, b, name, o = {}], i) => { const yy = y - 20 - 32 * i; const cls = b >= a ? 'a' : 'c';
    if (i) it.push(D.seg([X(a), yy + 32], [X(a), yy], { ...o, cls: 'soft thin dash' }));
    it.push(D.group(o, D.arrow([X(a), yy], [X(b), yy], { cls }), D.text((X(a) + X(b)) / 2, yy - 7, name, { size: 15, cls }))); });
  for (const [v, name, o = {}] of points) it.push(D.dot(X(v), y, name, { cls: 'b', dy: -10, ...o }));
  return D.svg(w, y + 32, it, alt);
}
// 온도계: 눈금 -10칸~10칸, 한 칸은 u℃. v는 가리키는 온도 또는 [[온도, 옵션], …]
export function thermo(v, u = 1, alt = '') {
  const Y = (k) => 118 - k * 9.6; const it = [D.path(`M62 16a11 11 0 0 1 22 0V222a19 19 0 1 1 -22 0Z`)];
  it.push(D.circle(73, 238, 13, { cls: 'c solid' }), (Array.isArray(v) ? v : [[v, {}]]).map(([t, o]) => D.group(o, D.poly([[67, 236], [67, Y(t / u)], [79, Y(t / u)], [79, 236]], { cls: 'c solid thin' }))));
  for (let k = -10; k <= 10; k++) { const big = k % 5 === 0; it.push(D.seg([90, Y(k)], [big ? 104 : 98, Y(k)], { cls: 'thin' })); if (big) it.push(D.text(110, Y(k) + 6, k * u, { size: 18, anchor: 'start' })); }
  it.push(D.text(30, 24, '℃', { size: 18 })); return D.svg(160, 264, it, alt);
}
const cell = (x, y, w, h, t, cls = '', size = 18) => [D.poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], { cls }), t === '' ? '' : D.text(x + w / 2, y + h / 2 + 6, t, { size, cls: cls.includes('b') ? 'b' : '' })];
export const square = (rows, alt) => D.svg(172, 172, rows.map((r, i) => r.map((t, j) => cell(8 + j * 52, 8 + i * 52, 52, 52, t, t === 'x' ? 'b f' : 'thin'))), alt);
// 아래에서 위로 쌓는 수 상자: rows[0]이 맨 위
export const tower = (rows, alt) => D.svg(232, 142, rows.map((r, i) => r.map((t, j) => cell(8 + (2 - i) * 36 + j * 72, 8 + i * 42, 72, 42, t, t === 'x' ? 'b f' : 'thin'))), alt);
// 계산 상자: 왼쪽에서 오른쪽으로
export const machine = (list, alt) => D.svg(360, 60, list.map((t, i) => [cell(2 + i * 75, 10, 56, 40, t, i === 0 || i === list.length - 1 ? 'b f' : 'thin', 16), i ? D.arrow([2 + i * 75 - 17, 30], [2 + i * 75 - 3, 30]) : '']), alt);
// 삼각형 모양 여섯 동그라미: [꼭대기, 왼쪽 가운데, 오른쪽 가운데, 왼쪽 아래, 아래 가운데, 오른쪽 아래]
export function tri(v, alt) {
  const p = [[110, 28], [66, 90], [154, 90], [22, 152], [110, 152], [198, 152]];
  return D.svg(220, 180, [D.poly([p[0], p[3], p[5]], { cls: 'thin' }), ...p.map(([x, y], i) => [`<circle cx="${n1(x)}" cy="${y}" r="20" class="ln ${v[i] === 'x' ? 'b' : ''}" style="fill:#fff"/>`, v[i] === '' ? '' : D.text(x, y + 6, v[i], { size: 17, cls: v[i] === 'x' ? 'b' : '' })])], alt);
}
// 물통: 지금 물 높이가 0. levels: [[높이(cm), 이름, o]] (1 cm = 11칸)
export function tank(levels, alt = '') {
  const Y = (v) => 100 - v * 11; const it = levels.map(([v, name, o = {}]) => [D.group(o, D.poly([[44, Y(v)], [184, Y(v)], [184, 186], [44, 186]], { cls: 'd f' }), D.text(114, Y(v) + 24, name, { size: 18, cls: 'd' }))]);
  it.push(D.curve([[40, 14], [40, 188], [188, 188], [188, 14]]));
  for (const v of [6, 4, 2, 0, -2, -4, -6]) it.push(D.seg([188, Y(v)], [198, Y(v)], { cls: 'thin' }), D.text(204, Y(v) + 6, v > 0 ? `+${v}` : v, { size: 17, anchor: 'start' }));
  return D.svg(250, 200, it, alt);
}
// 반 컵씩 나눈 컵 k개. o는 (번호) => 반 컵 금의 옵션
export const cups = (k, alt, o = () => ({})) => D.svg(k * 100 + 10, 130, Array.from({ length: k }, (_, i) => { const x = 14 + i * 100; const h = o(i); return [D.poly([[x, 14], [x + 78, 14], [x + 68, 100], [x + 10, 100]]), D.group(h, D.seg([x + 5, 57], [x + 73, 57], { cls: 'b dash' }), D.text(x + 39, 41, '1/2', { cls: 'b', size: 20 }), D.text(x + 39, 84, '1/2', { cls: 'b', size: 20 })), D.text(x + 39, 122, `${i + 1}컵`, { size: 16 })]; }), alt);
