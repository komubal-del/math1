// 문제와 손글씨 풀이를 흰 종이 그림(PNG)으로 만든다. 인터넷으로 보내지 않고 기기 안에서만 그린다.
// 앱이 배치한 글자, 분수, 그림, 획의 자리를 그대로 읽어 그리므로 화면과 어긋나지 않는다
const SCALE = 2; const TALL = 1500; const LAP = 70; const PAD = 24;

// 긴 풀이를 나눌 자리. 획이 지나지 않는 줄 사이에서 자르고, 그런 곳이 없으면 조금 겹쳐서 자른다
export function cuts(height, spans, tall = TALL) {
  const out = []; let from = 0;
  while (height - from > tall * 1.2) { // 조금 넘치는 것은 한 장에 담는다
    let at = 0; for (let y = from + tall; y > from + tall * 0.6; y -= 4) if (!spans.some(([a, b]) => a < y + 3 && b > y - 3)) { at = y; break; }
    if (at) { out.push([from, at]); from = at; } else { out.push([from, from + tall]); from += tall - LAP; }
  }
  out.push([from, height]); return out;
}
const PAINT = ['fill', 'stroke', 'stroke-width', 'stroke-dasharray', 'stroke-linecap', 'stroke-linejoin', 'opacity', 'fill-opacity', 'stroke-opacity'];
const clear = (c) => !c || c === 'transparent' || /, 0\)$/.test(c);
async function svgImage(svg, box) {
  const copy = svg.cloneNode(true); const a = [svg, ...svg.querySelectorAll('*')]; const b = [copy, ...copy.querySelectorAll('*')];
  a.forEach((e, i) => { const s = getComputedStyle(e); b[i].setAttribute('style', PAINT.map((p) => `${p}:${s.getPropertyValue(p)}`).join(';')); });
  copy.querySelectorAll('text').forEach((t) => t.remove()); // 글자는 앱 글꼴로 따로 쓴다
  copy.setAttribute('xmlns', 'http://www.w3.org/2000/svg'); copy.setAttribute('width', box.width * SCALE); copy.setAttribute('height', box.height * SCALE);
  if (!copy.getAttribute('viewBox')) copy.setAttribute('viewBox', `0 0 ${box.width} ${box.height}`);
  const img = new Image(); img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(copy))}`; await img.decode(); return img;
}
const fontOf = (s) => `${s.fontStyle === 'italic' ? 'italic ' : ''}${s.fontWeight} ${s.fontSize} ${s.fontFamily}`;
// 화면에 놓인 상자 하나를 그대로 옮겨 그린다. 모눈 배경은 빼고 단색 바탕만 칠한다
async function paint(root, g) {
  const o = root.getBoundingClientRect(); const rel = (r) => ({ x: r.left - o.left, y: r.top - o.top, width: r.width, height: r.height });
  for (const e of root.querySelectorAll('*')) {
    if (e.closest('svg')) {
      if (e.tagName !== 'svg') continue;
      const b = rel(e.getBoundingClientRect()); g.drawImage(await svgImage(e, b), b.x, b.y, b.width, b.height);
      for (const t of e.querySelectorAll('text')) {
        if (!t.textContent) continue; const s = getComputedStyle(t); const m = t.getScreenCTM(); g.save(); g.transform(m.a, m.b, m.c, m.d, m.e - o.left, m.f - o.top);
        g.font = fontOf(s); g.fillStyle = s.fill; g.globalAlpha = Number(s.opacity); g.textBaseline = /middle|central/.test(s.dominantBaseline) ? 'middle' : 'alphabetic';
        g.textAlign = { middle: 'center', end: 'right' }[s.textAnchor] || 'left'; g.fillText(t.textContent, t.x.baseVal[0]?.value || 0, t.y.baseVal[0]?.value || 0); g.restore();
      }
      continue;
    }
    const s = getComputedStyle(e); const b = rel(e.getBoundingClientRect());
    if (!clear(s.backgroundColor)) { g.fillStyle = s.backgroundColor; g.fillRect(b.x, b.y, b.width, b.height); }
    const line = parseFloat(s.borderBottomWidth); if (line && s.borderBottomStyle !== 'none' && e.closest('.frac')) { g.fillStyle = s.borderBottomColor; g.fillRect(b.x, b.y + b.height - line, b.width, line); }
  }
  const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); const r = document.createRange();
  for (let n = walk.nextNode(); n; n = walk.nextNode()) {
    if (!n.data.trim() || n.parentElement.closest('svg')) continue;
    const s = getComputedStyle(n.parentElement); g.font = fontOf(s); g.fillStyle = s.color; g.textBaseline = 'alphabetic'; g.textAlign = 'left';
    const m = g.measureText('가'); const up = m.fontBoundingBoxAscent; const all = up + m.fontBoundingBoxDescent;
    // 줄이 바뀌는 곳마다 끊어서 그 줄의 자리에 쓴다
    const spaced = !!parseFloat(s.letterSpacing); // 자간이 있으면 한 글자씩 제자리에 쓴다
    let run = ''; let at = null; const put = () => { if (run.trim()) g.fillText(run, at.x, at.y + (at.height * up) / all); run = ''; at = null; };
    let i = 0; for (const c of n.data) { r.setStart(n, i); i += c.length; r.setEnd(n, i); const q = r.getClientRects()[0]; if (!q || !q.width) continue; const b = rel(q); if (at && (Math.abs(b.y - at.y) > 3 || spaced)) put(); at ??= b; run += c === '\n' ? ' ' : c; }
    put();
  }
}
// html: .inkpage 등 앱과 같은 마크업. note: 그림 위에 함께 넣는 짧은 부탁. foot: 보기와 낸 답
export async function makeImages({ html, note, foot = '', spans = [] }) {
  const box = document.createElement('div'); box.className = 'shotpage'; box.setAttribute('aria-hidden', 'true'); box.innerHTML = `<div class="shotbody">${html}${foot ? `<div class="shotfoot">${foot}</div>` : ''}</div><div class="shothead"><p></p></div>`; document.body.append(box);
  try {
    await Promise.all([400, 600, 700].map((w) => document.fonts.load(`${w} 20px Plex`, '가7x'))); await document.fonts.ready;
    const body = box.firstElementChild; const head = box.lastElementChild; const w = Math.ceil(body.offsetWidth); const h = Math.ceil(body.offsetHeight); head.style.width = `${w}px`;
    // 문제, 그림, 보기 글은 자르지 않는다
    const top = body.getBoundingClientRect().top; const keep = [...body.querySelectorAll('.prob,.shotfoot')].map((e) => { const r = e.getBoundingClientRect(); return [r.top - top, r.bottom - top]; });
    const parts = cuts(h, [...spans, ...keep]); const out = [];
    for (const [i, [a, b]] of parts.entries()) {
      head.firstElementChild.textContent = `${parts.length > 1 ? `[${i + 1}/${parts.length}장] ` : ''}${note}`; const hh = Math.ceil(head.offsetHeight);
      const cv = document.createElement('canvas'); const H = hh + (b - a) + PAD; cv.width = w * SCALE; cv.height = Math.ceil(H * SCALE); const g = cv.getContext('2d'); if (!g) throw new Error('그림을 만들 수 없어요');
      g.scale(SCALE, SCALE); g.fillStyle = '#fff'; g.fillRect(0, 0, w, H);
      g.fillStyle = '#eef3fd'; g.fillRect(0, 0, w, hh); await paint(head, g);
      g.save(); g.beginPath(); g.rect(0, hh, w, b - a); g.clip(); g.translate(0, hh - a); await paint(body, g); g.restore();
      const blob = await new Promise((r) => cv.toBlob(r, 'image/png')); cv.width = 0; cv.height = 0; if (!blob) throw new Error('그림을 만들 수 없어요');
      out.push(new File([blob], parts.length > 1 ? `math-${i + 1}of${parts.length}.png` : 'math.png', { type: 'image/png' }));
    }
    return out;
  } finally { box.remove(); }
}
export const canShare = (files) => { try { return !!navigator.share && !!navigator.canShare?.({ files }); } catch { return false; } };
// 공유창 결과: done 창에서 고르고 나옴, cancel 취소, fail 열지 못함. 보냈는지는 알 수 없다
export async function shareFiles(files) { try { await navigator.share({ files }); return 'done'; } catch (e) { return e?.name === 'AbortError' ? 'cancel' : 'fail'; } }
export function saveFiles(files) {
  for (const f of files) { const url = URL.createObjectURL(f); const a = document.createElement('a'); a.href = url; a.download = f.name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 30000); }
}
