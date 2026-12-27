import { topics, makeQuestion } from '../content/index.js';
import { diagnosisStates, ymd } from '../engine/scheduler.js';
import { isDone } from '../engine/mastery.js';
import { $, esc } from '../ui.js';
import { renderQuestion } from './question.js';

export default function diagnosis(root, app, signal) {
  const s = app.state; const d = s.diag;
  if (!d) { app.go('today', true); return; }
  if (d.index >= d.items.length) {
    const mine = topics.filter((t) => d.items.some((i) => i.topic === t.id)); const known = mine.filter((t) => isDone(s.topics[t.id])); const next = mine.filter((t) => !isDone(s.topics[t.id]));
    root.innerHTML = `<section class="card hero"><h1>시작할 곳을 찾았어요</h1>
      ${known.length ? `<p><b>이미 알고 있어요</b><br>${known.map((t) => esc(t.name)).join(', ')}</p>` : ''}
      <p>${next.length ? `<b>차례로 배울 주제</b><br>${next.map((t) => esc(t.name)).join(', ')}` : '모든 주제를 알고 있네요. 바로 심화 문제로 가요.'}</p>
      <p class="tip">궁금한 개념이 있으면 이제 빠른 메뉴에서 챗GPT에 물어볼 수 있어요.</p>
      <button class="primary" id="go">오늘 할 일 보기</button></section>`;
    $('#go', root).onclick = () => app.go('today');
    return;
  }
  const item = d.items[d.index]; app.title('시작할 곳 찾기'); app.unit(topics.find((t) => t.id === item.topic).unitNo);
  renderQuestion(root, {
    q: makeQuestion(item.gen, item.seed), item, label: `${topics.find((t) => t.id === item.topic).unit} · 시작점 찾기`, progress: [d.index, d.items.length], diag: true, signal,
    persist: () => app.save(),
    onDone(r) {
      item.ok = r.ok; delete item.ink; d.index += 1;
      s.attempts.push({ day: ymd(), topic: item.topic, gen: item.gen, clean: r.ok, sec: r.sec, diag: true });
      if (d.index >= d.items.length) { s.topics = diagnosisStates(topics, d, s.topics); s.diagDone = true; if (!s.session?.index) s.session = null; }
      app.save(); app.render();
    },
  });
}
