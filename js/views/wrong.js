// 복습노트: 틀린 문제에 내가 쓴 풀이까지 모아, 스스로 검사하고 다시 푼다
import { topicById, genById, makeQuestion, units } from '../content/index.js';
import { newSeed } from '../engine/rng.js';
import { ymd } from '../engine/scheduler.js';
import { fitInk, hasInk, inkHtml, mountInk } from '../ink.js';
import { icon } from '../icons.js';
import { $, $$, dateText, esc, fmt } from '../ui.js';
import { openDialog } from './ai.js';
import { askReview, figHtml, openSummary, whyChips, whyCount } from './question.js';
import { RETRY } from './learn.js';

// 그림은 저장하지 않고 같은 숫자로 다시 그린다
const drawn = (a) => { if (a.seed === undefined || !genById[a.gen]) return a; const q = makeQuestion(a.gen, a.seed); return q.text === a.text ? { ...a, fig: q.fig, alt: q.alt } : a; };
const head = (x) => `<h2 class="qtext">${fmt(x.text)}</h2>${figHtml(x.fig)}`;
const sheet = (a, ink) => { const x = drawn(a); return `${hasInk(ink) ? inkHtml(ink, head(x)) : `<div class="sheet"><div class="prob">${head(x)}</div></div>`}${a.options ? `<p class="tip">${a.options.map((o, i) => `${i + 1}) ${fmt(o)}`).join('　')}</p>` : ''}`; };
let all = false; let unit = 0; let shown = 10; let from = null; // 고른 거르개와 펼친 개수
export default function wrong(root, app) {
  const { attempts, reviews } = app.state; const dad = app.user === 'dad'; const day = ymd();
  const every = attempts.map((a, i) => [a, i]).filter(([a]) => a.text).reverse();
  if (from !== app.user) { from = app.user; unit = 0; shown = 10; }
  const open = every.filter(([a]) => !a.resolved); const no = (a) => topicById[a.topic]?.unitNo; const base = all ? every : open; const has = units.filter((u) => base.some(([a]) => no(a) === u.no)); if (!has.some((u) => u.no === unit)) unit = 0;
  const rows = unit ? base.filter(([a]) => no(a) === unit) : base; const list = rows.slice(0, shown); const whys = whyCount(every.map(([a]) => a));
  root.innerHTML = `<h1 class="page">복습노트</h1>
    <p class="lead">${dad ? '아이가 틀린 문제와 손으로 쓴 풀이예요. 다시 풀어 도움 없이 맞히면 해결로 바뀌어요.' : '내 풀이에서 틀린 줄을 찾고, 혼자 다시 풀어 보세요. 도움 없이 맞히면 해결한 문제가 돼요.'}</p>
    ${whys.length ? `<p class="note habit"><b>${dad ? '자주 틀리는 까닭' : '내가 자주 틀리는 까닭'}</b> ${whys.map(([w, n]) => `${w} ${n}번`).join(' · ')}</p>` : ''}
    <div class="chips"><button data-f="0" aria-pressed="${!all}">아직 남은 문제 ${open.length}</button><button data-f="1" aria-pressed="${all}">전체 ${every.length}</button></div>
    ${has.length > 1 ? `<div class="chips small" role="group" aria-label="단원"><button data-u="0" aria-pressed="${!unit}">모든 단원</button>${has.map((u) => `<button data-u="${u.no}" aria-pressed="${unit === u.no}">${u.no}단원 ${base.filter(([a]) => no(a) === u.no).length}</button>`).join('')}</div>` : ''}
    ${list.map(([a, i]) => `<article class="card item" data-c="${no(a) || 1}"><p class="meta"><b>${esc(topicById[a.topic] ? `${topicById[a.topic].unit} · ${topicById[a.topic].name}` : '')}${a.resolved ? ' · 해결했어요' : ''}</b><span>${dateText(a.day)}${reviews[a.gen] ? ` · ${reviews[a.gen].due <= day ? '오늘' : dateText(reviews[a.gen].due)} 복습` : ''}</span></p>
      <div class="notepage"><div>${hasInk(a.ink2) ? `<div class="chips small tabs" role="group" aria-label="풀이 고르기"><button data-tab="ink" data-i="${i}" aria-pressed="true">처음 풀이</button><button data-tab="ink2" data-i="${i}" aria-pressed="false">다시 푼 풀이</button></div>` : ''}<div class="mine" data-i="${i}">${sheet(a, a.ink)}</div></div>
      <div class="look"><p><b>내가 쓴 답</b> ${a.tried.map(fmt).join(' / ')}</p><details><summary>바른 풀이와 비교하기</summary><p>${fmt(a.solution)}</p><p class="ans"><b>답</b> ${fmt(a.answer)}</p></details>
        ${dad ? (a.why ? `<p><b>아이가 고른 까닭</b> ${esc(a.why)}</p>` : '') : `<p class="q">왜 틀렸을까요?</p><div data-i="${i}" class="whys">${whyChips(a.why)}</div>`}
        <div class="acts">${genById[a.gen] && !dad ? `${a.seed === undefined ? '' : `<button data-do="same" data-i="${i}" class="primary">다시 풀기</button>`}<button data-do="new" data-i="${i}">비슷한 문제</button>` : ''}${dad ? '' : `${hasInk(a.ink) && a.ink.v !== 2 ? '' : `<button data-do="fix" data-i="${i}">${icon('pen')}빨간 펜으로 검사</button>`}<button data-do="ai" data-i="${i}">${icon('ai')}챗GPT와 검사</button>`}<button class="quiet" data-do="sum" data-i="${i}">설명 보기</button></div></div></div></article>`).join('') || `<p class="card item">${every.length ? '남은 문제가 없어요. 모두 해결했어요!' : '틀린 문제가 생기면 내가 쓴 풀이와 함께 여기에 모여요.'}</p>`}${rows.length > shown ? `<button id="more" class="wide">더 보기 (남은 ${rows.length - shown}문제)</button>` : ''}`;
  const again = () => { const y = scrollY; app.render(); scrollTo(0, y); };
  fitInk(root, 460);
  $$('[data-u]', root).forEach((b) => { b.onclick = () => { unit = Number(b.dataset.u); shown = 10; again(); }; });
  if ($('#more', root)) $('#more', root).onclick = () => { shown += 10; again(); };
  $$('[data-tab]', root).forEach((b) => { b.onclick = () => { const a = attempts[Number(b.dataset.i)]; const m = $(`.mine[data-i="${b.dataset.i}"]`, root); m.innerHTML = sheet(a, a[b.dataset.tab]); fitInk(m, 460); $$('button', b.parentElement).forEach((x) => x.setAttribute('aria-pressed', x === b)); }; });
  $$('.whys button', root).forEach((b) => { b.onclick = () => { const a = attempts[Number(b.closest('.whys').dataset.i)]; if (a.why === b.dataset.why) delete a.why; else a.why = b.dataset.why; app.save(); again(); }; });
  $$('[data-f]', root).forEach((b) => { b.onclick = () => { all = b.dataset.f === '1'; shown = 10; app.render(); }; });
  $$('[data-do]', root).forEach((b) => { b.onclick = () => {
    const a = attempts[Number(b.dataset.i)]; const k = b.dataset.do;
    if (k === 'ai') askReview(drawn(a), () => app.logAsk(a.text));
    else if (k === 'fix') openFix(a, app, again);
    else if (k === 'sum') openSummary(topicById[a.topic]);
    else {
      app.state.extra = { from: 'wrong', index: 0, retried: true, items: [{ type: 'q', part: k === 'same' ? RETRY : '비슷한 문제', topic: a.topic, gen: a.gen, seed: k === 'same' ? a.seed : newSeed() }] };
      app.save(); app.go('learn');
    }
  }; });
}

// 스스로 검사: 바른 풀이를 옆에 두고, 내가 쓴 풀이 위에 빨간 펜으로 표시한다
function openFix(a, app, done) {
  const w = Math.max(580, a.ink?.w || 0);
  openDialog(`<h2>빨간 펜으로 검사하기</h2><div class="fix"><div class="desk"><div class="zone" style="width:${w}px"><div class="prob">${head(drawn(a))}</div></div></div>
    <div><p class="tip">바른 풀이와 한 줄씩 비교해 보세요. 처음 틀린 줄에 동그라미를 치고, 옆에 바르게 고쳐 써요.</p><div class="solution"><h2>바른 풀이</h2><p>${fmt(a.solution)}</p><p class="ans"><b>답</b> ${fmt(a.answer)}</p></div></div></div>`, (d, signal) => {
    d.classList.add('fixer'); const zone = $('.zone', d); const paper = $('.desk', d);
    if (a.ink?.h) zone.style.minHeight = `${a.ink.h + 80}px`;
    mountInk(zone, { ink: a.ink, signal, onChange: (x) => { if (x) a.ink = x; else delete a.ink; app.save(); } }).pick('r');
    const fit = () => { const k = Math.min(1, (paper.clientWidth - 64) / w); zone.style.transform = `scale(${k})`; paper.style.height = `${Math.max(340, zone.offsetHeight * k)}px`; };
    const ro = new ResizeObserver(fit); ro.observe(zone); ro.observe(paper); fit(); signal.addEventListener('abort', () => { ro.disconnect(); done(); });
  }, '검사 마치기');
}
