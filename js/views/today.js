import { topics, topicById, units } from '../content/index.js';
import { addDays, buildDiagnosis, buildSession, currentTopic, dueReviews, startDay, ymd } from '../engine/scheduler.js';
import { openSummary } from './question.js';
import { emptyTopic, isDone } from '../engine/mastery.js';
import { USERS } from '../engine/store.js';
import { icon } from '../icons.js';
import { $, $$, dateText, esc, minutesText } from '../ui.js';
import { bean, owl } from './characters.js';

const STATUS = { new: '아직', learning: '배우는 중', mastered: '익혔어요', confirmed: '알고 있어요' };
export const statusText = (t) => STATUS[t?.status || 'new'];
export const doneCount = (u, s) => u.topics.filter((t) => isDone(s.topics[t.id])).length;
export const openWrong = (s) => s.attempts.filter((a) => a.text && !a.resolved).length;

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
    root.innerHTML = `<section class="card start"><div class="guide">${owl}${bean}</div><div><h1>${USERS.kid}, 오늘부터 같이 해요!</h1>
      <ol class="how"><li><b>영상과 설명</b>으로 처음부터 배워요.</li><li>예제를 한 줄씩 <b>함께 풀어요.</b></li><li>쉬운 문제부터 <b>혼자 풀어요.</b></li><li>막히면 힌트를 보거나 <b>챗GPT에 물어봐요.</b></li><li><b>틀린 문제</b>는 모아서 다시 풀어요.</li></ol>
      <p class="tip">연습장과 연필을 준비하세요.</p>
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
  const page = topic && s.lessons[topic.id]?.page; const n = doneCount(unit, s);
  root.innerHTML = `<div class="home"><section class="card hero">
    <div class="hi"><div><p class="eyebrow">${dateText(day)} · 중1 수학 ${esc(unit.label)}</p>
    <h1>${ses.finished ? '오늘 할 일을 마쳤어요' : topic ? esc(topic.name) : finalUnit ? `${esc(finalUnit.label)} 심화` : '아는 주제를 더 깊게'}</h1></div>${bean}</div>
    ${ses.finished ? `<p>${s.days[day]?.note ? `오늘 남긴 말: ${esc(s.days[day].note)}` : '이제 쉬어도 좋아요.'}</p><button id="more">조금 더 풀기</button>`
      : `<button class="primary wide" id="go">${ses.index || page ? `이어서 하기${pct ? ` · ${pct}% 했어요` : ''}` : '시작하기'}${icon('next')}</button>
      <p class="clock"><span>오늘 약 ${ses.minutes || s.settings.minutes}분</span><i class="mini"><i style="width:${Math.min(100, ((ses.sec || 0) / 60 / (ses.minutes || 60)) * 100)}%"></i></i><span>${ses.sec ? `${minutesText(ses.sec)} 했어요` : '아직 시작 전'}</span></p>
      ${stuck ? `<p class="note again"><span><b>${esc(topic.title)}</b>, ${s.topics[topic.id].tried}일째 도전 중이에요. 영상을 다시 보고 풀면 더 쉬워요.</span><button id="rewatch">영상 다시 보기</button></p>` : ''}
      <ol class="plan">${steps.map((x, i) => `<li class="${i === now ? 'now' : x.done === x.total ? 'done' : ''}"><i>${x.done === x.total ? icon('check') : i + 1}</i><div><b>${x.name}</b><span>${x.about}</span></div><em>${x.name === '배우기' ? '1주제' : x.done && x.done < x.total ? `${x.done} / ${x.total}` : `${x.total}문제`}</em></li>`).join('')}<li><i>${steps.length + 1}</i><div><b>다시</b><span>오늘 틀린 문제 다시 풀기</span></div><em>${ses.retry ? `최대 ${ses.retry}문제` : ''}</em></li></ol>`}
    </section>
    <div class="side"><button class="card tile" data-go="units"><span class="ring" style="--p:${(n / unit.topics.length) * 100}"><b>${n}</b>/${unit.topics.length}</span><span><b>${esc(unit.label)}</b><small>주제 골라 배우기</small></span>${icon('next')}</button>
    <button class="card tile" data-go="wrong"><span class="count">${wrong}</span><span><b>틀린 문제</b><small>${wrong ? '다시 풀어 볼까요?' : '남은 문제가 없어요'}</small></span>${icon('next')}</button>
    <section class="card days"><h2>공부한 날</h2><div class="dots">${Array.from({ length: 14 }, (_, i) => addDays(day, i - 13)).map((d) => `<span class="${s.days[d]?.done ? 'on' : ''} ${d === day ? 'today' : ''}" aria-label="${dateText(d)} ${s.days[d]?.done ? '완료' : '기록 없음'}">${Number(d.slice(8))}</span>`).join('')}</div>
      <p class="tip">${due ? `내일까지 복습할 유형 ${due}개` : '밀린 복습이 없어요.'}</p></section></div></div>`;
  const go = $('#go', root); if (go) go.onclick = () => { s.extra = null; app.save(); app.go('learn'); };
  if ($('#rewatch', root)) $('#rewatch', root).onclick = () => openSummary(topic);
  $$('[data-go]', root).forEach((b) => { b.onclick = () => app.go(b.dataset.go); });
  const more = $('#more', root);
  if (more) more.onclick = () => {
    s.session = buildSession({ topics, states: s.topics, reviews: s.reviews, minutes: 10, today: day });
    s.extra = null; app.save(); app.go('learn');
  };
}
