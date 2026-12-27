import { topicById, topics, units } from '../content/index.js';
import { currentTopic } from '../engine/scheduler.js';
import { $, $$, esc, fmt } from '../ui.js';
import { openSummary } from './question.js';

let no = null; let word = '';
// 주제마다 핵심 세 줄. 문제를 풀다 헷갈릴 때 찾아본다
export default function notes(root, app) {
  no ??= currentTopic(topics, app.state.topics)?.unitNo || 1;
  root.innerHTML = `<h1 class="page">개념 찾기</h1><input id="q" type="search" placeholder="찾을 말 (예: 절댓값, 부채꼴)" aria-label="개념 검색" value="${esc(word)}">
    <div class="chips">${units.map((u) => `<button data-n="${u.no}" aria-pressed="${u.no === no}">${u.no}. ${esc(u.title)}</button>`).join('')}</div><div id="found" class="notes"></div>`;
  const draw = () => {
    const w = word.trim(); const list = topics.filter((t) => (w ? `${t.name} ${t.concept.lines.join(' ')} ${t.concept.trap}`.replace(/\*/g, '').includes(w) : t.unitNo === no));
    $('.chips', root).hidden = !!w;
    $('#found', root).innerHTML = list.map((t) => `<article class="card"><p class="eyebrow">${esc(t.unit)}</p><h2>${esc(t.name)}</h2>${t.concept.lines.map((l) => `<p>${fmt(l)}</p>`).join('')}<p class="note"><b>자주 틀려요</b> ${fmt(t.concept.trap)}</p><div class="row"><button data-v="${t.id}">영상 보기</button><button data-l="${t.id}">수업 열기</button></div></article>`).join('') || '<p class="card">찾는 말이 없어요. 짧은 낱말로 다시 찾아보세요.</p>';
    $$('[data-v]', root).forEach((b) => { b.onclick = () => openSummary(topicById[b.dataset.v]); });
    $$('[data-l]', root).forEach((b) => { b.onclick = () => { app.state.openTopic = b.dataset.l; app.state.extra = null; app.save(); app.go('lesson'); }; });
  };
  $('#q', root).oninput = (e) => { word = e.target.value; draw(); };
  $$('[data-n]', root).forEach((b) => { b.onclick = () => { no = Number(b.dataset.n); app.render(); }; });
  draw();
}
