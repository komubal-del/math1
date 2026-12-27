import { makeQuestion, topicById } from '../content/index.js';
import { applyResult, emptyTopic } from '../engine/mastery.js';
import { newSeed } from '../engine/rng.js';
import { updateReview, ymd } from '../engine/scheduler.js';
import { answerText } from '../engine/answer.js';
import { $, esc, fmt } from '../ui.js';
import { openSummary, problemHtml, renderQuestion } from './question.js';
import { openDialog } from './ai.js';
import { toast } from '../shell.js';
import { renderLesson } from './lesson.js';

export const RETRY = '틀린 문제 다시';
export default function learn(root, app, signal) {
  const s = app.state; const ses = s.extra || s.session;
  if (!ses || ses.finished) { app.go('today', true); return; }
  if (ses.index >= ses.items.length && !ses.retried) {
    // 오늘 틀린 문제를 같은 숫자로 다시 푼 뒤에 끝낸다
    ses.retried = true;
    ses.items.push(...ses.items.filter((i) => i.type === 'q' && i.clean === false).slice(0, ses.final ? 10 : 6).map((i) => ({ type: 'q', part: RETRY, topic: i.topic, gen: i.gen, seed: i.seed })));
    app.save();
  }
  if (ses.index >= ses.items.length) { ending(root, app, ses); return; }
  const item = ses.items[ses.index]; const topic = topicById[item.topic];
  const advance = () => { ses.index += 1; app.save(); app.render(); };
  if (item.type === 'concept') { renderLesson(root, app, topic, signal, advance, '이제 따라 풀기'); return; }

  const q = makeQuestion(item.gen, item.seed); const again = item.part === RETRY;
  // 넘어간 문제는 맨 뒤로 보내 나중에 다시 만난다
  const later = !again && ses.items.slice(ses.index + 1).some((i) => i.type === 'q') && (() => { ses.items.push({ ...ses.items.splice(ses.index, 1)[0], later: true }); app.save(); app.render(); toast('맨 뒤로 보냈어요. 나중에 다시 나와요.'); });
  const past = ses.items.slice(0, ses.index).filter((i) => i.type === 'q');
  const back = past.length && (() => openPast(past));
  app.title(item.later ? `${topic.name} (미뤄 둔 문제)` : topic.name); app.topic = topic.id;
  app.quick.push({ i: 'play', t: '설명과 영상 보기', f: () => openSummary(topic) }, ...(later ? [{ i: 'later', t: '이 문제 나중에', f: later }] : []), ...(back ? [{ i: 'past', t: '지난 문제 보기', f: back }] : []));
  renderQuestion(root, { onLater: later, onBack: back,
    q, item, label: `${topic.unit} · ${topic.name} · ${item.part}`, progress: [ses.index, ses.items.length], signal, persist: () => app.save(), onAsk: (t, own) => app.logAsk(t, own),
    onDone(r) {
      const day = ymd(); item.clean = r.clean;
      // 같은 숫자를 다시 푼 것은 익힌 것으로 세지 않는다
      if (!again) s.topics[topic.id] = applyResult(s.topics[topic.id] || emptyTopic(), { clean: r.clean, level: q.level });
      if (!again || !r.clean) s.reviews = updateReview(s.reviews, { gen: item.gen, topic: topic.id, clean: r.clean }, day);
      if (again && r.clean) s.attempts.forEach((x) => { if (x.gen === item.gen && x.seed === item.seed) x.resolved = true; });
      const rec = { day, topic: topic.id, gen: item.gen, seed: item.seed, clean: r.clean, sec: r.sec, hints: item.hints, gpt: !!item.gpt, sol: !!item.sol, again };
      if (!r.clean && !again) Object.assign(rec, { text: q.text, options: q.answer.options, tried: item.tried, solution: q.solution, answer: answerText(q.answer) });
      s.attempts.push(rec);
      if ((item.hints || item.gpt || item.sol) && !again && item.part !== '한 번 더') {
        ses.items.splice(Math.min(ses.index + 3, ses.items.length), 0, { type: 'q', part: '한 번 더', topic: topic.id, gen: item.gen, seed: newSeed() });
      }
      advance();
    },
  });
}

// 오늘 푼 문제를 앞뒤로 넘겨 보기 (고치지는 않는다)
function openPast(past) {
  let i = past.length - 1;
  openDialog('<div id="past"></div>', (d) => {
    const draw = () => {
      const it = past[i]; const q = makeQuestion(it.gen, it.seed); const a = q.answer;
      $('#past', d).innerHTML = `<p class="meta"><b>${esc(topicById[it.topic].name)}</b><span>${i + 1} / ${past.length}</span></p>${problemHtml({ text: q.text, fig: q.fig, options: a.options })}
        <p class="note ${it.clean ? 'ok' : ''}"><b>${it.clean ? '혼자 맞힌 문제' : '도움을 받은 문제'}</b> · 내가 쓴 답 ${(it.tried || []).map(fmt).join(' / ') || '없음'}</p><p>${fmt(q.solution)}</p><p><b>답</b> ${fmt(answerText(a))}</p>
        <div class="row"><button id="pp" ${i ? '' : 'disabled'}>이전 문제</button><button id="pn" ${i < past.length - 1 ? '' : 'disabled'}>다음 문제</button></div>`;
      $('#pp', d).onclick = () => { i -= 1; draw(); }; $('#pn', d).onclick = () => { i += 1; draw(); }; d.scrollTop = 0;
    };
    draw();
  }, '문제로 돌아가기');
}

function ending(root, app, ses) {
  const s = app.state; const day = ymd(); const fin = ses.final && ses.items.filter((i) => i.part === '단원 심화');
  const score = fin && { day, clean: fin.filter((i) => i.clean).length, total: fin.length };
  const list = ses.items.filter((i) => i.type === 'q' && i.part !== RETRY); const extra = ses === s.extra;
  root.innerHTML = `<section class="card hero"><p class="eyebrow">마무리</p><h1>${fin ? `단원 심화 ${score.total}문제를 끝까지 풀었어요` : extra ? '다 풀었어요' : '오늘 할 일을 끝냈어요'}</h1>
    ${fin ? `<p><b>${score.total}문제 중 ${score.clean}문제</b>를 도움 없이 한 번에 맞혔어요.${score.clean < score.total ? ' 나머지는 복습에 다시 나와요.' : ''}</p>` : list.length ? `<p>${list.length}문제를 풀었고, 그중 ${list.filter((a) => a.clean).length}문제는 도움 없이 한 번에 맞혔어요.</p>` : ''}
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
