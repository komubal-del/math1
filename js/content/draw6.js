// 6단원 그림: 실제 각도대로 좌표를 계산해서 그린다. 계산은 위쪽이 +인 좌표, fit이 화면 좌표로 바꾼다.
import * as D from './draw.js';
const rad = (d) => (d * Math.PI) / 180;
export const at = (r, d) => [r * Math.cos(rad(d)), r * Math.sin(rad(d))];
export const add = (p, q) => [p[0] + q[0], p[1] + q[1]];
export const mix = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
// 점들이 w×h 안에 꽉 차게 들어가도록 옮기는 함수. pad: 숫자 또는 [가로, 세로]
export const fit = (pts, w, h, pad = 26) => {
  const [px, py] = [pad].flat().concat(pad).slice(0, 2); const xs = pts.map((p) => p[0]); const ys = pts.map((p) => p[1]);
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const k = Math.min((w - 2 * px) / (x1 - x0 || 1), (h - 2 * py) / (y1 - y0 || 1));
  const f = (p) => [w / 2 + (p[0] - (x0 + x1) / 2) * k, h / 2 - (p[1] - (y0 + y1) / 2) * k]; f.k = k; return f;
};
// 내각이 ∠A=a, ∠B=b인 삼각형 [A, B, C]. BC가 아래쪽 가로 변
export const tri = (a, b) => { const c = 180 - a - b; return [at(Math.sin(rad(c)) / Math.sin(rad(a)), b), [0, 0], [1, 0]]; };
// 밑변 PQ(가로)의 양 끝 각이 p, q일 때 위쪽 꼭짓점
export const apex = (P, Q, p, q) => add(P, at(((Q[0] - P[0]) * Math.sin(rad(q))) / Math.sin(rad(180 - p - q)), p));
// 내각이 차례로 ints인 볼록다각형(한 원에 바깥에서 닿는 모양이라 늘 닫힌다). 별 모양도 된다
export const byAngles = (ints) => { let t = -90; return ints.map((v) => { const e = 180 - v; const p = at(1 / Math.cos(rad(e / 2)), t + e / 2); t += e; return p; }); };
export const reg = (n, start = 90, R = 1, sx = 1) => Array.from({ length: n }, (_, i) => at(R, start + (360 * i) / n)).map(([x, y]) => [x * sx, y]);
export const flat = (n) => -90 + 180 / n; // reg의 start로 쓰면 아래 변이 가로
// ---- 화면 좌표에서 그리는 것들
const dirOf = (V, P) => Math.atan2(V[1] - P[1], P[0] - V[0]);
const width = (t, z) => [...String(t)].reduce((s, c) => s + (/[가-힣]/.test(c) ? 0.95 : /[°().]/.test(c) ? 0.38 : 0.62), 0) * z;
// 각 표시: 글자가 두 변과 호에 닿지 않는 거리를 스스로 정한다. 90°는 직각 표시
export const mk = (V, P, Q, label = '', o = {}) => {
  let a = dirOf(V, P); let b = dirOf(V, Q); let h = (((b - a) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI); if (h > Math.PI) { [a, b] = [b, a]; h = 2 * Math.PI - h; }
  if (label === '90°') return D.right(V, P, Q, o);
  const z = o.size || 15; const hw = width(label, z) / 2 + 1; const hh = z * 0.42 + 1; const r = o.r || (h < 0.7 ? 26 : 19); const m = a + h / 2;
  const need = [a, b].map((t) => (hw * Math.abs(Math.sin(t)) + hh * Math.abs(Math.cos(t)) + 2) / Math.sin(h / 2));
  const lr = o.lr || Math.min(o.max || 92, Math.max(...need, r + 3 + hw * Math.abs(Math.cos(m)) + hh * Math.abs(Math.sin(m))));
  return D.ang(V, P, Q, label, { r, lr, size: z, ...o });
};
export const beyond = (P, V, len) => { const l = Math.hypot(V[0] - P[0], V[1] - P[1]); return [V[0] + ((V[0] - P[0]) / l) * len, V[1] + ((V[1] - P[1]) / l) * len]; };
// 외각: PV를 V 너머로 늘이고 Q와 이루는 각
export const ext = (P, V, Q, label, o = {}) => { const E = beyond(P, V, o.len || 46); return [D.seg(V, E, { ...o, cls: 'dash soft' }), mk(V, E, Q, label, { r: 15, ...o })]; };
// 꼭짓점 이름: 중심 c에서 먼 쪽에 쓴다
export const names = (pts, list, o = {}) => { const c = o.c || [pts.reduce((s, p) => s + p[0], 0) / pts.length, pts.reduce((s, p) => s + p[1], 0) / pts.length]; return pts.map((p, i) => { if (!list[i]) return ''; const l = Math.hypot(p[0] - c[0], p[1] - c[1]) || 1; const d = o.d || 14; return D.text(p[0] + ((p[0] - c[0]) / l) * d, p[1] + ((p[1] - c[1]) / l) * d + 5, list[i], { size: 15, ...(o.at ? { at: o.at } : {}), cls: o.cls || '' }); }); };
export const around = (pts, i) => [pts[(i - 1 + pts.length) % pts.length], pts[i], pts[(i + 1) % pts.length]];
// 다각형 그림. marks: { 번호: ['in'|'ex', 이름, o] }
export const polyFig = (ints, marks, { w = 320, h = 240, alt = '' } = {}) => {
  const raw = byAngles(ints); const hasEx = Object.values(marks).some((m) => m[0] === 'ex'); const f = fit(raw, w, h, hasEx ? 50 : 14); const p = raw.map(f);
  return D.svg(w, h, [D.poly(p, { cls: 'a f' }), Object.entries(marks).map(([i, [k, t, o]]) => { const [P, V, Q] = around(p, +i); return k === 'in' ? mk(V, P, Q, t, o) : ext(P, V, Q, t, o); })], alt);
};
// 부채꼴 그림(원래 크기와 상관없이 화면에 맞춘다). a 중심각, 이름: rl 반지름, al 중심각, ll 호, sl 넓이
export const secFig = ({ a, rl, al, ll, sl, w = 280, h = 210, alt = '', o = {} }) => {
  const s = 90 - a / 2; const steps = [[0, 0], ...Array.from({ length: 41 }, (_, i) => at(1, s + (a * i) / 40))];
  const f = fit(steps, w, h, [40, 30]); const O = f([0, 0]); const R = f.k; const [A, B] = [D.polar(...O, R, s), D.polar(...O, R, s + a)]; const m = D.polar(...O, R + 17, 90);
  return D.svg(w, h, [D.sector(...O, R, s, s + a, { cls: 'a f', ...o }), D.dot(...O), a >= 180 ? (al ? [a > 180 ? D.arc(...O, 16, s, s + a, { cls: 'thin' }) : '', D.text(O[0], O[1] - 23, al, { size: 15 })] : '') : al ? mk(O, A, B, al) : '',
    rl ? D.side(O, A, rl, { d: a > 180 ? -16 : -22 }) : '', ll ? D.text(m[0], m[1] + 2, ll, { size: 15 }) : '', sl ? D.text(O[0], O[1] - R * (a < 60 ? 0.76 : 0.68), sl, { size: 15 }) : ''], alt);
};
// 원과 여러 부채꼴. secs: [[시작각, 끝각, { al 중심각, ll 호, sl 넓이, P, Q 점 이름, cls }]]
export const circFig = (secs, { w = 300, h = 246, R = 84, alt = '', extra = '' } = {}) => {
  const O = [w / 2, h / 2]; const P = (d, r = R) => D.polar(...O, r, d);
  return D.svg(w, h, [D.circle(...O, R), secs.map(([s, e, o = {}]) => { const m = (s + e) / 2; const lab = P(m, R + 17 + 12 * Math.abs(Math.cos(rad(m)))); return [
    D.sector(...O, R, s, e, { cls: `${o.cls || 'a'}${o.empty ? '' : ' f'}` }), o.al ? mk(O, P(s), P(e), o.al, { size: 14 }) : '', o.ll ? D.text(lab[0], lab[1] + 5, o.ll, { size: 14, cls: o.cls || 'a' }) : '',
    o.sl ? D.text(P(m, R * 0.68)[0], P(m, R * 0.68)[1] + 5, o.sl, { size: 14 }) : '', o.P ? D.text(P(s, R + 12)[0], P(s, R + 12)[1] + 5, o.P, { size: 14 }) : '', o.Q ? D.text(P(e, R + 12)[0], P(e, R + 12)[1] + 5, o.Q, { size: 14 }) : '']; }),
  D.dot(...O), extra ? extra(P, O) : ''], alt);
};
// ---- 설명과 영상에 쓰는 그림. t: 단계마다 나타날 대사 번호(없으면 처음부터 보인다)
// 부채꼴을 잘게 잘라 엇갈려 붙이기. 두 색을 번갈아 쓴다
export const slices = (n, a, { w = 356, h = 150, t = [], lab = true } = {}) => {
  const R = 100; const s = a / n; const O = [82, 128]; const c = 2 * R * Math.sin(rad(s / 2)); const y = 24; const hh = R * Math.cos(rad(s / 2)); const x0 = 196; const cls = (i) => (i % 2 ? 'b f' : 'a f');
  const fan = Array.from({ length: n }, (_, i) => D.sector(...O, R * 0.78, 90 - a / 2 + i * s, 90 - a / 2 + (i + 1) * s, { cls: cls(i) }));
  const box = Array.from({ length: n }, (_, i) => { const k = Math.floor(i / 2); const B = [x0 + k * c, y + hh]; const T = [x0 + k * c + c / 2, y]; return i % 2 ? D.sector(...T, R, 270 - s / 2, 270 + s / 2, { cls: cls(i) }) : D.sector(...B, R, 90 - s / 2, 90 + s / 2, { cls: cls(i) }); });
  const half = (n / 2) * c; return D.svg(w, h, [D.group(t[0] ? { at: t[0] } : {}, fan), D.group(t[1] ? { at: t[1] } : {}, D.arrow([158, 78], [180, 78], { cls: 'soft' }), box), lab ? D.group(t[2] ? { at: t[2] } : {}, D.text(x0 + half / 2 - c / 4, 14, '호의 절반', { size: 14 }), D.text(x0 + half + 6, y + hh / 2, '반지름', { size: 13, anchor: 'start' })) : ''], '부채꼴을 잘게 잘라 엇갈려 붙이면 세로가 반지름, 가로가 호의 길이의 절반인 직사각형에 가까워진다.');
};
// 삼각형 세 각을 뜯어 일직선에 모으기 / 평행선으로 옮기기
export const cornersFig = (t = []) => { const [a, b, c] = [70, 60, 50]; const f = fit([...tri(a, b), [1.75, 0]], 340, 160, [16, 22]); const [A, B, C] = tri(a, b).map(f); const o = (i, x = {}) => (t[i] ? { at: t[i], ...x } : x); const d = (V, P) => (Math.atan2(V[1] - P[1], P[0] - V[0]) * 180) / Math.PI; const r = 30; const Q = [265, 118];
  return D.svg(340, 160, [D.poly([A, B, C]), D.sector(...A, r, d(A, B), d(A, B) + a, { cls: 'a f' }), D.sector(...B, r, 0, b, { cls: 'b f' }), D.sector(...C, r, 180 - c, 180, { cls: 'c f' }),
    D.group(o(0), D.arrow([176, 80], [204, 80], { cls: 'soft' }), D.seg([205, Q[1]], [325, Q[1]])), D.sector(...Q, 46, 0, c, o(0, { cls: 'c f' })), D.sector(...Q, 46, c, c + a, o(1, { cls: 'a f' })), D.sector(...Q, 46, c + a, 180, o(2, { cls: 'b f' })), D.text(Q[0], Q[1] + 24, '180°', o(3, { size: 17 }))], '삼각형의 세 각을 떼어 한 점에 모으면 일직선, 곧 180°가 된다.'); };
export const paraFig = (t = []) => { const f = fit(tri(65, 65), 330, 190, [95, 34]); const [A, B, C] = tri(65, 65).map(f); const L = [A[0] - 130, A[1]]; const R = [A[0] + 130, A[1]]; const o = (i, x) => (t[i] ? { ...x, at: t[i] } : x);
  return D.svg(330, 190, [D.poly([A, B, C]), D.line2(L, R, o(0, { cls: 'd' })), mk(B, A, C, '○', o(1, { cls: 'b' })), mk(A, L, B, '○', o(1, { cls: 'b' })), mk(C, A, B, '△', o(2, { cls: 'c' })), mk(A, C, R, '△', o(2, { cls: 'c' })), mk(A, B, C, '●', o(3, { cls: 'a' })), names([A, B, C], ['', 'B', 'C']), D.text(A[0], A[1] - 12, 'A')], '꼭짓점 A를 지나 BC에 평행한 직선을 그으면 엇각으로 세 각이 A에 모인다.'); };
export const extFig = (t = []) => { const raw = tri(65, 55); const f = fit([...raw, [1.7, 0]], 340, 200, [24, 30]); const [A, B, C] = raw.map(f); const E = f([1.7, 0]); const up = f(add([1, 0], at(0.72, 55))); const o = (i, x) => (t[i] ? { ...x, at: t[i] } : x);
  return D.svg(340, 200, [D.poly([A, B, C]), D.seg(C, E, { cls: 'soft' }), mk(A, B, C, '●', { cls: 'a' }), mk(B, A, C, '○', { cls: 'b' }), D.seg(C, up, o(0, { cls: 'd dash' })), mk(C, A, up, '●', o(1, { cls: 'a', r: 24 })), mk(C, E, up, '○', o(2, { cls: 'b', r: 24 })), names([A, B, C], ['A', 'B', '']), D.text(C[0] - 2, C[1] + 20, 'C')], '점 C에서 AB에 평행한 직선을 그으면 외각이 ∠A와 ∠B로 나누어진다.'); };
// 다각형 둘레를 한 바퀴 도는 외각. 오른쪽에 외각을 한 점에 모은 그림
export const turnFig = (ints = [110, 100, 120, 95, 115], t = [], all = true) => { const raw = byAngles(ints); const w = all ? 350 : 220; const f0 = fit(raw, 210, 200, 38); const p = raw.map(f0); const col = ['a', 'b', 'c', 'd', 'soft']; const n = ints.length; const Q = [285, 100]; let d = 0;
  return D.svg(w, 200, [D.poly(p), p.map((_, i) => { const [P, V, N] = around(p, i); const E = beyond(P, V, 34); const s = (Math.atan2(V[1] - E[1], E[0] - V[0]) * 180) / Math.PI; const x = { cls: `${col[i % 5]} f`, ...(t[i] ? { at: t[i] } : {}) }; return [D.seg(V, E, { cls: 'dash soft' }), D.sector(...V, 24, s, s + 180 - ints[i], x)]; }), all ? [D.group(t[n] ? { at: t[n] } : {}, ints.map((v, i) => { const s = d; d += 180 - v; return D.sector(...Q, 50, s, d, { cls: `${col[i % 5]} f` }); }), D.text(Q[0], 176, '360°', { size: 17 }))] : ''], '다각형의 외각을 모두 한 점에 모으면 360°가 된다.'); };
export const splitFig = (n, { t = [], w = 200, h = 170 } = {}) => { const raw = reg(n, 90, 1, 1.15); const p = raw.map(fit(raw, w, h, 12)); return D.svg(w, h, [D.poly(p, { cls: 'a f' }), p.slice(2, -1).map((q, i) => D.seg(p[0], q, { cls: 'c', ...(t[i] ? { at: t[i] } : {}) }))], `${n}각형을 한 꼭짓점에서 그은 대각선으로 삼각형 ${n - 2}개로 나눈 그림`); };
