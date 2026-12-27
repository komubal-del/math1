// 3단원 그림: 양팔저울, 띠그림, 성냥개비 규칙, 수 기계, 직사각형, 길
import * as D from './draw.js';

// 저울에 올리는 것: 'x' 주머니, 숫자 추, 그 밖의 글자(과일 이름 등). k는 크기 배율
const wide = (t) => (t === 'x' ? 32 : Math.max(24, 12 + String(t).length * (/[가-힣]/.test(t) ? 13 : 9)));
const thing = (t, x, y, k, o = {}) => {
  const w = wide(t) * k; const m = x + w / 2; const Y = (v) => y - v * k; const X = (v) => m + v * k;
  return t === 'x'
    ? D.group(o, D.path(`M${X(-7)} ${Y(27)}C${X(-18)} ${Y(20)} ${X(-19)} ${y} ${X(-11)} ${y}L${X(11)} ${y}C${X(19)} ${y} ${X(18)} ${Y(20)} ${X(7)} ${Y(27)}Z`, { cls: 'b f' }), D.path(`M${X(-9)} ${Y(33)}Q${m} ${Y(24)} ${X(9)} ${Y(33)}`, { cls: 'b' }), D.text(m, Y(7), 'x', { size: 17 * k }))
    : D.group(o, D.poly([[x + 2, Y(25)], [x + w - 2, Y(25)], [x + w, y], [x, y]], { cls: `${/[가-힣]/.test(t) ? o.fruit?.[t.split(' ')[0]] || 'c' : 'd'} f` }), D.text(m, Y(7.5), t, { size: 14 * k }));
};
// 양팔저울. left, right: ['x', 1, 1, [3, { at: 2 }]]  tilt: 1 왼쪽이 내려감, -1 오른쪽이 내려감
export const balance = ({ left, right, tilt = 0, alt = '', fruit }) => {
  const rows = [left, right].map((l) => l.map((i) => (Array.isArray(i) ? i : [i, {}]))); const span = (l) => l.reduce((s, [n]) => s + wide(n) + 3, -3); const k = Math.min(1.35, 142 / Math.max(...rows.map(span)));
  const it = [D.seg([180, 20], [180, 134], { cls: 'soft' }), D.poly([[145, 142], [215, 142], [200, 132], [160, 132]], { cls: 'soft f' }), D.seg([88, 20 + tilt * 9], [272, 20 - tilt * 9], { cls: 'bold a' }), D.dot(180, 20, '', { cls: 'a' })];
  [[88, tilt], [272, -tilt]].forEach(([cx, t], i) => {
    const y = 106 + t * 9; const top = 20 + t * 9; let x = cx - (span(rows[i]) * k) / 2;
    it.push(D.curve([[cx - 77, y], [cx - 77, y - 50], [cx, top], [cx + 77, y - 50], [cx + 77, y]], { cls: 'thin soft' }), D.path(`M${cx - 82} ${y}L${cx + 82} ${y}L${cx + 64} ${y + 10}L${cx - 64} ${y + 10}Z`, { cls: 'a f' }));
    for (const [n, o] of rows[i]) { it.push(thing(n, x, y - 2, k, { ...o, fruit })); x += (wide(n) + 3) * k; }
  });
  return D.svg(360, 148, it, alt);
};
// 띠그림. rows: [이름, [[글자, 길이, 옵션]…], 끝에 쓸 글자]
export const bars = (rows, { u = 1, left = 58, alt = '', w = 360, fs = 15 } = {}) => D.svg(w, rows.length * 46 + 6, rows.map(([name, parts, end], i) => {
  const y = 8 + i * 46; let x = left; const it = [name ? D.text(left - 8, y + 23, name, { size: 14, anchor: 'end' }) : ''];
  for (const [t, len, o = {}] of parts) { const b = x + len * u; it.push(D.group({ at: o.at, off: o.off, cls: o.cls || 'b' }, D.poly([[x, y], [b, y], [b, y + 34], [x, y + 34]], { cls: `${o.cls || 'b'} f` }), D.text((x + b) / 2, y + 17 + fs * 0.36, t, { size: fs }))); x = b; }
  if (end) it.push(D.text(x + 8, y + 23, end, { size: 14, anchor: 'start' }));
  return it;
}), alt);
// 성냥개비를 이어 만든 정사각형(4) 또는 정삼각형(3) k개. o는 i번째 도형의 옵션
export const sticks = (side, k, { alt = '', o = () => ({}) } = {}) => {
  const s = side === 4 ? 46 : 54; const h = side === 4 ? 46 : 47; const it = []; const ln = (a, b) => D.seg(a, b, { cls: 'bold b' });
  const P = (i) => (side === 4 ? [14 + Math.floor(i / 2) * s, i % 2 ? 14 + h : 14] : [14 + (i * s) / 2, i % 2 ? 14 : 14 + h]);
  for (let i = 0; i < k; i++) {
    const g = side === 4 ? [...(i ? [] : [ln(P(0), P(1))]), ln(P(2 * i), P(2 * i + 2)), ln(P(2 * i + 1), P(2 * i + 3)), ln(P(2 * i + 2), P(2 * i + 3))] : [...(i ? [] : [ln(P(0), P(1))]), ln(P(i), P(i + 2)), ln(P(i + 1), P(i + 2))];
    it.push(D.group(o(i), ...g));
  }
  return D.svg(side === 4 ? 28 + k * s : 28 + ((k + 1) * s) / 2, h + 28, it, alt);
};
// 바둑돌 규칙: n번째에 d×n+c개. 세로 d칸씩 n줄, 그 옆에 색이 다른 c개
export const stones = (d, c, k, alt = '') => {
  const it = []; let x = 16; for (let n = 1; n <= k; n++) { const x0 = x; for (let i = 0; i < n; i++) { for (let j = 0; j < d; j++) it.push(D.circle(x, 16 + j * 19, 7, { cls: 'a f' })); x += 19; } for (let j = 0; j < c; j++) it.push(D.circle(x, 16 + j * 19, 7, { cls: 'c solid' })); it.push(D.text((x0 + x) / 2, 16 + Math.max(d, c) * 19 + 12, `${n}번째`, { size: 13 })); x += 40; }
  return D.svg(x - 14, 16 + Math.max(d, c) * 19 + 20, it, alt);
};
// 수 기계. steps: ['×3', '-4']
export const machine = (inp, steps, out, { alt = '', o = [] } = {}) => {
  const it = []; const y = 34; let x = 22; it.push(D.text(x, y + 6, inp, { size: 20, ...(o[0] || {}) })); x += 18;
  steps.forEach((s, i) => { it.push(D.group(o[i + 1] || {}, D.arrow([x, y], [x + 26, y], { cls: 'soft' }), D.poly([[x + 32, y - 22], [x + 98, y - 22], [x + 98, y + 22], [x + 32, y + 22]], { cls: 'a f' }), D.text(x + 65, y + 6, s, { size: 18 }))); x += 104; });
  it.push(D.group(o[steps.length + 1] || {}, D.arrow([x, y], [x + 26, y], { cls: 'soft' }), D.text(x + 48, y + 6, out, { size: 20 })));
  return D.svg(x + 74, 68, it, alt);
};
// 직사각형. w, h는 그리는 크기, 글자는 가로와 세로 이름
export const rect = (w, h, a, b, alt = '', side = 92) => D.svg(w + side, h + 44, [D.poly([[16, 12], [16 + w, 12], [16 + w, 12 + h], [16, 12 + h]], { cls: 'a f' }), D.text(16 + w / 2, h + 33, a), D.text(26 + w, 17 + h / 2, b, { anchor: 'start' })], alt);
// 두 곳을 잇는 길. top, bottom: { text, dir: 1 오른쪽 | -1 왼쪽, len: 화살표 길이(0~1) }, mid: 가운데 길 위에 쓰는 글
export const road = ([a, b], { top, bottom, mid, alt = '' }) => { const it = [D.line2([46, 60], [314, 60], { cls: 'soft' }), D.dot(46, 60, a, { cls: 'c', dy: 25, size: 15 }), D.dot(314, 60, b, { cls: 'c', dy: 25, size: 15 })];
  for (const [t, y, ty] of [[top, 28, 18], [bottom, 84, 104]]) if (t) { const len = 200 * (t.len ?? 1); const s = t.dir > 0 ? 80 : 280; const e = s + t.dir * len; it.push(D.arrow([s, y], [e, y], { cls: 'd', at: t.at }), D.text((s + e) / 2, ty, t.text, { size: 14, at: t.at })); }
  if (mid) it.push(D.text(180, 52, mid, { size: 15 }));
  return D.svg(360, 112, it, alt); };
// 식을 쌓은 벽: 이웃한 두 칸의 합이 바로 위 칸. rows는 위에서부터
export const wall = (rows, alt = '') => { const w = 104; const h = 38; const n = rows.at(-1).length; return D.svg(n * w + 12, rows.length * h + 12, rows.map((r, i) => r.map((t, j) => { const x = 6 + ((n - r.length) * w) / 2 + j * w; const y = 6 + i * h; return [D.poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], { cls: t === '?' ? 'c f' : t ? 'a f' : 'a' }), t ? D.text(x + w / 2, y + 25, t, { size: 16 }) : '']; })), alt); };
// 네모 칸 표
export const cells = (rows, { w = 58, h = 38, cls = () => '', alt = '' } = {}) => D.svg(rows[0].length * w + 8, rows.length * h + 8, rows.map((r, i) => r.map((t, j) => [D.poly([[4 + j * w, 4 + i * h], [4 + (j + 1) * w, 4 + i * h], [4 + (j + 1) * w, 4 + (i + 1) * h], [4 + j * w, 4 + (i + 1) * h]], { cls: cls(i, j, t) }), t === '' ? '' : D.text(4 + (j + 0.5) * w, 4 + (i + 0.5) * h + 5, t, { size: 15 })])), alt);
