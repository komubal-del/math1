import { makeQuestion, topicById } from '../content/index.js';
import { applyResult, emptyTopic } from '../engine/mastery.js';
import { newSeed } from '../engine/rng.js';
import { addDays, dueReviews, updateReview, ymd } from '../engine/scheduler.js';
import { answerText } from '../engine/answer.js';
import { $, esc, fmt, minutesText } from '../ui.js';
import { USERS } from '../engine/store.js';
import { bean } from './characters.js';
import { fitInk, trimInk, watchInk } from '../ink.js';
import { openSummary, renderQuestion, withInk } from './question.js';
import { openDialog } from './ai.js';
import { toast } from '../shell.js';
import { renderLesson } from './lesson.js';

export const RETRY = '틀린 문제 다시'; const MORE = '한 번 더';
export default function learn(root, app, signal) {
  const s = app.state; const ses = s.extra || s.session;
  if (!ses || ses.finished) { app.go('today', true); return; }
  if (ses.index >= ses.items.length && !ses.retried) {
    // 오늘 틀린 문제를 같은 숫자로 다시 푼 뒤에 끝낸다
    ses.retried = true; const left = (ses.retry ?? 6) - ses.items.filter((i) => i.part === MORE).length;
    ses.items.push(...ses.items.filter((i) => i.type === 'q' && i.part !== MORE && i.clean === false).slice(0, Math.max(0, left)).map((i) => ({ type: 'q', part: RETRY, topic: i.topic, gen: i.gen, seed: i.seed })));
    app.save();
  }
  if (ses.index >= ses.items.length) { ending(root, app, ses); return; }
  // 정한 시간이 다 되면 그만할지 묻는다. 남은 것은 내일 이어진다
  if (!ses.final && !s.extra && !ses.over && (ses.sec || 0) >= (ses.minutes || 60) * 60) { timeUp(root, app, ses); return; }
  const item = ses.items[ses.index]; const topic = topicById[item.topic];
  const advance = () => { ses.index += 1; app.save(); app.render(); };
  if (item.type === 'concept') { renderLesson(root, app, topic, signal, advance, '이제 따라 풀기'); return; }

  const q = makeQuestion(item.gen, item.seed); const again = item.part === RETRY;
  // 넘어간 문제는 맨 뒤로 보내 나중에 다시 만난다
  const later = !again && ses.items.slice(ses.index + 1).some((i) => i.type === 'q') && (() => { ses.items.push({ ...ses.items.splice(ses.index, 1)[0], later: true }); app.save(); app.render(); toast('맨 뒤로 보냈어요. 나중에 다시 나와요.'); });
  const past = ses.items.slice(0, ses.index).filter((i) => i.type === 'q');
  const back = past.length && (() => openPast(past, s));
  app.unit(topic.unitNo); app.title(item.later ? `${topic.name} (미뤄 둔 문제)` : topic.name); app.topic = topic.id;
  app.quick.push({ i: 'play', t: '설명과 영상 보기', f: () => openSummary(topic) }, ...(later ? [{ i: 'later', t: '이 문제 나중에', f: later }] : []), ...(back ? [{ i: 'past', t: '지난 문제 보기', f: back }] : []));
  renderQuestion(root, { onLater: later, onBack: back,
    q, item, label: `${topic.unit} · ${topic.name} · ${item.part}`, progress: [ses.index, ses.items.length], signal, persist: () => app.save(), onAsk: (t) => app.logAsk(t), onOpen: (f) => { app.problem = f; },
    onDone(r) {
      const day = ymd(); item.clean = r.clean;
      // 같은 숫자를 다시 푼 것은 익힌 것으로 세지 않는다
      if (!again) s.topics[topic.id] = applyResult(s.topics[topic.id] || emptyTopic(), { clean: r.clean, level: q.level });
      if (!again || !r.clean) s.reviews = updateReview(s.reviews, { gen: item.gen, topic: topic.id, clean: r.clean }, day);
      // 같은 문제를 다시 맞히거나, 다른 날 숫자를 바꾼 복습을 맞히면 해결한 것으로 본다
      if (r.clean && (again || item.part === '복습')) s.attempts.forEach((x) => { if (x.gen === item.gen && (item.part === '복습' ? x.day < day : x.seed === item.seed)) { x.resolved = true; } });
      const rec = { day, topic: topic.id, gen: item.gen, seed: item.seed, clean: r.clean, sec: r.sec, hints: item.hints, gpt: !!item.gpt, sol: !!item.sol, again };
      if (!r.clean && !again) Object.assign(rec, { text: q.text, options: q.answer.options, tried: item.tried, solution: q.solution, answer: answerText(q.answer), ...(item.why ? { why: item.why } : {}), ...(item.ink ? { ink: item.ink } : {}) });
      // 같은 문제를 다시 풀면 처음 풀이 옆에 새 풀이를 나란히 남긴다
      if (again) { const first = s.attempts.findLast((x) => x.text && x.gen === item.gen && x.seed === item.seed); if (first) { if (item.ink) first.ink2 = item.ink; if (!first.why && item.why) first.why = item.why; } }
      delete item.ink; trimInk(s.attempts);
      s.attempts.push(rec);
      if ((item.hints || item.gpt || item.sol) && !again && item.part !== MORE && ses.items.filter((i) => i.part === MORE).length < Math.floor((ses.retry ?? 6) / 2)) {
        ses.items.splice(Math.min(ses.index + 3, ses.items.length), 0, { type: 'q', part: MORE, topic: topic.id, gen: item.gen, seed: newSeed() });
      }
      advance();
    },
  });
}

// 오늘 푼 문제를 앞뒤로 넘겨 보기 (고치지는 않는다)
function openPast(past, s) {
  let i = past.length - 1;
  openDialog('<div id="past"></div>', (d, signal) => {
    const draw = () => {
      const it = past[i]; const rec = s.attempts.findLast((x) => x.gen === it.gen && x.seed === it.seed && x.ink); const q = makeQuestion(it.gen, it.seed); const a = q.answer;
      $('#past', d).innerHTML = `<p class="meta"><b>${esc(topicById[it.topic].name)}</b><span>${i + 1} / ${past.length}</span></p>${withInk({ text: q.text, fig: q.fig, ink: rec?.ink, options: a.options })}
        <p class="note ${it.clean ? 'ok' : ''}"><b>${it.clean ? '혼자 맞힌 문제' : '도움을 받은 문제'}</b> · 내가 쓴 답 ${(it.tried || []).map(fmt).join(' / ') || '없음'}</p><p>${fmt(q.solution)}</p><p><b>답</b> ${fmt(answerText(a))}</p>
        <div class="row"><button id="pp" ${i ? '' : 'disabled'}>이전 문제</button><button id="pn" ${i < past.length - 1 ? '' : 'disabled'}>다음 문제</button></div>`;
      $('#pp', d).onclick = () => { i -= 1; draw(); }; $('#pn', d).onclick = () => { i += 1; draw(); }; d.scrollTop = 0; fitInk(d);
    };
    draw(); watchInk(d, signal);
  }, '문제로 돌아가기');
}

function timeUp(root, app, ses) {
  app.title('오늘 공부 시간을 채웠어요');
  root.innerHTML = `<section class="card hero done"><div class="cheer">${bean}</div><h1>${ses.minutes || 60}분을 채웠어요!</h1><p>오늘은 여기까지 해도 돼요. 남은 문제는 내일 이어서 나와요.</p>
    <div class="row"><button class="primary" id="stop">여기까지 하기</button><button id="keep">조금 더 하기</button></div></section>`;
  $('#stop', root).onclick = () => { ses.items.length = ses.index; ses.retried = true; app.save(); app.render(); };
  $('#keep', root).onclick = () => { ses.over = true; app.save(); app.render(); };
}

function ending(root, app, ses) {
  const s = app.state; const day = ymd(); const fin = ses.final && ses.items.filter((i) => i.part === '단원 심화');
  const score = fin && { day, clean: fin.filter((i) => i.clean).length, total: fin.length };
  const list = ses.items.filter((i) => i.type === 'q' && i.part !== RETRY); const extra = ses === s.extra;
  const clean = list.filter((a) => a.clean).length; const due = dueReviews(s.reviews, addDays(day, 1)).length; app.title('마무리');
  root.innerHTML = `<section class="card hero done"><div class="cheer">${bean}</div><h1>${extra ? '' : `${USERS.kid}, `}${fin ? `단원 심화 ${score.total}문제를 끝까지 풀었어요` : extra ? '다 풀었어요' : '오늘 할 일을 끝냈어요'}</h1>
    <div class="score"><span><b>${list.length}</b>푼 문제</span><span><b>${clean}</b>혼자 한 번에</span>${extra ? '' : `<span><b>${minutesText(ses.sec || list.length * 60)}</b>공부한 시간</span>`}<span><b>${due}</b>내일 복습할 유형</span></div>
    ${fin ? `<p><b>${score.total}문제 중 ${score.clean}문제</b>를 도움 없이 한 번에 맞혔어요.${score.clean < score.total ? ' 나머지는 복습에 다시 나와요.' : ''}</p>` : ''}
    ${list.some((x) => x.clean === false) ? `<p class="note">틀린 ${list.filter((x) => x.clean === false).length}문제는 내가 쓴 풀이와 함께 <b>복습노트</b>에 담았어요.</p>` : ''}
    ${extra ? '' : `<label for="note">오늘 헷갈린 점이나 새로 알게 된 것을 한 줄로 남겨 보세요.</label>
    <textarea id="note" rows="2" maxlength="200">${esc(s.days[day]?.note || '')}</textarea>`}
    <button class="primary" id="save">마치기</button></section>`;
  $('#save', root).onclick = () => {
    if (fin) s.finals[ses.final] = score;
    if (extra) s.extra = null;
    else { s.days[day] = { ...s.days[day], done: true, note: $('#note', root).value.trim() }; ses.finished = true; }
    app.save(); app.go(ses.from || 'today');
  };
}
