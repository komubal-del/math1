// 설명에 쓰는 그림. 모두 문자열 HTML을 돌려준다.
import { fmt } from '../ui.js';
const box = (inner, cap = '') => `<figure class="vis">${inner}${cap ? `<figcaption>${fmt(cap)}</figcaption>` : ''}</figure>`;

export const dots = (list, cap) => box(`<div class="dotsets">${list.map(([r, c]) => `<div><div class="dotset" style="grid-template-columns:repeat(${c},1fr);width:${c * 24}px">${'<i></i>'.repeat(r * c)}</div><b>${r}×${c}</b></div>`).join('')}</div>`, cap);
export const table = (head, rows, cap) => box(`<div class="scroll"><table class="vt"><thead><tr>${head.map((h) => `<th>${fmt(h)}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c, i) => (i ? `<td>${fmt(c)}</td>` : `<th>${fmt(c)}</th>`)).join('')}</tr>`).join('')}</tbody></table></div>`, cap);
export const flow = (items, cap) => box(`<div class="flow">${items.map((x) => `<span>${fmt(x)}</span>`).join('<em>→</em>')}</div>`, cap);
export const powerParts = () => box('<div class="pp"><span class="base">2<small>밑: 곱하는 수</small></span><span class="exp">3<small>지수: 곱한 횟수</small></span><span class="eq">= 2×2×2 = 8</span></div>', '“2의 세제곱”이라고 읽어요.');
// 나눗셈 사다리: [[2,60],[2,30],[3,15],[null,5]]
export const ladder = (rows, cap) => box(`<div class="ladder">${rows.map(([p, n]) => `<div><b>${p ?? ''}</b><span class="${p ? '' : 'last'}">${n}</span></div>`).join('')}</div>`, cap);
// 나무 그림: {n, k:[왼쪽, 오른쪽]} — 소수는 동그라미
export function tree(root, cap) {
  const nodes = []; const lines = [];
  const walk = (t, x, y, w) => {
    nodes.push([t.n, x, y, !t.k]);
    t.k?.forEach((c, i) => { const cx = x + (i ? w : -w); lines.push([x, y + 16, cx, y + 54]); walk(c, cx, y + 70, w * 0.6); });
  };
  walk(root, 150, 24, 62);
  const h = Math.max(...nodes.map((n) => n[2])) + 28;
  return box(`<svg viewBox="0 0 300 ${h}" width="300" role="img" aria-label="${root.n}을 소수가 나올 때까지 쪼갠 그림">${lines.map((l) => `<line x1="${l[0]}" y1="${l[1]}" x2="${l[2]}" y2="${l[3]}"/>`).join('')}${nodes.map(([n, x, y, p]) => `${p ? `<circle cx="${x}" cy="${y}" r="19"/>` : ''}<text x="${x}" y="${y + 7}" class="${p ? 'p' : ''}">${n}</text>`).join('')}</svg>`, cap);
}
export const sieve = () => box(`<div class="sieve" data-sieve>${Array.from({ length: 50 }, (_, i) => `<span data-n="${i + 1}">${i + 1}</span>`).join('')}</div>
  <div class="row sievebtn">${[[1, '1 지우기'], [2, '2의 배수'], [3, '3의 배수'], [5, '5의 배수'], [7, '7의 배수']].map(([n, t]) => `<button type="button" data-cross="${n}">${t}</button>`).join('')}</div>`, '왼쪽 버튼부터 차례로 눌러 보세요. 2, 3, 5, 7 자신은 지우지 않아요.');
