// 7단원 입체도형 그림. draw.js의 조각으로 그린다. 길이는 화면 단위(px)이고 fig로 시작하는 함수만 cm를 받는다.
// 모든 조각은 o = { at, off, hl, cls }를 받아 영상에서 대사에 맞춰 나타나게 할 수 있다.
import * as D from './draw.js';
const wrap = (o, ...x) => D.group({ at: o.at, off: o.off, hl: o.hl }, ...x);
const col = (o, more = '') => `${o.cls || 'a'} ${more}`;
const rad = (d) => (d * Math.PI) / 180;
const sub = (a, b) => a.map((x, i) => x - b[i]);
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dotp = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0);
const mean = (ps) => ps[0].map((_, i) => ps.reduce((s, p) => s + p[i], 0) / ps.length);

// 볼록한 다면체. V 3차원 점(z가 위), F 면(점 번호). 두 면이 모두 뒤쪽이면 점선. → { g 그림, P 화면의 점, C 가운데 }
export function poly3(V, F, { cx, cy, s = 1, yaw = 28, pitch = 20, plain, ...o }) {
  const [a, b] = [rad(yaw), rad(pitch)];
  const T = V.map(([x, y, z]) => [x * Math.cos(a) + y * Math.sin(a), -x * Math.sin(a) + y * Math.cos(a), z]);
  const raw = T.map(([x, y, z]) => [x * s, -(z * Math.cos(b) + y * Math.sin(b)) * s]);
  const box = [0, 1].map((i) => { const v = raw.map((p) => p[i]); return (Math.min(...v) + Math.max(...v)) / 2; });
  const P = raw.map((p) => [p[0] - box[0] + cx, p[1] - box[1] + cy]);
  const eye = [0, -Math.cos(b), Math.sin(b)]; const c = mean(T);
  const front = F.map((f) => { let n = cross(sub(T[f[1]], T[f[0]]), sub(T[f[2]], T[f[0]])); if (dotp(n, sub(mean(f.map((i) => T[i])), c)) < 0) n = n.map((x) => -x); return dotp(n, eye) > 1e-9; });
  const edges = {}; F.forEach((f, k) => f.forEach((p, i) => { const q = f[(i + 1) % f.length]; const key = [Math.min(p, q), Math.max(p, q)].join(); edges[key] = edges[key] || front[k]; }));
  const E = Object.entries(edges).map(([k, v]) => [...k.split(',').map(Number), v]);
  const g = wrap(o, E.filter((e) => !e[2]).map(([p, q]) => D.seg(P[p], P[q], { cls: col(o, 'dash thin') })), F.filter((_, k) => front[k]).map((f) => D.poly(f.map((i) => P[i]), { cls: col(o, plain ? '' : 'f') })));
  return { g, P, C: [cx, cy] };
}
// 밑면이 base(점들)인 기둥 / 뿔 / 뿔대의 점과 면. 아래 밑면 0…n-1, 위 밑면 n…2n-1 또는 뿔의 꼭짓점 n
export const prismOf = (base, h) => { const n = base.length; const k = base.map((_, i) => i);
  return [[...base.map((p) => [...p, 0]), ...base.map((p) => [...p, h])], [k, k.map((i) => i + n), ...k.map((i) => [i, (i + 1) % n, ((i + 1) % n) + n, i + n])]]; };
export const pyrOf = (base, h, top = mean(base)) => { const n = base.length; const k = base.map((_, i) => i); return [[...base.map((p) => [...p, 0]), [...top, h]], [k, ...k.map((i) => [i, (i + 1) % n, n])]]; };
export const frusOf = (base, h, t = 0.55) => { const c = mean(base); const [v, f] = prismOf(base, h); return [v.map((p, i) => (i < base.length ? p : [c[0] + (p[0] - c[0]) * t, c[1] + (p[1] - c[1]) * t, h])), f]; };
export const ngon = (n, r = 1, turn = 0) => Array.from({ length: n }, (_, i) => [r * Math.cos((2 * Math.PI * i) / n + turn), r * Math.sin((2 * Math.PI * i) / n + turn)]);
export const rect = (w, d) => [[0, 0], [w, 0], [w, d], [0, d]];
// 정다면체의 점과 면 (바깥 반지름 1)
const unit = (v) => { const l = Math.hypot(...v); return v.map((x) => x / l); };
const PHI = (1 + Math.sqrt(5)) / 2;
const ICO = (() => { const v = []; for (const a of [-1, 1]) for (const b of [-PHI, PHI]) v.push([0, a, b], [a, b, 0], [b, 0, a]); const f = []; const near = (i, j) => Math.abs(Math.hypot(...sub(v[i], v[j])) - 2) < 1e-6; for (let i = 0; i < 12; i++) for (let j = i + 1; j < 12; j++) for (let k = j + 1; k < 12; k++) if (near(i, j) && near(j, k) && near(i, k)) f.push([i, j, k]); return [v.map(unit), f]; })();
const dual = ([v, f]) => { const c = f.map((x) => mean(x.map((i) => v[i]))); return [c.map(unit), v.map((p, i) => { const k = f.map((_, j) => j).filter((j) => f[j].includes(i)); const u = unit(sub(c[k[0]], p.map((x) => x * dotp(c[k[0]], p)))); const w = cross(p, u); return k.sort((x, y) => Math.atan2(dotp(c[x], w), dotp(c[x], u)) - Math.atan2(dotp(c[y], w), dotp(c[y], u))); })]; };
export const REG = {
  4: () => pyrOf(ngon(3, Math.sqrt(8) / 3, 0.35), 4 / 3), 6: () => prismOf(rect(1.155, 1.155), 1.155),
  8: () => [[[1, 0, 0], [0, 1, 0], [-1, 0, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]], [0, 1, 2, 3].flatMap((i) => [[i, (i + 1) % 4, 4], [i, (i + 1) % 4, 5]])], 12: () => dual(ICO), 20: () => ICO,
};
export const regular = (n, o) => poly3(...REG[n](), { yaw: { 4: 8, 6: 28, 8: 24, 12: 12, 20: 14 }[n] + (n === 12 ? 8 : 0), pitch: { 4: 16, 6: 20, 8: 14, 12: 16, 20: 12 }[n], ...o });

// 둥근 입체. cx 가운데, by 아래 밑면의 y, 반지름과 높이는 px. K는 밑면이 납작해 보이는 정도
const K = 0.26; const f1 = (x) => Math.round(x * 10) / 10;
const half = (x, y, r, back) => `M${f1(x - r)} ${f1(y)}A${f1(r)} ${f1(r * K)} 0 0 ${back ? 1 : 0} ${f1(x + r)} ${f1(y)}`;
export const disc = (cx, cy, r, o = {}) => wrap(o, D.ellipse(cx, cy, f1(r), f1(r * K), { cls: col(o, 'f') }));
// 원기둥(R = r), 원뿔(r = 0), 원뿔대. R 아래, r 위
export function frustum({ cx, by, R, r = 0, h, open, ...o }) {
  const ty = by - h; const c = col(o); const it = [];
  it.push(D.path(`${half(cx, by, R || 0.1)}L${f1(cx + r)} ${f1(ty)}A${f1(r || 0.1)} ${f1((r || 0.1) * K)} 0 0 0 ${f1(cx - r)} ${f1(ty)}Z`, { cls: `${c} f` }));
  if (R) it.push(D.path(half(cx, by, R, true), { cls: `${c} dash thin` }));
  if (r) it.push(D.ellipse(cx, ty, f1(r), f1(r * K), { cls: `${c} ${open ? '' : 'f'}` }));
  return wrap(o, it);
}
export const cyl = ({ r, ...x }) => frustum({ ...x, R: r, r });
export const cone = ({ r, down, ...x }) => frustum({ ...x, R: down ? 0 : r, r: down ? r : 0 });
export const sphere = ({ cx, cy, r, ...o }) => wrap(o, D.circle(cx, cy, f1(r), { cls: col(o, 'f') }), D.path(half(cx, cy, r), { cls: col(o, 'thin') }), D.path(half(cx, cy, r, true), { cls: col(o, 'dash thin') }));
// 반구. cy는 평평한 면의 y, bowl이면 그릇처럼 위가 평평하다
export const hemi = ({ cx, cy, r, bowl, ...o }) => wrap(o, D.path(`M${f1(cx - r)} ${f1(cy)}A${f1(r)} ${f1(r)} 0 0 ${bowl ? 0 : 1} ${f1(cx + r)} ${f1(cy)}${bowl ? `A${f1(r)} ${f1(r * K)} 0 0 0 ${f1(cx - r)} ${f1(cy)}` : `A${f1(r)} ${f1(r * K)} 0 0 1 ${f1(cx - r)} ${f1(cy)}`}Z`, { cls: col(o, 'f') }),
  bowl ? D.ellipse(cx, cy, f1(r), f1(r * K), { cls: col(o, 'f') }) : D.path(half(cx, cy, r, true), { cls: col(o, 'dash thin') }));
// 물: 그릇 안쪽을 파랗게
export const water = (x) => frustum({ cls: 'd', ...x });

// 길이 표시
const wide = (t) => String(t).length * 4.4;
export const vdim = (x, y1, y2, t, o = {}) => wrap(o, D.line2([x, y1], [x, y2], { cls: 'soft' }), D.text(x + (o.left ? -8 : 8), (y1 + y2) / 2 + 5, t, { size: o.size || 15, anchor: o.left ? 'end' : 'start' }));
export const hdim = (x1, x2, y, t, o = {}) => wrap(o, D.line2([x1, y], [x2, y], { cls: 'soft' }), D.text((x1 + x2) / 2, y + (o.up ? -8 : 19), t, { size: o.size || 15 }));
export const guide = (p, q, o = {}) => D.seg(p, q, { ...o, cls: 'soft dash thin' });
export const radius = (cx, cy, r, t, o = {}) => wrap(o, D.seg([cx, cy], [cx + (o.left ? -r : r), cy], { cls: 'c' }), D.dot(cx, cy, '', { cls: 'c' }), t ? D.text(cx + (o.left ? -r : r) / 2, cy + (o.dy ?? -7), t, { size: o.size || 15, cls: 'c' }) : '');
// 모서리 PQ의 바깥쪽(가운데 C의 반대쪽)에 길이 쓰기
export const out = (P, Q, C, t, o = {}) => { const l = Math.hypot(Q[0] - P[0], Q[1] - P[1]); let n = [(Q[1] - P[1]) / l, (P[0] - Q[0]) / l]; const m = [(P[0] + Q[0]) / 2, (P[1] + Q[1]) / 2]; if (n[0] * (m[0] - C[0]) + n[1] * (m[1] - C[1]) < 0) n = n.map((x) => -x);
  const d = 8 + Math.abs(n[0]) * wide(t) + Math.abs(n[1]) * 7; return D.text(m[0] + n[0] * d, m[1] + n[1] * d + 5, t, { size: 15, ...o }); };
const L0 = (x) => x !== undefined && x !== '';
const cm = (v) => (v === undefined || v === '' ? '' : typeof v === 'number' ? `${v}cm` : v);
const fit = (w, h, W, H) => Math.min(W / w, H / h);

// ── 문제에 바로 쓰는 그림(cm). 이름표를 바꾸려면 lab: { r, h, l }에 글자를 준다('' 이면 쓰지 않음)
export function figCyl(r, h, lab = {}) {
  const u = fit(2 * r, h, 150, 140); const [R, H] = [r * u, h * u]; const e = R * K; const cx = 20 + R; const by = 26 + e + H; const L = { r, h, ...lab };
  return D.svg(2 * R + 110, by + e + 12, [cyl({ cx, by, r: R, h: H }), L.r !== '' ? radius(cx, by - H, R, cm(L.r), { dy: -e - 6 }) : '', L.h !== '' ? vdim(cx + R + 16, by - H, by, cm(L.h)) : '']);
}
// 원뿔. h를 안 쓰면 높이 선을 그리지 않는다
export function figCone(r, h, lab = {}, down) {
  const u = fit(2 * r, h, 160, 150); const [R, H] = [r * u, h * u]; const e = R * K; const cx = (L0(lab.h) ? 74 : 24) + R; const by = down ? 24 + e + H : 14 + H; const L = { r, h: '', l: '', ...lab }; const [ay, dy] = down ? [by, by - H] : [by - H, by];
  return D.svg(cx + R + 66, by + e + 26, [cone({ cx, by, r: R, h: H, down }), L.h !== '' ? [D.seg([cx, ay], [cx, dy], { cls: 'c dash' }), guide([cx, ay], [cx - R - 20, ay]), guide([cx, dy], [cx - R - 20, dy]), vdim(cx - R - 16, Math.min(ay, dy), Math.max(ay, dy), cm(L.h), { left: true })] : '',
    L.r !== '' ? radius(cx, dy, R, '', {}) : '', L.r !== '' ? D.text(cx + R / 2, down ? dy - e - 6 : dy + e + 18, cm(L.r), { size: 15, cls: 'c' }) : '', L.l !== '' ? out([cx + R, dy], [cx, ay], [cx, (ay + dy) / 2], cm(L.l)) : '']);
}
// 원뿔대. small·hs를 주면 잘린 위쪽 원뿔을 점선으로 그린다
export function figFrus(R0, r0, h, lab = {}, hs = 0) {
  const u = fit(2 * R0, h + hs, 170, 160); const [R, r, H, S] = [R0 * u, r0 * u, h * u, hs * u]; const cx = 70 + R; const by = 22 + S + (hs ? 0 : r * K) + H; const L = { R: R0, r: r0, h, l: '', ...lab };
  return D.svg(2 * R + 150, by + R * K + 26, [hs ? [guide([cx - r, by - H], [cx, by - H - S]), guide([cx + r, by - H], [cx, by - H - S])] : '', frustum({ cx, by, R, r, h: H }), L.r === '' ? '' : [radius(cx, by - H, r, '', {}), D.text(hs ? cx + r + 8 : cx + r / 2, hs ? by - H - 8 : by - H - r * K - 6, cm(L.r), { size: 15, cls: 'c', anchor: hs ? 'start' : 'middle' })], L.R === '' ? '' : [radius(cx, by, R, '', {}), D.text(cx + R / 2, by + R * K + 18, cm(L.R), { size: 15, cls: 'c' })],
    L.h !== '' ? [guide([cx, by - H], [cx - R - 20, by - H]), guide([cx, by], [cx - R - 20, by]), vdim(cx - R - 16, by - H, by, cm(L.h), { left: true })] : '', hs && L.hs !== '' ? [guide([cx, by - H - S], [cx - R - 20, by - H - S]), vdim(cx - R - 16, by - H - S, by - H, cm(L.hs ?? hs), { left: true })] : '',
    L.l !== '' ? out([cx + R, by + (hs ? 10 : 0)], [cx + r, by - H + (hs ? 10 : 0)], [cx, by - H / 2], cm(L.l)) : '']);
}
export const figSphere = (r, t = cm(r), z = 66) => D.svg(z * 2 + 30, z * 2 + 24, [sphere({ cx: z + 15, cy: z + 12, r: z }), radius(z + 15, z + 12, z, t, { dy: -25 })]);
export const figHemi = (r, bowl, t = cm(r), z = 76) => D.svg(z * 2 + 40, z + 58, [hemi({ cx: z + 20, cy: bowl ? 44 : z + 12, r: z, bowl }), radius(z + 20, bowl ? 44 : z + 12, z, ''), D.text(z * 1.5 + 20, bowl ? 44 - z * K - 5 : z + 12 + z * K + 20 - 4, t, { size: 15, cls: 'c' })]);
// 각기둥: base는 밑면의 점(cm), labs는 [모서리의 점 두 개, 글자]. 높이는 오른쪽 끝 모서리에 쓴다
const size3 = (V, yaw, pitch) => { const { P } = poly3(V, [[0, 1, 2]], { cx: 0, cy: 0, yaw, pitch }); return [0, 1].map((i) => Math.max(...P.map((p) => p[i])) - Math.min(...P.map((p) => p[i]))); };
export function figPoly([V, F], labs = [], { W = 190, H = 160, yaw = 28, pitch = 20, pad = 50, extra } = {}) {
  const [w, h] = size3(V, yaw, pitch); const s = fit(w, h, W, H); const g = poly3(V, F, { cx: w * s / 2 + pad, cy: h * s / 2 + 24, s, yaw, pitch });
  return D.svg(w * s + pad * 2, h * s + 50, [g.g, labs.filter((x) => x[2] !== '').map(([p, q, t]) => out(g.P[p], g.P[q], g.C, cm(t))), extra ? extra(g.P, s) : '']);
}
// 직각삼각형(직각을 낀 변 a, b, 빗변 c)이 밑면인 삼각기둥. 빗변이 앞쪽
export function triBase(a, b) { const c = Math.hypot(a, b); return [[0, 0], [c, 0], [(a * a) / c, (a * b) / c]]; }
export const figTri = (a, b, h, lab = {}) => figPoly(prismOf(triBase(a, b), h), [[0, 1, lab.c ?? Math.hypot(a, b)], [3, 5, lab.a ?? a], [4, 5, lab.b ?? b], [1, 4, lab.h ?? h]], { yaw: 14, pitch: 34, extra: (P) => D.right(P[5], P[3], P[4], { cls: 'c', r: 9 }) });
export const figBox = (w, d, h, lab = {}) => figPoly(prismOf(rect(w, d), h), [[0, 1, lab.w ?? w], [1, 2, lab.d ?? d], [2, 6, lab.h ?? h]]);
// 정사각뿔: a 밑변, h 높이, l 옆면 삼각형의 높이
export function figPyr(a, h, lab = {}, d = a) {
  const [V, F] = pyrOf(rect(a, d), h); V.push([a / 2, d / 2, 0], [a / 2, 0, 0]); const L = { a, d: '', h: '', l: '', ...lab };
  return figPoly([V, F], [[0, 1, L.a], [1, 2, L.d]], { pad: 64, extra: (P) => [L.h !== '' ? [D.seg(P[4], P[5], { cls: 'c dash' }), guide(P[4], [P[2][0] + 22, P[4][1]]), guide(P[5], [P[2][0] + 22, P[5][1]]), vdim(P[2][0] + 18, P[4][1], P[5][1], '', {}), D.text(P[2][0] + 25, (P[4][1] + P[5][1]) / 2, cm(L.h), { size: 15, anchor: 'start' })] : '',
    L.l !== '' ? [D.seg(P[4], P[6], { cls: 'c' }), D.right(P[6], P[4], P[1], { cls: 'c', r: 9 }), D.seg([(P[4][0] + P[6][0]) / 2, (P[4][1] + P[6][1]) / 2], [P[0][0] - 2, (P[4][1] + P[6][1]) / 2 - 16], { cls: 'c thin dash' }), D.text(P[0][0] - 6, (P[4][1] + P[6][1]) / 2 - 13, cm(L.l), { size: 15, cls: 'c', anchor: 'end' })] : ''] });
}

// ── 전개도
export function netCyl(r, h, lab = {}, o = {}) {
  const u = Math.min(300 / (2 * Math.PI * r), 215 / (h + 4 * r)); const [R, H, W] = [r * u, h * u, 2 * Math.PI * r * u]; const x = 14; const y = 12 + 2 * R; const cx = x + W / 2; const L = { r: cm(r), h: cm(h), w: '', ...lab };
  return D.svg(W + 74, y + H + 2 * R + 14, [wrap({ at: o.at1 }, D.circle(cx, y - R, f1(R), { cls: 'b f' }), D.circle(cx, y + H + R, f1(R), { cls: 'b f' }), L.r ? [radius(cx, y - R, R, ''), D.text(cx + R + 8, y - R + 5, L.r, { size: o.z || 15, cls: 'c', anchor: 'start' })] : ''), wrap({ at: o.at2 }, D.poly([[x, y], [x + W, y], [x + W, y + H], [x, y + H]], { cls: 'a f' }), L.h ? D.text(x + W + 8, y + H / 2 + 5, L.h, { size: o.z || 15, anchor: 'start' }) : '', L.w ? D.text(cx, y + H / 2 + 5, L.w, { size: o.z || 15 }) : '')]);
}
export function netCone(l, r, lab = {}, o = {}) {
  const a = (360 * r) / l; const [s, e] = [270 - a / 2, 270 + a / 2]; const cs = [[0, 0], ...Array.from({ length: 61 }, (_, i) => D.polar(0, 0, l, s + (a * i) / 60)), [-r, l + r], [r, l + 2 * r]]; const xs = cs.map((p) => p[0]); const ys = cs.map((p) => p[1]);
  const u = fit(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys), 250, 235); const ox = 40 - Math.min(...xs) * u; const oy = 22 - Math.min(...ys) * u; const S = l * u; const R = r * u; const L = { l: cm(l), r: cm(r), a: '', w: '', ...lab };
  const p = D.polar(ox, oy, S, e); const q = D.polar(ox, oy, S, s);
  return D.svg((Math.max(...xs) - Math.min(...xs)) * u + 100, (Math.max(...ys) - Math.min(...ys)) * u + 36, [wrap({ at: o.at2 }, D.sector(ox, oy, f1(S), s, e, { cls: 'a f' }), L.l ? (a > 200 ? D.text((ox + q[0]) / 2 + 8, (oy + q[1]) / 2 + (q[1] < oy ? -12 : 20), L.l, { size: o.z || 15 }) : out([ox, oy], p, [ox, oy + S / 2], L.l, { size: o.z || 15 })) : '', L.a ? D.group({}, D.arc(ox, oy, 16, s, e, { cls: 'thin' }), D.text(ox, oy + 34, L.a, { size: o.z || 15 })) : '', L.w ? D.text(ox, oy + S - 10, L.w, { size: o.z || 15 }) : ''),
    wrap({ at: o.at1 }, D.circle(ox, oy + S + R, f1(R), { cls: 'b f' }), L.r ? [radius(ox, oy + S + R, R, ''), D.text(ox + R + 8, oy + S + R + 5, L.r, { size: o.z || 15, cls: 'c', anchor: 'start' })] : '')]);
}
export function netFrus(l, r, big, R, lab = {}) { // l 작은 부채꼴의 반지름, big 큰 부채꼴의 반지름
  const a = (360 * R) / big; const [s, e] = [270 - a / 2, 270 + a / 2]; const top = l - 2 * r; const big0 = a > 180 ? 1 : 0; const W = 2 * big * Math.sin(rad(Math.min(a, 180) / 2)); const u = fit(W, big + 2 * R - top, 260, 230); const ox = W * u / 2 + 24; const oy = 32 - top * u; const [L, B] = [l * u, big * u];
  const [p1, p2, p3, p4] = [D.polar(ox, oy, B, s), D.polar(ox, oy, B, e), D.polar(ox, oy, L, e), D.polar(ox, oy, L, s)].map((p) => p.map(f1)); const T = { l: cm(big - l), r: cm(r), R: cm(R), ...lab };
  return D.svg(W * u + 110, oy + B + 2 * R * u + 14, [D.path(`M${p1}A${f1(B)} ${f1(B)} 0 ${big0} 0 ${p2}L${p3}A${f1(L)} ${f1(L)} 0 ${big0} 1 ${p4}Z`, { cls: 'a f' }), out(p2, p3, [ox, oy + B], T.l), D.circle(ox, oy + L - r * u, f1(r * u), { cls: 'b f' }), radius(ox, oy + L - r * u, r * u, ''), D.text(ox, oy + L - 2 * r * u - 7, T.r, { size: 15, cls: 'c' }), D.circle(ox, oy + B + R * u, f1(R * u), { cls: 'b f' }), radius(ox, oy + B + R * u, R * u, ''), D.text(ox + R * u + 8, oy + B + R * u + 5, T.R, { size: 15, cls: 'c', anchor: 'start' })]);
}
// 각기둥의 전개도: 밑면 base(점), 옆면 띠. 첫 변에 두 밑면이 붙는다
export function netPrism(base, h, lab = {}, o = {}) {
  const n = base.length; const len = base.map((p, i) => Math.hypot(p[0] - base[(i + 1) % n][0], p[1] - base[(i + 1) % n][1])); const W = len.reduce((a, b) => a + b, 0); const d = Math.max(...base.map((p) => p[1])) - base[0][1]; const lx = Math.max(0, -Math.min(...base.map((p) => p[0] - base[0][0])));
  const u = fit(W + lx, h + 2 * d, 290, 215); const x0 = 14 + lx * u; const y0 = 14 + d * u; let x = x0; const it = []; const L = { s: len.map(cm), h: cm(h), ...lab };
  const strip = len.map((k, i) => { const p = [[x, y0], [x + k * u, y0], [x + k * u, y0 + h * u], [x, y0 + h * u]]; const t = L.s[i] ? D.text(x + (k * u) / 2, y0 + h * u + (i ? 18 : -8), L.s[i], { size: o.z || 15 }) : ''; x += k * u; return [D.poly(p, { cls: 'a f' }), t]; });
  const b = (y, f) => D.poly(base.map((p) => [x0 + (p[0] - base[0][0]) * u, y + f * (p[1] - base[0][1]) * u]), { cls: 'b f' });
  it.push(wrap({ at: o.at1 }, b(y0, -1), b(y0 + h * u, 1)), wrap({ at: o.at2 }, strip, L.h ? D.text(x + 8, y0 + (h * u) / 2 + 5, L.h, { size: o.z || 15, anchor: 'start' }) : ''));
  return D.svg(x + 64, y0 + (h + d) * u + 22, it);
}
export function netPyr(a, l, lab = {}, o = {}) {
  const u = 220 / (a + 2 * l); const [A1, S] = [a * u, l * u]; const c = 24 + S; const e = c + A1; const m = c + A1 / 2; const L = { a: cm(a), l: cm(l), ...lab };
  return D.svg(268, 268, [D.poly([[c, c], [e, c], [e, e], [c, e]], { cls: 'b f', at: o.at1 }), wrap({ at: o.at2 }, [[[c, c], [e, c], [m, c - S]], [[e, c], [e, e], [e + S, m]], [[e, e], [c, e], [m, e + S]], [[c, e], [c, c], [c - S, m]]].map((p) => D.poly(p, { cls: 'a f' })), D.seg([m, c], [m, c - S], { cls: 'c dash' }), D.right([m, c], [m, c - S], [e, c], { r: 9, cls: 'c' })), L.a ? D.text(m, e - 8, L.a, { size: o.z || 15 }) : '', L.l ? D.text(m + A1 / 4 + 14, c - S * 0.62, L.l, { size: o.z || 15, cls: 'c', anchor: 'start' }) : '']);
}
// 정육면체의 전개도 등: cells [[줄, 칸, 글자], …]
export const netCells = (cells, z = 44, o = {}) => D.svg((Math.max(...cells.map((c) => c[1])) + 1) * z + 12, (Math.max(...cells.map((c) => c[0])) + 1) * z + 12, cells.map(([r, c, t, p = {}]) => wrap({ ...o, ...p }, D.poly([[6 + c * z, 6 + r * z], [6 + c * z + z, 6 + r * z], [6 + c * z + z, 6 + r * z + z], [6 + c * z, 6 + r * z + z]], { cls: `${p.cls || 'a'} f` }), t ? D.text(6 + (c + 0.5) * z, 12 + (r + 0.5) * z, t, { size: 18 }) : '')));

// 회전축 l과 돌릴 평면도형. pts는 [축에서의 거리, 높이](cm), labs는 [점1, 점2, 글자](안쪽 반대편에 쓴다)
export function figTurn(pts, labs = [], { W = 130, H = 150, arcs, inner = [] } = {}) {
  const mx = Math.max(...pts.map((p) => p[0])); const my = Math.max(...pts.map((p) => p[1])); const u = fit(mx, my, W, H); const ax = 58; const Y = (v) => 34 + (my - v) * u; const X = (v) => ax + v * u; const Q = pts.map(([x, y]) => [X(x), Y(y)]); const C = mean(Q);
  return D.svg(mx * u + ax + 64, my * u + 66, [axis(ax, 8, Y(0) + (mx * u < 60 ? 5 : 22)), arcs ? D.path(arcs(X, Y, u), { cls: 'a f' }) : D.poly(Q, { cls: 'a f' }), labs.map(([p, q, t]) => out([X(p[0]), Y(p[1])], [X(q[0]), Y(q[1])], C, cm(t))), inner.map(([p, q, t]) => [D.line2([X(p[0]), Y(p[1])], [X(q[0]), Y(q[1])], { cls: 'soft' }), D.text((X(p[0]) + X(q[0])) / 2, Y(p[1]) - 7, cm(t), { size: 15 })])]);
}
export const axis = (x, y1, y2, o = {}) => wrap(o, D.seg([x, y1], [x, y2], { cls: 'c dash' }), D.text(x - 12, y1 + 13, 'l', { size: 17, cls: 'c' }), D.path(`M${x - 13} ${y1 + 21}A13 4.5 0 1 0 ${x + 13} ${y1 + 21}`, { cls: 'c thin' }));
export const figTurnHalf = (r, z = 66) => D.svg(z + 130, 2 * z + 60, [axis(58, 4, 2 * z + 54), D.path(`M58 ${32}A${z} ${z} 0 0 1 58 ${32 + 2 * z}Z`, { cls: 'a f' }), radius(58, 32 + z, z, cm(r))]);
