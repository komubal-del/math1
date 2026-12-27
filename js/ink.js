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
// 획마다 차지하는 위아래 자리. 긴 풀이를 여러 장으로 나눌 때 획을 자르지 않으려고 쓴다
export const inkSpans = (ink) => ink.s.map((t) => { const y = unpack(t).p.filter((_, i) => i % 2); return [Math.min(...y), Math.max(...y)]; });
export function fitInk(root, maxH = Infinity) {
  root.querySelectorAll('.inkview').forEach((v) => {
    const { w, h } = v.dataset; const k = Math.min(1, (v.parentElement.clientWidth - 2) / w || 1, maxH / h);
    v.style.height = `${h * k}px`; v.style.width = `${w * k}px`; v.firstElementChild.style.transform = `scale(${k})`;
  });
}
// 화면을 돌려 자리가 좁아지거나 넓어지면 다시 맞춘다. 화면을 떠나면 멈춘다
export function watchInk(root, signal, maxH) {
  fitInk(root, maxH); const ro = new ResizeObserver(() => fitInk(root, maxH)); ro.observe(root); signal.addEventListener('abort', () => ro.disconnect(), { once: true });
}
// 저장 공간을 지킨다: 오래된 풀이부터 지운다
export function trimInk(attempts, limit = 1200000) {
  let sum = 0;
  for (let i = attempts.length - 1; i >= 0; i--) for (const k of ['ink', 'ink2']) { const a = attempts[i]; if (a[k]) { sum += a[k].s.reduce((x, t) => x + t.length, 0); if (sum > limit) delete a[k]; } }
}

// ---- 좌표와 이력. 화면 없이 시험할 수 있게 따로 둔다 ----
// 종이 좌표: 배율과 회전에 상관없이 늘 같은 자리. 화면 좌표: 지금 보이는 자리. rect는 화면에 보이는 종이, k는 배율
export const toSheet = ([x, y], rect, k) => [(x - rect.left) / k, (y - rect.top) / k];
export const toScreen = ([x, y], rect, k) => [x * k + rect.left, y * k + rect.top];
export const PAPER = 580; // 문제 폭 540과 양쪽 여백
export const MIN_K = 0.75; // 이보다 작게 줄이면 글씨를 읽기 어렵다. 더 넓은 종이는 옆으로 밀어서 본다
export const extent = (strokes) => { let x = 0; let y = 0; for (const { p } of strokes) for (let i = 0; i < p.length; i += 2) { x = Math.max(x, p[i]); y = Math.max(y, p[i + 1]); } return { x, y }; };
// 보이는 폭에 맞춘 종이 폭과 배율. 가장 오른쪽 획까지 종이에 담는다
export function sheetSize(avail, right = 0) { const w = Math.max(PAPER, Math.floor(avail), right > avail ? Math.ceil(right) + 20 : 0); return { w, k: Math.max(MIN_K, Math.min(1, avail / w)) }; }
const toSeg = (x, y, ax, ay, bx, by) => { const dx = bx - ax; const dy = by - ay; const l = dx * dx + dy * dy; const t = l ? Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / l)) : 0; return Math.hypot(x - ax - t * dx, y - ay - t * dy); };
const side = (ax, ay, bx, by, cx, cy) => Math.sign((bx - ax) * (cy - ay) - (by - ay) * (cx - ax));
// 지우개가 a에서 b로 움직이는 동안 획에 닿았는지. 점과 점 사이의 선까지 본다
export function touches(p, [ax, ay], [bx, by], r) {
  if (p.length < 4) return toSeg(p[0], p[1], ax, ay, bx, by) <= r;
  for (let i = 0; i + 3 < p.length; i += 2) {
    const [x1, y1, x2, y2] = [p[i], p[i + 1], p[i + 2], p[i + 3]];
    if (Math.min(toSeg(ax, ay, x1, y1, x2, y2), toSeg(bx, by, x1, y1, x2, y2), toSeg(x1, y1, ax, ay, bx, by), toSeg(x2, y2, ax, ay, bx, by)) <= r) return true;
    if (side(ax, ay, bx, by, x1, y1) * side(ax, ay, bx, by, x2, y2) < 0 && side(x1, y1, x2, y2, ax, ay) * side(x1, y1, x2, y2, bx, by) < 0) return true;
  }
  return false;
}
// 되돌리기와 다시 실행. 새로 쓰면 다시 실행할 것은 비운다
export function makeHistory(limit = 50) {
  let past = []; let future = [];
  return {
    add(before) { past.push(before); if (past.length > limit) past.shift(); future = []; },
    undo(now) { if (!past.length) return null; future.push(now); return past.pop(); },
    redo(now) { if (!future.length) return null; past.push(now); return future.pop(); },
    get canUndo() { return past.length > 0; }, get canRedo() { return future.length > 0; },
  };
}
const RUB = 14; const GROW = 300; const GROW_MAX = 1600; const calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches;

// 문제에 쓰는 글꼴. 받지 못하면(실패하거나 15초가 넘으면) 기본 글꼴로 쓰게 한다
const FONTS = [400, 600, 700].map((w) => `${w} 20px Plex`);
const fontsIn = () => { try { return !document.fonts || FONTS.every((f) => document.fonts.check(f, '가7x')); } catch { return true; } };
const fontsReady = () => Promise.race([Promise.allSettled(FONTS.map((f) => document.fonts.load(f, '가7x'))), new Promise((r) => setTimeout(r, 15000))]);

function askClear(signal, marks, red, yes) {
  const d = document.createElement('dialog'); d.className = 'askclear'; d.setAttribute('aria-labelledby', 'askt');
  d.innerHTML = `<h2 id="askt">${red ? '빨간 글씨와 표시를 모두 지울까요?' : marks ? '검사하며 쓴 표시만 모두 지울까요?' : '필기만 모두 지울까요?'}</h2><p>${red ? '<b>풀 때 쓴 빨간 글씨도 지워져요.</b> ' : ''}${marks ? '풀 때 쓴 파란 글씨는' : '쓴 답은'} 그대로 남아요. 지운 뒤에도 되돌리기로 살릴 수 있어요.</p><div class="row"><button data-no autofocus>취소</button><button data-yes class="danger">${marks ? '표시' : '필기'} 지우기</button></div>`;
  document.body.append(d); d.querySelector('[data-no]').onclick = () => d.close(); d.querySelector('[data-yes]').onclick = () => { d.close(); yes(); };
  d.addEventListener('close', () => d.remove()); signal?.addEventListener('abort', () => d.close(), { once: true }); d.showModal();
}

// zone: 문제 글과 그림이 든 종이. .desk 안에 있어야 한다. 그 위에 투명한 캔버스를 덮는다
// full(): 답 칸을 접었을 때 종이가 쓸 수 있는 폭, minH(): 종이의 최소 높이, bottom(): 화면 아래에서 가려진 높이
// keep: 이미 쓴 파란 글씨는 지우개와 모두 지우기로 지워지지 않게 지킨다. 풀이를 검사할 때 쓴다
export function mountInk(zone, { ink, onChange, signal, full, minH = () => 340, bottom = () => 0, keep = false }) {
  const el = (tag, cls) => { const e = document.createElement(tag); e.className = cls; return e; };
  const cv = el('canvas', 'ink'); cv.setAttribute('aria-label', '풀이 쓰는 곳'); const space = el('div', 'space'); const ring = el('i', 'rubring'); ring.hidden = true; ring.style.width = ring.style.height = `${RUB * 2}px`;
  const box = el('div', 'sheetbox'); const frame = el('div', 'sheetfit'); const bar = el('div', 'inkbar'); bar.setAttribute('role', 'toolbar'); bar.setAttribute('aria-label', '필기 도구');
  const TOOLS = [['k', '파란 펜', 'pen', COLORS.k], ['r', '빨간 펜', 'pen', COLORS.r], ['e', '지우개', 'rub'], ['undo', '되돌리기', 'undo'], ['redo', '다시 실행', 'redo'], ['clear', '필기 모두 지우기', 'trash'], ['more', '종이 늘리기', 'more']];
  bar.innerHTML = `${TOOLS.map(([t, name, ic, c]) => `<button data-t="${t}" aria-label="${name}" title="${name}" ${c ? `style="color:${c}"` : ''}>${icon(ic)}<span>${name}</span></button>`).join('')}<button data-t="etc" aria-label="도구 더보기" title="도구 더보기" aria-expanded="false" aria-controls="inketc" hidden>${icon('dots')}</button><div id="inketc" class="inketc" hidden></div>`;
  const btn = Object.fromEntries([...bar.querySelectorAll('[data-t]')].map((b) => [b.dataset.t, b])); const etc = bar.querySelector('.inketc');
  zone.replaceWith(bar, box); box.append(frame); frame.append(zone); zone.append(space, cv, ring);
  const g = cv.getContext('2d'); let strokes = hasInk(ink) ? ink.s.map((t) => { const s = unpack(t); return { ...s, t, fixed: keep && s.c === 'k' }; }) : []; const hist = makeHistory(); let tool = 'k'; let cur = null; let grown = ink?.space || 0; let W = 0; let H = 0; let K = 1; let R = 0;
  if (grown) space.style.minHeight = `${grown}px`;
  const hadRed = strokes.some((s) => s.c === 'r'); // 열 때 이미 있던 빨간 글씨. 풀 때 썼는지 검사할 때 썼는지는 기록에 없다
  // 글꼴이 바뀌는 동안 쓰면 글자가 움직여 밑줄이 어긋난다. 글꼴이 자리 잡은 뒤부터 쓴다
  let ready = fontsIn(); const wait = el('p', 'inkwait'); wait.setAttribute('role', 'status');
  if (!ready) { wait.textContent = '글씨 쓸 준비를 하고 있어요. 잠깐만 기다려 주세요.'; zone.append(wait); fontsReady().then(() => { ready = true; wait.remove(); if (!signal?.aborted) layout(); }); }
  const line = (s) => { g.strokeStyle = COLORS[s.c]; g.stroke(new Path2D(curve(s.p))); };
  const draw = () => { g.clearRect(0, 0, W, H); strokes.forEach(line); };
  // 종이, 문제, 격자, 획이 한 상자 안에서 같은 배율로 움직인다. 저장된 좌표는 바꾸지 않는다
  const layout = () => {
    if (cur) return; const avail = full ? full() - bar.offsetWidth - 6 : box.clientWidth; if (avail < 60) return;
    const far = extent(strokes); const s = sheetSize(avail, far.x); K = s.k;
    zone.style.width = `${s.w}px`; zone.style.minHeight = `${Math.ceil(Math.max(minH() / K, far.y + 80))}px`; zone.style.transform = K < 1 ? `scale(${K})` : '';
    const h = zone.offsetHeight; frame.style.width = `${s.w * K}px`; frame.style.height = `${h * K}px`;
    const r = Math.min(window.devicePixelRatio || 1, Math.sqrt(16e6 / (s.w * h))); // 해상도에만 쓴다. 아이패드가 그릴 수 있는 크기를 넘지 않는다
    if (s.w !== W || h !== H || r !== R) { W = s.w; H = h; R = r; cv.width = Math.round(W * r); cv.height = Math.round(H * r); cv.style.width = `${W}px`; cv.style.height = `${H}px`; g.setTransform(r, 0, 0, r, 0, 0); g.lineWidth = 2.6; g.lineCap = 'round'; g.lineJoin = 'round'; draw(); }
    tools();
  };
  // 낮은 화면에서는 보조 도구부터 더보기로 옮긴다
  const tools = () => {
    const room = box.closest('dialog') ? 999 : innerHeight - bottom() - (box.getBoundingClientRect().top + scrollY) - 12; const each = 52; const fits = Math.max(4, Math.floor(room / each)); const n = TOOLS.length <= fits ? TOOLS.length : fits - 1;
    if (Number(bar.dataset.n) !== n) { bar.dataset.n = n; openEtc(false); TOOLS.forEach(([t], i) => { if (i < n) bar.insertBefore(btn[t], btn.etc); else etc.append(btn[t]); }); btn.etc.hidden = n === TOOLS.length; }
    btn.undo.disabled = !hist.canUndo; btn.redo.disabled = !hist.canRedo; btn.clear.disabled = strokes.every((s) => s.fixed); btn.more.disabled = space.offsetHeight >= GROW_MAX;
  };
  const openEtc = (on) => { etc.hidden = !on; btn.etc.setAttribute('aria-expanded', on); };
  const save = () => {
    tools(); if (!strokes.length) { onChange(null); return; }
    // 쓴 곳까지만 잘라 남긴다. 복습노트에서 빈 종이 없이 크게 보인다
    const far = extent(strokes); const p = zone.querySelector('.prob');
    onChange({ v: 2, w: Math.max(PAPER, far.x + 20), h: Math.max(p ? p.offsetTop + p.offsetHeight + 12 : 200, far.y + 20), ...(grown ? { space: grown } : {}), s: strokes.map((s) => (s.t ??= pack(s))) });
  };
  const change = (next) => { if (!next) return; strokes = next; layout(); draw(); save(); };
  const at = (e) => { const r = cv.getBoundingClientRect(); const [x, y] = toSheet([e.clientX, e.clientY], r, r.width / W || 1); return [Math.round(Math.min(W, Math.max(0, x))), Math.round(Math.min(H, Math.max(0, y)))]; };
  const rub = (a, b) => { const n = strokes.filter((s) => s.fixed || !touches(s.p, a, b, RUB)); if (n.length !== strokes.length) { strokes = n; draw(); } };
  const showRing = (p) => { ring.hidden = !p; if (p) ring.style.transform = `translate(${p[0] - RUB}px,${p[1] - RUB}px)`; };
  const pick = (t) => { tool = t; showRing(null); for (const k of ['k', 'r', 'e']) btn[k].setAttribute('aria-pressed', k === t); };
  cv.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'touch' || cur || e.button > 0 || !ready) return;
    e.preventDefault(); openEtc(false); const p = at(e); cur = { id: e.pointerId, tool, before: strokes, c: tool === 'r' ? 'r' : 'k', p, last: p };
    try { cv.setPointerCapture(e.pointerId); } catch { /* 이미 끝난 터치 */ }
    if (tool === 'e') { showRing(p); rub(p, p); } else { cur.p = [...p]; g.fillStyle = COLORS[cur.c]; g.beginPath(); g.arc(p[0], p[1], 1.3, 0, 7); g.fill(); }
  });
  cv.addEventListener('pointermove', (e) => {
    if (!cur) { if (tool === 'e' && e.pointerType !== 'touch') showRing(at(e)); return; }
    if (e.pointerId !== cur.id) return;
    const l = e.getCoalescedEvents?.() || []; for (const ev of l.length ? l : [e]) {
      const p = at(ev); if (cur.tool === 'e') { showRing(p); rub(cur.last, p); cur.last = p; continue; }
      const px = cur.p.at(-2); const py = cur.p.at(-1); if (Math.hypot(p[0] - px, p[1] - py) < 2) continue;
      g.strokeStyle = COLORS[cur.c]; g.beginPath(); g.moveTo(px, py); g.lineTo(p[0], p[1]); g.stroke(); cur.p.push(...p);
    }
  });
  // 떼기, 취소, 포인터를 잃음이 잇달아 와도 한 번만 마무리한다. 취소되어도 쓴 데까지는 남긴다
  const end = (e) => {
    if (!cur || e.pointerId !== cur.id) return; const c = cur; cur = null;
    if (c.tool === 'e') { showRing(null); if (strokes === c.before) return; } else { strokes = [...strokes, { c: c.c, p: c.p }]; draw(); }
    hist.add(c.before); save(); layout();
  };
  for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) cv.addEventListener(t, end);
  cv.addEventListener('pointerleave', () => { if (!cur) showRing(null); });
  // 펜이 닿아 있는 동안만 화면이 밀리지 않게 한다. 펜을 떼면 손가락으로 바로 밀 수 있다
  for (const t of ['touchstart', 'touchmove']) cv.addEventListener(t, (e) => { if (cur || [...e.touches].some((x) => x.touchType === 'stylus')) e.preventDefault(); }, { passive: false });
  bar.onclick = (e) => {
    const t = e.target.closest('[data-t]')?.dataset.t; if (!t || cur) return; // 쓰는 동안 손바닥이 도구에 닿아도 바뀌지 않는다
    if (t === 'etc') { openEtc(etc.hidden); return; }
    if (t === 'undo') change(hist.undo(strokes)); else if (t === 'redo') change(hist.redo(strokes));
    else if (t === 'clear') askClear(signal, keep, keep && hadRed && strokes.some((s) => s.c === 'r'), () => { hist.add(strokes); change(strokes.filter((s) => s.fixed)); });
    else if (t === 'more') {
      const now = space.offsetHeight; if (now >= GROW_MAX) return; const was = H; grown = Math.min(GROW_MAX, now + GROW); space.style.minHeight = `${grown}px`; layout(); if (strokes.length) save();
      const by = (H - was) * K; if (by > 0) (zone.closest('dialog') || window).scrollBy({ top: by, behavior: calm() ? 'auto' : 'smooth' });
    } else pick(t);
    if (['clear', 'more'].includes(t)) openEtc(false);
  };
  pick('k'); layout(); const ro = new ResizeObserver(layout); ro.observe(box); ro.observe(zone); window.addEventListener('resize', layout, { signal });
  signal?.addEventListener('abort', () => ro.disconnect(), { once: true });
  return { pick, layout, busy: () => !!cur };
}
