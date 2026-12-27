// 애플펜슬 풀이판: 문제와 그림 위에 바로 쓴다. 펜은 쓰고, 손가락은 화면을 움직인다.
// 저장 모양 {w,h,s:[획]}: 획은 '색x,y:이동'이고, 이동은 한 글자에 -45~45를 담아 기록이 커지지 않게 한다
import { icon } from './icons.js';
const A = [...Array(94)].map((_, i) => String.fromCharCode(33 + i)).filter((c) => c !== '"' && c !== '\\').slice(0, 91);
const N = Object.fromEntries(A.map((c, i) => [c, i - 45]));
export const COLORS = { k: '#2447c0', r: '#d23a1c' };
export function pack({ c, p }) {
  let out = `${c}${p[0]},${p[1]}:`; let [x, y] = p;
  for (let i = 2; i < p.length; i += 2) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(p[i] - x), Math.abs(p[i + 1] - y)) / 45)); const x0 = x; const y0 = y;
    for (let k = 1; k <= n; k++) { const nx = Math.round(x0 + ((p[i] - x0) * k) / n); const ny = Math.round(y0 + ((p[i + 1] - y0) * k) / n); out += A[nx - x + 45] + A[ny - y + 45]; x = nx; y = ny; }
  }
  return out;
}
export function unpack(t) {
  const k = t.indexOf(':'); let [x, y] = t.slice(1, k).split(',').map(Number); const p = [x, y];
  for (let i = k + 1; i + 1 < t.length; i += 2) { x += N[t[i]] || 0; y += N[t[i + 1]] || 0; p.push(x, y); }
  return { c: COLORS[t[0]] ? t[0] : 'k', p };
}
// 점 사이를 부드럽게 잇는 선
const curve = (p) => {
  let d = `M${p[0]} ${p[1]}`; if (p.length < 4) return `${d}l.1 0`;
  for (let i = 2; i < p.length - 2; i += 2) d += `Q${p[i]} ${p[i + 1]} ${(p[i] + p[i + 2]) / 2} ${(p[i + 1] + p[i + 3]) / 2}`;
  return `${d}L${p.at(-2)} ${p.at(-1)}`;
};
export const hasInk = (ink) => !!ink?.s?.length;
// 쓴 풀이를 문제와 함께 다시 보여 주는 그림. html은 문제와 그림
export function inkHtml(ink, html) {
  const w = Number(ink.w) || 600; const h = Number(ink.h) || 400;
  // v2: 화면 전체에 쓴 풀이. 문제 폭이 늘 같아서 화면을 돌려도 글씨와 그림이 어긋나지 않는다
  return `<div class="inkview" data-w="${w}" data-h="${h}"><div class="inkpage ${ink.v === 2 ? 'p2' : ''}" style="width:${w}px;height:${h}px"><div class="prob">${html}</div><svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="내가 쓴 풀이">${ink.s.map(unpack).map(({ c, p }) => `<path d="${curve(p)}" fill="none" stroke="${COLORS[c]}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>`).join('')}</svg></div></div>`;
}
export function fitInk(root, maxH = Infinity) {
  root.querySelectorAll('.inkview').forEach((v) => {
    const { w, h } = v.dataset; const k = Math.min(1, v.parentElement.clientWidth / w || 1, maxH / h);
    v.style.height = `${h * k}px`; v.style.width = `${w * k}px`; v.firstElementChild.style.transform = `scale(${k})`;
  });
}
// 저장 공간을 지킨다: 오래된 풀이부터 지운다
export function trimInk(attempts, limit = 1200000) {
  let sum = 0;
  for (let i = attempts.length - 1; i >= 0; i--) for (const k of ['ink', 'ink2']) { const a = attempts[i]; if (a[k]) { sum += a[k].s.reduce((x, t) => x + t.length, 0); if (sum > limit) delete a[k]; } }
}

// zone: 문제 글과 그림이 든 상자. 그 위에 투명한 종이를 덮는다
export function mountInk(zone, { ink, onChange, signal }) {
  const cv = document.createElement('canvas'); cv.className = 'ink'; cv.setAttribute('aria-label', '풀이 쓰는 곳'); const space = document.createElement('div'); space.className = 'space';
  const bar = document.createElement('div'); bar.className = 'inkbar'; bar.setAttribute('role', 'toolbar'); bar.setAttribute('aria-label', '필기 도구');
  const tool1 = (t, name, ic, c = '') => `<button data-t="${t}" aria-label="${name}" title="${name}" ${c ? `style="color:${c}"` : ''}>${icon(ic)}</button>`;
  bar.innerHTML = tool1('k', '파란 펜', 'pen', COLORS.k) + tool1('r', '빨간 펜', 'pen', COLORS.r) + tool1('e', '지우개', 'rub') + tool1('undo', '되돌리기', 'undo') + tool1('clear', '모두 지우기', 'trash') + tool1('more', '종이 늘리기', 'more');
  zone.before(bar); zone.append(space, cv);
  const g = cv.getContext('2d'); let strokes = hasInk(ink) ? ink.s.map(unpack) : []; let tool = 'k'; let past = []; let cur = null; let pen = false; let grown = ink?.space || 0; let W = 0; let H = 0;
  if (ink?.space) space.style.minHeight = `${ink.space}px`;
  const line = (s) => { g.strokeStyle = COLORS[s.c]; g.stroke(new Path2D(curve(s.p))); };
  const draw = () => { g.clearRect(0, 0, W, H); strokes.forEach(line); };
  const fit = () => {
    const r = window.devicePixelRatio || 1; const w = zone.clientWidth; const h = zone.clientHeight; if (!w || (w === W && h === H)) return;
    W = w; H = h; cv.width = w * r; cv.height = h * r; cv.style.width = `${w}px`; cv.style.height = `${h}px`; g.setTransform(r, 0, 0, r, 0, 0); g.lineWidth = 2.6; g.lineCap = 'round'; g.lineJoin = 'round'; draw();
  };
  const save = () => {
    if (!strokes.length) { onChange(null); return; }
    // 쓴 곳까지만 잘라 남긴다. 복습노트에서 빈 종이 없이 크게 보인다
    let mx = 0; let my = 0; for (const s of strokes) for (let i = 0; i < s.p.length; i += 2) { mx = Math.max(mx, s.p[i]); my = Math.max(my, s.p[i + 1]); }
    const p = zone.querySelector('.prob'); onChange({ v: 2, w: Math.max(580, mx + 20), h: Math.max(p ? p.offsetTop + p.offsetHeight + 12 : 200, my + 20), ...(grown ? { space: grown } : {}), s: strokes.map(pack) });
  };
  const keep = () => { past.push([...strokes]); if (past.length > 50) past.shift(); };
  const at = (e) => { const r = cv.getBoundingClientRect(); const k = W / r.width || 1; return [Math.round(Math.min(W, Math.max(0, (e.clientX - r.left) * k))), Math.round(Math.min(H, Math.max(0, (e.clientY - r.top) * k)))]; }; // 줄여 보여 줄 때도 제자리에 써진다
  const rub = (x, y) => { const n = strokes.filter((s) => { for (let i = 0; i < s.p.length; i += 2) if (Math.hypot(s.p[i] - x, s.p[i + 1] - y) < 14) return false; return true; }); if (n.length !== strokes.length) { strokes = n; draw(); } };
  const pick = (t) => { tool = t; bar.querySelectorAll('[data-t]').forEach((b) => { if (['k', 'r', 'e'].includes(b.dataset.t)) b.setAttribute('aria-pressed', b.dataset.t === t); }); };
  cv.addEventListener('pointerdown', (e) => {
    pen = e.pointerType !== 'touch'; if (!pen || cur) return;
    e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch { /* 이미 끝난 터치 */ }
    keep(); const [x, y] = at(e); cur = { id: e.pointerId, c: tool === 'r' ? 'r' : 'k', p: [x, y], n: strokes.length };
    if (tool === 'e') rub(x, y); else { g.fillStyle = COLORS[cur.c]; g.beginPath(); g.arc(x, y, 1.3, 0, 7); g.fill(); }
  });
  cv.addEventListener('pointermove', (e) => {
    if (!cur || e.pointerId !== cur.id) return;
    const l = e.getCoalescedEvents?.() || []; for (const ev of l.length ? l : [e]) {
      const [x, y] = at(ev); if (tool === 'e') { rub(x, y); continue; }
      const px = cur.p.at(-2); const py = cur.p.at(-1); if (Math.hypot(x - px, y - py) < 2) continue;
      g.strokeStyle = COLORS[cur.c]; g.beginPath(); g.moveTo(px, py); g.lineTo(x, y); g.stroke(); cur.p.push(x, y);
    }
  });
  const end = (e) => {
    if (!cur || e.pointerId !== cur.id) return;
    if (tool === 'e') { if (strokes.length === cur.n) past.pop(); } else { strokes.push({ c: cur.c, p: cur.p }); draw(); }
    cur = null; save();
  };
  cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end);
  // 펜으로 쓸 때와 쓰는 동안 손바닥이 닿을 때는 화면이 밀리지 않게 한다
  for (const t of ['touchstart', 'touchmove']) cv.addEventListener(t, (e) => { if (cur || pen || [...e.touches].some((x) => x.touchType === 'stylus')) e.preventDefault(); }, { passive: false });
  bar.onclick = (e) => {
    const t = e.target.closest('[data-t]')?.dataset.t; if (!t) return;
    if (t === 'undo') { if (past.length) { strokes = past.pop(); draw(); save(); } } else if (t === 'clear') { if (strokes.length) { keep(); strokes = []; draw(); save(); } }
    else if (t === 'more') { grown = Math.min(1600, space.offsetHeight + 300); space.style.minHeight = `${grown}px`; fit(); if (strokes.length) save(); window.scrollBy({ top: 300, behavior: 'smooth' }); } else pick(t);
  };
  pick('k'); fit(); const ro = new ResizeObserver(fit); ro.observe(zone);
  const off = () => { ro.disconnect(); cv.remove(); space.remove(); bar.remove(); }; signal?.addEventListener('abort', () => ro.disconnect(), { once: true });
  off.pick = pick;
  return off;
}
