// 8단원 그림: 줄기와 잎 그림, 도수분포표, 히스토그램, 도수분포다각형, 상대도수 그래프, 막대·원·꺾은선 그래프.
// 모든 함수는 class="dr" svg 글자를 돌려준다. 조각마다 { at, off, hl, cls }를 줄 수 있어 영상에서 하나씩 나타난다.
// fs는 글자 크기(문제 13, 영상 16쯤). 여러 그림을 한 장에 놓을 때는 P.함수()의 조각을 side/stack으로 모은다.
import * as D from './draw.js';
import { josa } from '../engine/josa.js';
const rd = (x) => Math.round(x * 100) / 100;
const pc = (x) => rd(x).toFixed(2); // 0.05 → 0.05, 0.1 → 0.10
const out = (p) => D.svg(Math.round(p.w), Math.round(p.h), p.it);
const len = (t) => [...String(t)].reduce((a, c) => a + (/[가-힣]/.test(c) ? 0.95 : c === ' ' ? 0.3 : 0.58), 0);
const wave = (x, y) => { const p = (d) => `M${x + d} ${y - 7}q-5 3.5 0 7t0 7`; return D.path(p(-3), { cls: 'thin soft' }) + D.path(p(3), { cls: 'thin soft' }); };

export const P = {
  // rows: [[줄기, [잎…]], …], left: [[잎…], …]를 주면 양쪽 그림. names: [왼쪽, 오른쪽]
  stem({ rows, key, left, names = ['잎', '잎'], fs = 16, o = () => ({}), headO = {} }) {
    const c = fs * 1.35; const rh = fs * 1.65; const L = left ? Math.max(3, ...left.map((x) => x.length)) * c + 14 : 0; const R = Math.max(3, ...rows.map((x) => x[1].length)) * c + 14;
    const sw = fs * 3; const y0 = fs * (key ? 3.2 : 1.6); const h = y0 + rows.length * rh + 12; const w = Math.max(L + sw + R + 8, key ? len(key) * fs * 0.85 + 16 : 0); const it = [];
    if (key) it.push(D.text(w - 6, fs, josa(key), { size: fs * 0.82, cls: 'soft', anchor: 'end', ...headO }));
    it.push(D.text(L + sw / 2 + 2, y0 - 8, '줄기', { size: fs * 0.88, cls: 'a', ...headO }), D.text(L + sw + 14, y0 - 8, names[1], { size: fs * 0.88, cls: 'd', anchor: 'start', ...headO }));
    if (left) it.push(D.text(L - 10, y0 - 8, names[0], { size: fs * 0.88, cls: 'c', anchor: 'end', ...headO }), D.seg([L, y0], [L, h - 6], { cls: 'thin', ...headO }));
    it.push(D.seg([4, y0], [w - 4, y0], { cls: 'thin', ...headO }), D.seg([L + sw, y0], [L + sw, h - 6], { cls: 'thin', ...headO }));
    rows.forEach(([s, lv], i) => { const y = y0 + (i + 0.75) * rh; it.push(D.text(L + sw / 2, y, s, { size: fs, cls: 'a', ...o(i, -1) }));
      lv.forEach((v, j) => it.push(D.text(L + sw + 18 + j * c, y, v, { size: fs, ...o(i, j) })));
      left?.[i].forEach((v, j) => it.push(D.text(L - 18 - j * c, y, v, { size: fs, ...o(i, j, true) }))); });
    return { w, h, it };
  },
  // 표. rows의 칸은 글자. last: 마지막 줄을 합계로 굵은 선 아래에
  tbl({ head, rows, last = false, fs = 14, o = () => ({}) }) {
    const all = [head, ...rows]; const ws = head.map((_, j) => Math.max(...all.map((r) => len(r[j]))) * fs + 22); const w = ws.reduce((a, b) => a + b, 4); const rh = fs * 1.85; const h = all.length * rh + 4; const it = [];
    all.forEach((r, i) => { let x = 2; r.forEach((t, j) => { it.push(D.text(x + ws[j] / 2, 2 + (i + 0.5) * rh + fs * 0.36, t, { size: fs, cls: i === 0 || j === 0 ? 'a' : /^[A-Z?]$/.test(t) ? 'c' : '', ...o(i, j) })); x += ws[j]; }); });
    for (let i = 0; i <= all.length; i++) it.push(D.seg([2, 2 + i * rh], [w - 2, 2 + i * rh], { cls: i === 1 || (last && i === all.length - 1) ? 'thin' : 'grid' }));
    let x = 2; for (const c of [0, ...ws]) { x += c; it.push(D.seg([x, 2], [x, h - 2], { cls: 'grid' })); }
    return { w, h, it };
  },
  // 계급 구간이 가로축인 그래프. bars: 도수(히스토그램), lines: [{ v: [값…], cls, name, o }] (도수분포다각형, 상대도수 그래프)
  // 직사각형을 두지 않은 계급은 null, 가려진 계급은 '?'
  chart({ edges, bars, lines = [], u = '', yname = '(명)', step, top, w = 340, h = 228, fs = 12.5, barO = () => ({}), dotO = () => ({}), axisO = {} }) {
    const k = edges.length - 1; const vals = [...(bars || []), ...lines.flatMap((l) => l.v)].filter((v) => typeof v === 'number'); const mx = Math.max(...vals); const dec = mx <= 1 && !Number.isInteger(mx);
    const fit = (s) => vals.every((v) => Math.abs(v / s - Math.round(v / s)) < 1e-6); const st = step || (dec ? [0.05, 0.04, 0.02].find(fit) || 0.01 : [1, 2, 5, 10, 20].find((s) => mx / s <= 13.01));
    const n = Math.round((top || Math.ceil(rd(mx / st)) * st) / st); const legend = lines.some((l) => l.name);
    const x0 = fs * (dec ? 3 : 2.3); const y0 = h - fs * 2.7; const y1 = fs * (legend ? 3.6 : 2.2); const sw = (w - x0 - fs * 1.6) / (k + 1.75); const X = (i) => x0 + (i + 1) * sw; const Y = (v) => y0 - (v / (n * st)) * (y0 - y1); const it = [];
    const every = n > 6 ? 2 : 1;
    for (let i = 0; i <= n; i++) { if (i) it.push(D.seg([x0, Y(i * st)], [X(k) + sw * 0.6, Y(i * st)], { cls: 'grid', ...axisO })); if (i && i % every === 0) it.push(D.text(x0 - 5, Y(i * st) + fs * 0.35, dec ? pc(i * st) : i * st, { size: fs, anchor: 'end', ...axisO })); }
    bars?.forEach((v, i) => { if (v === null) return;
      if (v === '?') it.push(D.poly([[X(i), y0], [X(i), y1 + 4], [X(i + 1), y1 + 4], [X(i + 1), y0]], { cls: 'c f dash thin', ...barO(i) }), D.text(X(i + 0.5), (y0 + y1) / 2 + 6, '?', { size: fs * 1.5, cls: 'c', ...barO(i) }));
      else it.push(D.poly([[X(i), y0], [X(i), Y(v)], [X(i + 1), Y(v)], [X(i + 1), y0]], { cls: 'a f', ...barO(i) })); });
    lines.forEach(({ v, cls = 'd', o = {}, dash }, s) => { const pts = [0, ...v, 0].map((t, i) => (t === '?' ? null : [X(i - 0.5), Y(t)]));
      let run = []; for (const p of [...pts, null]) { if (p) run.push(p); else { if (run.length > 1) it.push(D.curve(run, { cls: `${cls}${dash ? ' dash' : ''}`, ...o })); run = []; } }
      pts.forEach((p, i) => p && it.push(D.group({ cls, ...o, ...dotO(i - 1, s) }, `<circle class="pt" cx="${rd(p[0])}" cy="${rd(p[1])}" r="3.6"/>`)));
      v.forEach((t, i) => t === '?' && it.push(D.text(X(i + 0.5), (y0 + y1) / 2 + 6, '?', { size: fs * 1.5, cls: 'c', ...o }))); });
    it.push(D.seg([x0, y0], [X(k) + sw * 0.7, y0], axisO), D.seg([x0, y0], [x0, y1 - 8], axisO), D.text(x0 - 5, y0 + fs * 1.15, 0, { size: fs, anchor: 'end', ...axisO }));
    edges.forEach((e, i) => it.push(D.seg([X(i), y0], [X(i), y0 + 4], { cls: 'thin', ...axisO }), D.text(X(i), y0 + fs * 1.35, e, { size: fs, ...axisO })));
    if (edges[0] !== edges[1] - edges[0]) it.push(axisO.at ? '' : wave(x0 + sw * 0.25, y0));
    it.push(D.text(w - 2, h - 3, u, { size: fs, anchor: 'end', ...axisO }), D.text(2, fs, yname, { size: fs, anchor: 'start', ...axisO }));
    if (legend) { let x = x0 + fs; for (const { name, cls = 'd', dash, o = {} } of lines) { it.push(D.seg([x, fs * 2.05], [x + 24, fs * 2.05], { cls: `${cls}${dash ? ' dash' : ''}`, ...o }), D.text(x + 29, fs * 2.4, name, { size: fs, cls, anchor: 'start', ...o })); x += 44 + len(name) * fs + fs; } }
    return { w, h, it };
  },
  // 항목이 가로축인 그래프. kind 'bar' | 'line', base: 세로축이 시작하는 수(0이 아니면 아래가 잘린 그래프)
  cat({ cats, vals, kind = 'bar', base = 0, step, top, yname = '(명)', w = 320, h = 210, fs = 13, o = () => ({}) }) {
    const mx = Math.max(...vals) - base; const st = step || [1, 2, 5, 10, 20, 50].find((s) => mx / s <= 12.01); const n = top ? (top - base) / st : Math.ceil(mx / st); const x0 = fs * 2.6; const y0 = h - fs * 1.8; const y1 = fs * 1.9; const sw = (w - x0 - 8) / cats.length; const Y = (v) => y0 - ((v - base) / (n * st)) * (y0 - y1); const X = (i) => x0 + (i + 0.5) * sw; const it = [];
    for (let i = base ? 0 : 1; i <= n; i++) { const v = base + i * st; it.push(D.seg([x0, Y(v)], [w - 6, Y(v)], { cls: 'grid' })); if (n <= 6 || i % 2 === 0) it.push(D.text(x0 - 5, Y(v) + fs * 0.35, v, { size: fs, anchor: 'end' })); }
    if (kind === 'bar') vals.forEach((v, i) => it.push(D.poly([[X(i) - sw * 0.27, y0], [X(i) - sw * 0.27, Y(v)], [X(i) + sw * 0.27, Y(v)], [X(i) + sw * 0.27, y0]], { cls: 'a f', ...o(i) })));
    else { it.push(D.curve(vals.map((v, i) => [X(i), Y(v)]), { cls: 'd' })); vals.forEach((v, i) => it.push(D.dot(X(i), Y(v), '', { cls: 'd', ...o(i) }))); }
    it.push(D.seg([x0, y0], [w - 4, y0]), D.seg([x0, y0], [x0, y1 - 8]), D.text(2, fs, yname, { size: fs, anchor: 'start' }), base ? '' : D.text(x0 - 5, y0 + fs * 0.7, 0, { size: fs, anchor: 'end' }));
    cats.forEach((c, i) => it.push(D.text(X(i), y0 + fs * 1.4, c, { size: fs })));
    return { w, h, it };
  },
  // 원그래프. parts: [[이름, 퍼센트], …]
  pie({ parts, r = 92, fs = 13, name = '', o = () => ({}) }) {
    const y0 = name ? fs * 1.8 : 0; const c = r + 6; let a = 90; const cl = ['a', 'b', 'd', 'c', 'soft']; const it = name ? [D.text(c, fs, name, { size: fs })] : [];
    parts.forEach(([n, p], i) => { const b = a - p * 3.6; const m = D.polar(c, y0 + c, r * (p < 20 ? 0.7 : 0.62), (a + b) / 2); it.push(D.sector(c, y0 + c, r, b, a, { cls: `${cl[i % 5]} f`, ...o(i) }), D.text(m[0], m[1] - 1, n, { size: fs, ...o(i), cls: '' }), D.text(m[0], m[1] + fs, `${p}%`, { size: fs, ...o(i), cls: '' })); a = b; });
    return { w: 2 * c, h: y0 + 2 * c, it };
  },
  // 수직선 위에 자료를 점으로 쌓기. hi(i): 정렬한 자료의 i번째 조각 옵션
  dots({ min, max, vals, u = '', w = 340, fs = 13, o = () => ({}), marks = [] }) {
    const s = [...vals].sort((a, b) => a - b); const cnt = {}; const X = (v) => 18 + ((v - min) / (max - min)) * (w - 36); const m = Math.max(...s.map((v) => s.filter((x) => x === v).length)); const y = 20 + m * 15 + (marks.length ? 18 : 0); const it = [D.seg([6, y], [w - 6, y])]; const st = [1, 2, 5, 10, 20].find((k) => (max - min) / k <= 12);
    for (let v = Math.ceil(min / st) * st; v <= max; v += st) it.push(D.seg([X(v), y - 4], [X(v), y + 4], { cls: 'thin' }), D.text(X(v), y + fs * 1.5, v, { size: fs }));
    s.forEach((v, i) => { cnt[v] = (cnt[v] || 0) + 1; const p = o(i); it.push(D.group({ cls: 'a', ...p }, `<circle class="pt" cx="${rd(X(v))}" cy="${y + 4 - cnt[v] * 14}" r="5.5"/>`)); });
    for (const [v, t, p = {}] of marks) it.push(D.group({ cls: 'c', ...p }, D.arrow([X(v), 16], [X(v), y - 12 - 14 * (cnt[v] || 0)]), D.text(X(v), 12, t, { size: fs })));
    if (u) it.push(D.text(w - 4, y + fs * 2.9, u, { size: fs, anchor: 'end' }));
    return { w, h: y + fs * (u ? 3.3 : 2), it };
  },
  // 수가 적힌 카드
  cards({ vals, per = 5, fs = 20, o = () => ({}) }) {
    const cw = fs * 2.1; const ch = fs * 1.75; const n = Math.min(per, vals.length); const it = [];
    vals.forEach((v, i) => { const x = 3 + (i % per) * (cw + 8); const y = 3 + Math.floor(i / per) * (ch + 8); it.push(D.poly([[x, y], [x + cw, y], [x + cw, y + ch], [x, y + ch]], { cls: 'a f thin', ...o(i) }), D.text(x + cw / 2, y + ch / 2 + fs * 0.36, v, { size: fs, ...o(i) })); });
    return { w: 6 + n * cw + (n - 1) * 8, h: 6 + Math.ceil(vals.length / per) * (ch + 8) - 8, it };
  },
};
const put = (p, x, y) => `<g transform="translate(${rd(x)} ${rd(y)})">${p.it.flat(9).filter(Boolean).join('')}</g>`;
export const side = (gap, ...p) => { const h = Math.max(...p.map((x) => x.h)); let x = 0; const it = p.map((q) => { const s = put(q, x, (h - q.h) / 2); x += q.w + gap; return s; }); return D.svg(Math.round(x - gap), Math.round(h), it); };
export const stack = (gap, ...p) => { const w = Math.max(...p.map((x) => x.w)); let y = 0; const it = p.map((q) => { const s = put(q, (w - q.w) / 2, y); y += q.h + gap; return s; }); return D.svg(Math.round(w), Math.round(y - gap), it); };
export const stem = (x) => out(P.stem(x));
export const tbl = (x) => out(P.tbl(x));
export const chart = (x) => out(P.chart(x));
export const cat = (x) => out(P.cat(x));
export const pie = (x) => out(P.pie(x));
export const dots = (x) => out(P.dots(x));
export const cards = (x) => out(P.cards(x));
