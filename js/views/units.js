import { course, topics, units } from '../content/index.js';
import { FINAL_COUNT, buildDiagnosis, currentTopic } from '../engine/scheduler.js';
import { isDone } from '../engine/mastery.js';
import { icon } from '../icons.js';
import { $, $$, esc } from '../ui.js';
import { hasVideo } from './player.js';
import { cells, doneCount, statusText, typeLegend, typeState } from './today.js';

let picked = null; // 마지막으로 보던 단원
function finalRow(u, s) {
  const open = u.topics.every((t) => isDone(s.topics[t.id])); const f = s.finals[u.id];
  return `<button class="final" data-final="${u.id}" ${open ? '' : 'disabled'}><span>${u.no}단원 심화 ${FINAL_COUNT}문제<small>${open ? '여러 주제가 섞인 도전 문제' : `${u.no}단원 주제를 모두 익히면 열려요`}</small></span><em>${f ? `혼자 ${f.clean} / ${f.total}` : open ? '도전하기' : '잠김'}</em></button>`;
}
export default function unitsView(root, app) {
  const s = app.state; const cur = currentTopic(topics, s.topics); const u = units.find((x) => x.no === (picked ?? cur?.unitNo)) || units[0]; const k = units.indexOf(u);
  const types = typeState(s); app.unit(u.no);
  root.innerHTML = `<h1 class="page">단원 고르기</h1><div class="split"><nav class="ulist" aria-label="단원">${course.map((c) => `<h2 class="term">${c.term}</h2>${units.filter((x) => c.units.some(([no]) => no === x.no)).map((x) => { const n = doneCount(x, s); return `<button data-unit="${x.no}" data-c="${x.no}" ${x === u ? 'aria-current="true"' : ''}><b>${x.no}</b><span>${esc(x.title)}<i class="mini"><i style="width:${(n / x.topics.length) * 100}%"></i></i></span><em>${n === x.topics.length ? icon('check') : `${n}/${x.topics.length}`}</em></button>`; }).join('')}`).join('')}</nav>
    <section class="card unitcard"><div class="uhead"><h2>${esc(u.label)}</h2><div class="row"><button id="pu" aria-label="이전 단원" ${k ? '' : 'disabled'}>${icon('back')}</button><button id="nu" aria-label="다음 단원" ${k < units.length - 1 ? '' : 'disabled'}>${icon('next')}</button></div></div>
    <ol class="map">${u.topics.map((t) => { const pos = s.lessons[t.id]?.page; return `<li data-status="${s.topics[t.id]?.status || 'new'}" ${cur?.id === t.id ? 'aria-current="step"' : ''}><button data-topic="${t.id}"><span>${esc(t.name)}<small>${pos ? `수업 ${pos + 1}번째 장부터 이어 보기` : `${hasVideo(t.id) ? '영상 · ' : ''}설명 · 예제 · 문제`}</small>${cells(t, types)}</span><em>${statusText(s.topics[t.id])}</em></button><button class="quiet" data-solve="${t.id}">문제만</button></li>`; }).join('')}</ol>${typeLegend}${finalRow(u, s)}
    ${u.topics.some((t) => (s.topics[t.id]?.status || 'new') !== 'new') ? '' : `<button class="knowit" data-know="${u.id}">아는 단원인가요? ${u.topics.length * 2}문제로 확인하기</button>`}</section></div>`;
  const show = (no) => { picked = no; app.render(); };
  $$('[data-unit]', root).forEach((b) => { b.onclick = () => show(Number(b.dataset.unit)); });
  $('#pu', root).onclick = () => show(units[k - 1].no); $('#nu', root).onclick = () => show(units[k + 1].no);
  $$('[data-topic]', root).forEach((b) => { b.onclick = () => { s.openTopic = b.dataset.topic; s.extra = null; app.save(); app.go('lesson'); }; });
  $$('[data-solve]', root).forEach((b) => { b.onclick = () => app.startExtra(b.dataset.solve); });
  $$('[data-final]', root).forEach((b) => { b.onclick = () => app.startFinal(b.dataset.final); });
  $$('[data-know]', root).forEach((b) => { b.onclick = () => { s.diag = buildDiagnosis(u.topics); app.save(); app.go('diagnosis'); }; });
}
