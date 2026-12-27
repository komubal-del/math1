import { topics, topicById, units } from '../content/index.js';
import { addDays, buildDiagnosis, buildSession, currentTopic, dueReviews, startDay, ymd } from '../engine/scheduler.js';
import { openSummary } from './question.js';
import { emptyTopic, isDone } from '../engine/mastery.js';
import { USERS } from '../engine/store.js';
import { icon } from '../icons.js';
import { $, $$, dateText, esc, minutesText } from '../ui.js';

const STATUS = { new: '아직', learning: '배우는 중', mastered: '익혔어요', confirmed: '알고 있어요' };
export const statusText = (t) => STATUS[t?.status || 'new'];
export const doneCount = (u, s) => u.topics.filter((t) => isDone(s.topics[t.id])).length;
export const openWrong = (s) => s.attempts.filter((a) => a.text && !a.resolved).length;

// 문제 유형마다 마지막에 어떻게 풀었는지: ok 혼자 맞힘, re 다시 볼 유형
export const typeState = (s) => { const m = {}; for (const a of s.attempts) if (!a.again) m[a.gen] = a.clean ? 'ok' : 're'; return m; };
export const cells = (t, m) => { const n = t.gens.filter((g) => m[g.id] === 'ok').length; return `<span class="cells" role="img" aria-label="문제 유형 ${t.gens.length}개 중 ${n}개를 혼자 맞혔어요">${t.gens.map((g) => `<i class="${m[g.id] || ''}"></i>`).join('')}</span>`; };
export const typeLegend = '<p class="legend"><span><i class="ok"></i>혼자 맞힌 유형</span><span><i class="re"></i>다시 볼 유형</span><span><i></i>아직 안 푼 유형</span></p>';

const STEPS = [['복습', '전에 헷갈렸던 유형'], ['배우기', '영상 보고, 읽고, 예제 함께 풀기'], ['따라 풀기', '배운 대로 쉬운 문제부터'], ['연습', '스스로 풀기'], ['단원 심화', '여러 주제가 섞인 도전 문제'], ['심화', '아는 주제를 한 단계 더'], ['마무리', '혼자 풀 수 있는지 확인']];
// 오늘 할 일을 단계로 묶고, 어디까지 했는지 센다
export function stepsOf(ses) {
  const part = (i) => (i.type === 'concept' ? '배우기' : i.part);
  return STEPS.map(([name, about]) => { const all = ses.items.map((i, k) => [i, k]).filter(([i]) => part(i) === name); return { name, about, total: all.length, done: all.filter(([, k]) => k < ses.index).length }; }).filter((x) => x.total);
}
export default function today(root, app) {
  const s = app.state; const day = ymd();
  if (!s.diagDone) {
    const going = s.diag?.index > 0;
    root.innerHTML = `<section class="card start"><div class="startfig" aria-hidden="true">${'<i></i>'.repeat(7)}</div><div><h1>${USERS.kid}, 오늘부터 같이 해요!</h1>
      <ol class="how"><li><b>영상과 설명</b>으로 처음부터 배워요.</li><li>예제를 한 줄씩 <b>함께 풀어요.</b></li><li>쉬운 문제부터 <b>혼자 풀어요.</b></li><li>막히면 힌트를 보거나 <b>챗GPT에 물어봐요.</b></li><li><b>틀린 문제</b>는 모아서 다시 풀어요.</li></ol>
      <p class="tip">애플펜슬을 준비하세요. 풀이는 화면에 바로 써요.</p>
      <div class="row">${going ? '' : '<button class="primary" id="fresh">처음부터 배우기</button>'}<button class="${going ? 'primary' : ''}" id="go">${going ? '이어서 풀기' : `조금 알아요 (${units[0].topics.length * 2}문제로 시작점 찾기)`}</button>${going ? '<button id="fresh">그만두고 처음부터 배우기</button>' : ''}</div></div></section>`;
    $('#fresh', root).onclick = () => { s.diag = null; s.diagDone = true; s.topics = Object.fromEntries(topics.map((t) => [t.id, emptyTopic()])); app.save(); app.render(); };
    $('#go', root).onclick = () => { s.diag ??= buildDiagnosis(units[0].topics); app.save(); app.go('diagnosis'); };
    return;
  }
  if (s.session?.date !== day) {
    startDay(s, { topics, units, today: day }); app.save();
  }
  const ses = s.session; const finalUnit = units.find((u) => u.id === ses.final); const cur = currentTopic(topics, s.topics);
  const steps = stepsOf(ses); const now = steps.findIndex((x) => x.done < x.total);
  const topic = topicById[ses.items.find((i) => i.part === '연습')?.topic]; const unit = finalUnit || units.find((u) => u.no === (topic || cur)?.unitNo) || units[0];
  const wrong = openWrong(s); const due = dueReviews(s.reviews, addDays(day, 1)).length; const pct = Math.round((Math.min(ses.index, ses.items.length) / ses.items.length) * 100);
  const stuck = topic && s.topics[topic.id]?.concept && s.topics[topic.id].tried >= 3 && !isDone(s.topics[topic.id]);
  const page = topic && s.lessons[topic.id]?.page; const show = topic || cur; const m = typeState(s); const all = unit.topics.flatMap((t) => t.gens); const got = all.filter((g) => m[g.id] === 'ok').length;
  const fig = !ses.finished && topic ? topic.lesson.pages[0].visual : ''; app.unit(unit.no);
  const stepRow = `<div class="steps3">${steps.map((x, i) => `<span class="${i === now ? 'now' : x.done === x.total ? 'done' : ''}" title="${x.about}">${x.done === x.total ? icon('check') : ''}<b>${x.name}</b>${i === now ? '<em>현재</em>' : ''} ${x.name === '배우기' ? '' : x.done && x.done < x.total ? `${x.done}/${x.total}` : x.total}</span>`).join('')}${ses.retry ? `<span title="오늘 틀린 문제 다시 풀기"><b>다시</b> 최대 ${ses.retry}</span>` : ''}</div>`;
  root.innerHTML = `<div class="home"><section class="hero">
    <p class="eyebrow">${dateText(day)} · 중1 수학 ${esc(unit.label)}</p>
    <h1>${ses.finished ? '오늘 할 일을 마쳤어요' : topic ? esc(topic.title) : finalUnit ? `${esc(finalUnit.label)} 심화` : '아는 주제를 더 깊게'}</h1>
    ${ses.finished ? `<p class="goal">${s.days[day]?.note ? `오늘 남긴 말: ${esc(s.days[day].note)}` : '이제 쉬어도 좋아요.'}</p><div class="row"><button id="more">조금 더 풀기</button>${wrong ? '<button data-go="wrong">복습노트 보기</button>' : ''}</div>`
      : `<p class="goal">${topic ? esc(topic.lesson.goal) : finalUnit ? '여러 주제가 섞인 도전 문제예요.' : '심화 문제로 실력을 넓혀요.'}</p>${fig ? `<div class="homefig">${fig}</div>` : ''}
      ${stuck ? `<p class="note again"><span><b>${esc(topic.title)}</b>, ${s.topics[topic.id].tried}일째 도전 중이에요. 영상을 다시 보고 풀면 더 쉬워요.</span><button id="rewatch">영상 다시 보기</button></p>` : ''}
      <div class="startrow"><button class="primary" id="go">${icon('play')}${ses.index || page ? '이어서 하기' : topic && !s.topics[topic.id]?.concept ? '영상부터 시작하기' : '시작하기'}</button>
      <p><b>오늘 약 ${ses.minutes || s.settings.minutes}분</b>${ses.sec ? `${minutesText(ses.sec)} 했어요 · ${pct}%` : ses.items.filter((i) => i.type === 'q').length + '문제 · 틀린 문제 다시'}</p></div>`}
    </section>
    <section class="card path"><div class="uhead"><h2>${esc(unit.label)}</h2><span class="tip">${doneCount(unit, s)} / ${unit.topics.length} 주제</span></div>
      <ol>${unit.topics.map((t, i) => { const on = show?.id === t.id; const ok = isDone(s.topics[t.id]); return `<li class="${on ? 'on' : ''} ${ok ? 'ok' : ''}"><button data-topic="${t.id}" ${on ? 'aria-current="step"' : ''}><i>${ok ? icon('check') : i + 1}</i><span>${esc(t.title)}</span></button>${on && !ses.finished ? stepRow : ''}</li>`; }).join('')}</ol>${show && unit.topics.includes(show) || ses.finished ? '' : stepRow}</section>
    <button class="card typemap" data-go="units"><span class="th"><b>내 유형 지도</b><small>${all.length}가지 유형 중 ${got}가지를 혼자 맞혔어요</small></span><span class="cells big" aria-hidden="true">${all.map((g) => `<i class="${m[g.id] || ''}"></i>`).join('')}</span></button>
    <section class="card days"><div class="th"><b>공부한 날</b><small>${due ? `내일까지 복습할 유형 ${due}개` : '밀린 복습이 없어요'}</small></div><div class="dots">${Array.from({ length: 14 }, (_, i) => addDays(day, i - 13)).map((d) => `<span class="${s.days[d]?.done ? 'on' : ''} ${d === day ? 'today' : ''}" aria-label="${dateText(d)} ${s.days[d]?.done ? '완료' : '기록 없음'}">${Number(d.slice(8))}</span>`).join('')}</div></section></div>`;
  // 그림을 자리에 맞춰 키우거나 줄인다
  const v = $('.homefig .vis', root); if (v) { v.style.width = 'max-content'; v.style.zoom = Math.max(0.5, Math.min(1.6, 250 / v.offsetHeight, v.parentElement.clientWidth / v.offsetWidth)); }
  $$('.homefig button', root).forEach((b) => { b.hidden = true; });
  $$('[data-topic]', root).forEach((b) => { b.onclick = () => { s.openTopic = b.dataset.topic; s.extra = null; app.save(); app.go('lesson'); }; });
  const go = $('#go', root); if (go) go.onclick = () => { s.extra = null; app.save(); app.go('learn'); };
  if ($('#rewatch', root)) $('#rewatch', root).onclick = () => openSummary(topic);
  $$('[data-go]', root).forEach((b) => { b.onclick = () => app.go(b.dataset.go); });
  const more = $('#more', root);
  if (more) more.onclick = () => {
    s.session = buildSession({ topics, states: s.topics, reviews: s.reviews, minutes: 10, today: day });
    s.extra = null; app.save(); app.go('learn');
  };
}
