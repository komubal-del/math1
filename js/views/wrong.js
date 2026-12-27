import { topicById, genById, makeQuestion, units } from '../content/index.js';
import { newSeed } from '../engine/rng.js';
import { ymd } from '../engine/scheduler.js';
import { fitInk, hasInk, inkHtml } from '../ink.js';
import { $, $$, dateText, esc, fmt } from '../ui.js';
import { askReview, figHtml, openSummary } from './question.js';
import { RETRY } from './learn.js';

// 그림은 저장하지 않고 같은 숫자로 다시 그린다
const drawn = (a) => { if (a.seed === undefined || !genById[a.gen]) return a; const q = makeQuestion(a.gen, a.seed); return q.text === a.text ? { ...a, fig: q.fig, alt: q.alt } : a; };
export const problem = (a) => `${fmt(a.text)}${figHtml(a.fig)}${a.options ? `<br><span class="tip">${a.options.map((o, i) => `${i + 1}) ${fmt(o)}`).join('　')}</span>` : ''}`;
let all = false; let unit = 0; let shown = 10; let from = null; // 고른 거르개와 펼친 개수
export default function wrong(root, app) {
  const { attempts, reviews } = app.state; const dad = app.user === 'dad'; const day = ymd();
  const every = attempts.map((a, i) => [a, i]).filter(([a]) => a.text).reverse();
  if (from !== app.user) { from = app.user; unit = 0; shown = 10; }
  const open = every.filter(([a]) => !a.resolved); const no = (a) => topicById[a.topic]?.unitNo; const base = all ? every : open; const has = units.filter((u) => base.some(([a]) => no(a) === u.no)); if (!has.some((u) => u.no === unit)) unit = 0;
  const rows = unit ? base.filter(([a]) => no(a) === unit) : base; const list = rows.slice(0, shown);
  root.innerHTML = `<h1 class="page">${dad ? '틀린 문제' : '틀린 문제 다시 보기'}</h1>
    <p class="lead">${dad ? '아이가 쓴 답과 풀이예요. 다시 풀어 도움 없이 맞히면 해결로 바뀌어요.' : '내 답과 풀이를 비교하고, 혼자 다시 풀어 보세요. 도움 없이 맞히면 해결한 문제가 돼요.'}</p>
    <div class="chips"><button data-f="0" aria-pressed="${!all}">아직 남은 문제 ${open.length}</button><button data-f="1" aria-pressed="${all}">전체 ${every.length}</button></div>
    ${has.length > 1 ? `<div class="chips small" role="group" aria-label="단원"><button data-u="0" aria-pressed="${!unit}">모든 단원</button>${has.map((u) => `<button data-u="${u.no}" aria-pressed="${unit === u.no}">${u.no}단원 ${base.filter(([a]) => no(a) === u.no).length}</button>`).join('')}</div>` : ''}
    ${list.map(([a, i]) => `<article class="card item"><p class="meta"><b>${esc(topicById[a.topic] ? `${topicById[a.topic].unit} · ${topicById[a.topic].name}` : '')}${a.resolved ? ' · 해결했어요' : ''}</b><span>${dateText(a.day)}${reviews[a.gen] ? ` · ${reviews[a.gen].due <= day ? '오늘' : dateText(reviews[a.gen].due)} 복습` : ''}</span></p>
      <div class="exq">${problem(drawn(a))}</div><details data-ink="${i}"><summary>${dad ? '아이 답' : '내 답'}과 풀이 보기${hasInk(a.ink) ? ' (손으로 쓴 풀이 있음)' : ''}</summary><div class="inkslot"></div><p><b>내가 쓴 답</b> ${a.tried.map(fmt).join(' / ')}</p><p>${fmt(a.solution)}</p><p><b>답</b> ${fmt(a.answer)}</p></details>
      <div class="row">${genById[a.gen] && !dad ? `${a.seed === undefined ? '' : `<button data-do="same" data-i="${i}">다시 풀기</button>`}<button data-do="new" data-i="${i}">비슷한 문제 풀기</button>` : ''}${dad ? '' : `<button data-do="ai" data-i="${i}">챗GPT와 이유 찾기</button>`}<button class="quiet" data-do="sum" data-i="${i}">설명 보기</button></div></article>`).join('') || `<p class="card item">${every.length ? '남은 문제가 없어요. 모두 해결했어요!' : '틀린 문제가 생기면 여기에 모여요.'}</p>`}${rows.length > shown ? `<button id="more" class="wide">더 보기 (남은 ${rows.length - shown}문제)</button>` : ''}`;
  const again = () => { const y = scrollY; app.render(); scrollTo(0, y); };
  $$('[data-u]', root).forEach((b) => { b.onclick = () => { unit = Number(b.dataset.u); shown = 10; again(); }; });
  if ($('#more', root)) $('#more', root).onclick = () => { shown += 10; again(); };
  $$('[data-ink]', root).forEach((d) => { d.ontoggle = () => { const a = attempts[Number(d.dataset.ink)]; const slot = $(".inkslot", d); if (!d.open || !hasInk(a.ink) || slot.innerHTML) return; const x = drawn(a); slot.innerHTML = inkHtml(a.ink, `<h1 class="qtext">${fmt(x.text)}</h1>${figHtml(x.fig)}`); fitInk(slot); }; });
  $$('[data-f]', root).forEach((b) => { b.onclick = () => { all = b.dataset.f === '1'; shown = 10; app.render(); }; });
  $$('[data-do]', root).forEach((b) => { b.onclick = () => {
    const a = attempts[Number(b.dataset.i)]; const k = b.dataset.do;
    if (k === 'ai') askReview(drawn(a), () => app.logAsk(a.text));
    else if (k === 'sum') openSummary(topicById[a.topic]);
    else {
      app.state.extra = { from: 'wrong', index: 0, retried: true, items: [{ type: 'q', part: k === 'same' ? RETRY : '비슷한 문제', topic: a.topic, gen: a.gen, seed: k === 'same' ? a.seed : newSeed() }] };
      app.save(); app.go('learn');
    }
  }; });
}
