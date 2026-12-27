// 출석체크: 하루에 도장 하나. 이어서 온 날이 아니라 모두 더한 날을 세고, 10일마다 아빠 선물이 나온다
import { attended, giftsDue, isIn, GIFT_EVERY } from '../engine/attend.js';
import { addDays, ymd } from '../engine/scheduler.js';
import { $, $$, dateText, esc } from '../ui.js';
import { icon } from '../icons.js';
import { bean, owl } from './characters.js';
import { openDialog } from './ai.js';

export const GIFT = '아빠 선물 쿠폰';
export const box = `<svg class="giftbox" viewBox="0 0 100 100" aria-hidden="true"><rect x="16" y="46" width="68" height="44" rx="8" fill="#ff8f7a"/><rect x="43" y="46" width="14" height="44" fill="#ffe07a"/><g class="lid"><rect x="10" y="32" width="80" height="18" rx="7" fill="#ff7561"/><rect x="43" y="32" width="14" height="18" fill="#ffd24d"/><path d="M50 32C36 6 14 16 26 28c5 5 16 4 24 4 8 0 19 1 24-4 12-12-10-22-24 4Z" fill="none" stroke="#ffc42e" stroke-width="7" stroke-linejoin="round"/></g><circle cx="38" cy="66" r="3" fill="#4a2a24"/><circle cx="62" cy="66" r="3" fill="#4a2a24"/><path d="M45 71q5 5 10 0" stroke="#4a2a24" stroke-width="3" fill="none" stroke-linecap="round"/></svg>`;
const stamp = (n, more = '') => `<i class="stamp k${n % 4} ${more}">${n % 5 === 4 ? owl : bean}</i>`;
let month = null; // 보고 있는 달

export default function attend(root, app) {
  const s = app.state; const day = ymd(); const list = attended(s.days, day); const n = list.length; const here = isIn(s.days, day, day);
  // 선물을 열기 전에는 다 찬 도장판을 그대로 보여 준다
  const wait = giftsDue(n).find((k) => !s.gifts[k]); const end = wait || (Math.floor(n / GIFT_EVERY) + 1) * GIFT_EVERY; const first = end - GIFT_EVERY;
  const left = end - n; month ??= day.slice(0, 7); const [y, m] = month.split('-').map(Number); const days = new Date(y, m, 0).getDate(); const lead = new Date(y, m - 1, 1).getDay(); const gifts = giftsDue(n).filter((k) => s.gifts[k]).reverse();
  root.innerHTML = `<h1 class="page">출석체크</h1><div class="attend">
    <section class="card stampcard"><div class="th"><b>${first + 1}~${end}일 도장판</b><small>모두 ${n}일 출석했어요</small></div>
      <ol>${Array.from({ length: GIFT_EVERY }, (_, i) => { const k = first + i + 1; const on = k <= n; const last = k === end; return `<li class="${on ? 'on' : ''} ${last ? 'gift' : ''}" data-k="${k}" aria-label="${k}일 ${last ? '선물' : on ? '출석' : '빈칸'}">${last ? box : on ? stamp(k) : `<span>${k}</span>`}</li>`; }).join('')}</ol>
      ${wait ? '<button class="primary" id="giftopen">선물 상자 열기</button>' : here ? `<p class="came">오늘 도장을 찍었어요. 선물까지 ${left}일 남았어요!</p>` : '<button class="primary" id="stamp">오늘 도장 찍기</button>'}
      ${wait && !here ? '<button id="stamp">오늘 도장 찍기</button>' : ''}</section>
    <section class="card cal"><div class="th"><button id="pm" aria-label="지난달">${icon('back')}</button><b>${y}년 ${m}월</b><button id="nm" aria-label="다음 달" ${month >= day.slice(0, 7) ? 'disabled' : ''}>${icon('next')}</button></div>
      <div class="grid">${[...'일월화수목금토'].map((w) => `<small>${w}</small>`).join('')}${'<span></span>'.repeat(lead)}${Array.from({ length: days }, (_, i) => { const d = `${month}-${String(i + 1).padStart(2, '0')}`; const k = list.indexOf(d) + 1; return `<span class="${d === day ? 'now' : ''}" ${k ? `aria-label="${i + 1}일 출석"` : ''}>${k ? `${stamp(k)}${s.days[d]?.done ? '<em aria-label="할 일도 끝낸 날">★</em>' : ''}` : i + 1}</span>`; }).join('')}</div><p class="tip">★ 오늘 할 일까지 끝낸 날</p></section>
    ${gifts.length ? `<section class="card coupons"><h2>받은 선물</h2><ul>${gifts.map((k) => { const g = s.gifts[k]; return `<li class="${g.got ? 'got' : ''}">${box}<div><b>${esc(g.name)}</b><small>출석 ${k}일 선물 · ${dateText(g.day)}에 열었어요</small></div><button data-got="${k}" aria-pressed="${!!g.got}">${g.got ? '선물 받았어요' : '아직 못 받았어요'}</button></li>`; }).join('')}</ul></section>` : ''}</div>`;
  if ($('#stamp', root)) $('#stamp', root).onclick = () => {
    s.days[day] = { ...s.days[day], in: true }; month = day.slice(0, 7); app.save(); app.render();
    $(`.stampcard [data-k="${n + 1}"]`)?.classList.add('pop'); $('.cal .now')?.classList.add('pop');
  };
  if ($('#giftopen', root)) $('#giftopen', root).onclick = () => {
    const name = s.settings.gift?.trim() || GIFT; s.gifts[wait] = { day, name }; app.save(); app.render();
    openDialog(`<div class="giftshow">${Array.from({ length: 14 }, (_, i) => `<i style="--x:${(i * 37) % 100}%;--d:${(i % 7) * 0.12}s;--c:${['#ff8f7a', '#ffd24d', '#86d56b', '#8fc2ff'][i % 4]}"></i>`).join('')}<div class="pair">${bean}${box}</div><h2>출석 ${wait}일 선물이 나왔어요!</h2><p class="giftname">${esc(name)}</p><p>아빠에게 이 화면을 보여 주세요.</p></div>`, (d) => d.classList.add('giftdialog'), '좋아요!');
  };
  $$('[data-got]', root).forEach((b) => { b.onclick = () => { const g = s.gifts[b.dataset.got]; g.got = !g.got; app.save(); const top = scrollY; app.render(); scrollTo(0, top); }; });
  $('#pm', root).onclick = () => { month = addDays(`${month}-01`, -1).slice(0, 7); app.render(); };
  $('#nm', root).onclick = () => { month = addDays(`${month}-28`, 5).slice(0, 7); app.render(); };
}
