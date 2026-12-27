import { topicById } from '../content/index.js';
import { learnPrompt, teachPrompt } from '../ask.js';
import { emptyTopic } from '../engine/mastery.js';
import { icon } from '../icons.js';
import { $, $$, esc, fmt } from '../ui.js';
import { openAI } from './ai.js';
import { hasVideo, mountPlayer, videoLength } from './player.js';

const MORE = [{ label: '더 쉽게 설명해 줘', ask: '방금 배운 내용을 초등학생도 알 수 있게, 생활 속 예를 하나 들어 다시 설명해 줘.' }, { label: '퀴즈 내 줘', ask: '방금 배운 내용으로 쉬운 퀴즈를 한 번에 하나씩 세 개 내 줘. 틀리면 힌트를 줘.' }];

// 영상 → 설명 여러 장 → 함께 풀기 → 내 말로 설명하기
export function pagesOf(topic) {
  const l = topic.lesson;
  return [...(hasVideo(topic.id) ? [{ kind: 'video', title: '영상으로 먼저 보기' }] : []), ...l.pages.map((p) => ({ kind: 'explain', ...p })),
    ...l.examples.map((e, i) => ({ kind: 'example', title: `함께 풀기 ${i + 1}`, ...e })), { kind: 'teach', title: '내 말로 설명하기' }];
}
const NAME = { video: '영상', explain: '설명', example: '예제', teach: '정리' };
const stepName = (pages, i) => { const k = pages[i].kind; const same = pages.filter((x) => x.kind === k); return `${NAME[k]}${same.length > 1 ? ` ${same.indexOf(pages[i]) + 1}` : ''}`; };
export function renderLesson(root, app, topic, signal, onDone, doneLabel) {
  const s = app.state; const pages = pagesOf(topic);
  const pos = (s.lessons[topic.id] ??= { page: 0, explain: '' });
  if (pos.page >= pages.length) pos.page = 0;
  // 한 번 지나온 장은 언제든 오갈 수 있다
  const seen = Math.max(pos.max || 0, pos.page); const visited = pos.page < seen; pos.max = seen;
  const p = pages[pos.page]; const lastPage = pos.page === pages.length - 1;
  app.unit(topic.unitNo); app.title(topic.name); app.topic = topic.id; history.replaceState({ topic: topic.id, page: pos.page }, '');
  root.innerHTML = `<nav class="stepnav" aria-label="수업 차례">${pages.map((x, i) => `<button data-page="${i}" ${i === pos.page ? 'aria-current="step"' : ''} ${i > seen ? 'disabled' : ''} class="${i < seen ? 'done' : ''}" aria-label="${i + 1}번째: ${esc(x.title)}">${stepName(pages, i)}</button>`).join('')}</nav>
    <article class="card lesson"><p class="meta"><b>${esc(topic.unit)} · ${esc(topic.name)}</b><span>${pos.page + 1} / ${pages.length}</span></p><h1>${esc(p.title)}</h1><div id="body"></div>
    </article><div class="pager"><button id="prev" ${pos.page ? '' : 'disabled'}>${icon('back')}이전</button><span id="why2" class="tip"></span><button class="quiet" id="skip" hidden>건너뛰기</button><button class="primary" id="next">${lastPage ? doneLabel : '다음'}${icon('next')}</button></div>`;
  const body = $('#body', root); const next = $('#next', root);
  const move = (n) => { pos.page = n; app.save(); history.pushState({ topic: topic.id, page: n }, ''); app.render(); };
  const block = (why) => { next.disabled = !visited && !!why; $('#skip', root).hidden = !next.disabled; $('#why2', root).textContent = next.disabled ? why : ''; };
  $('#prev', root).onclick = () => move(pos.page - 1); $('#skip', root).onclick = () => move(pos.page + 1);
  $$('[data-page]', root).forEach((b) => { b.onclick = () => move(Number(b.dataset.page)); });
  $('.stepnav [aria-current]', root).scrollIntoView({ block: 'nearest', inline: 'center' });
  const finish = () => { pos.page = 0; s.topics[topic.id] = { ...(s.topics[topic.id] || emptyTopic()), concept: true }; app.save(); onDone(); };
  if (!lastPage) app.quick.push({ i: 'later', t: '설명 건너뛰고 문제로', f: finish });
  next.onclick = () => {
    if (!lastPage) { move(pos.page + 1); return; }
    finish();
  };
  const aiCard = (label) => `<aside class="aicard"><div><b>챗GPT와 더 알아보기</b><span>${esc(label)}</span></div><button id="ai">질문하기</button></aside>`;

  if (p.kind === 'video') {
    body.innerHTML = `<div id="video"></div><p>${esc(topic.lesson.goal)} <span class="tip">(${videoLength(topic.id)})</span></p><a class="ebs" href="${topic.ebsLink.url}" target="_blank" rel="noopener">${esc(topic.ebsLink.label)} 보러 가기</a>`;
    mountPlayer($('#video', root), topic.id, signal);
  } else if (p.kind === 'explain') {
    body.innerHTML = `<div class="two"><div>${p.lines.map((l) => `<p>${fmt(l)}</p>`).join('')}</div>${p.visual}</div>
      <section class="check"><h2>바로 확인</h2><p>${fmt(p.check.q)}</p><div class="opts">${p.check.options.map((o, i) => `<button data-o="${i}">${fmt(o)}</button>`).join('')}</div><div id="why" aria-live="polite"></div></section>${aiCard(p.ai.label)}`;
    // 핵심 말 두 곳에만 형광펜. 수식이 섞인 말은 분수선과 부호를 가리지 않게 뺀다
    $$('.two strong', body).filter((x) => !x.children.length && /^[가-힣\s]+$/.test(x.textContent)).slice(0, 2).forEach((x) => x.classList.add('mark'));
    const right = () => { pos.passed = { ...pos.passed, [pos.page]: true }; app.save(); block(''); };
    block(pos.passed?.[pos.page] ? '' : '아래 ‘바로 확인’을 풀면 넘어가요');
    $$('[data-o]', root).forEach((b) => { b.onclick = () => {
      const ok = Number(b.dataset.o) === p.check.index;
      b.classList.add(ok ? 'right' : 'miss');
      $('#why', root).innerHTML = `<p class="note ${ok ? 'ok' : ''}"><b>${ok ? '맞아요!' : '다시 생각해 봐요.'}</b> ${ok ? fmt(p.check.why) : '위 설명과 그림을 한 번 더 보고 다른 답을 골라 보세요.'}</p>`;
      if (ok) { $$('[data-o]', root).forEach((x) => { x.disabled = true; }); right(); }
    }; });
    $$('[data-cross]', root).forEach((b) => { b.onclick = () => {
      const n = Number(b.dataset.cross);
      $$('[data-n]', root).forEach((c) => { const k = Number(c.dataset.n); if (n === 1 ? k === 1 : k > n && k % n === 0) c.classList.add('cut'); });
      b.disabled = true;
      if ($$('[data-cross]', root).every((x) => x.disabled)) $$('[data-n]:not(.cut)', root).forEach((c) => c.classList.add('prime'));
    }; });
    $('#ai', root).onclick = () => openAI({ title: '챗GPT와 더 알아보기', asks: [p.ai, ...MORE], placeholder: '예: 두 번째 문장이 이해가 안 돼',
      build: ({ ask, own }) => learnPrompt({ topic: `${topic.unit} - ${topic.title}`, page: p.title, lines: p.lines, ask, own }),
      card: () => `<h2>${esc(p.title)}</h2>${p.lines.map((l) => `<p>${fmt(l)}</p>`).join('')}${p.visual}`, onHelp: () => app.logAsk(`${topic.title} - ${p.title}`) });
  } else if (p.kind === 'example') {
    let n = 0;
    body.innerHTML = `<p class="exq">${fmt(p.q)}</p><p class="tip">머릿속으로 먼저 풀어 보고, 한 줄씩 열어서 맞춰 보세요.</p><ol id="steps" class="steps"></ol><button id="step">첫 줄 보기</button>${aiCard('이 풀이의 한 줄이 이해되지 않을 때')}`;
    block('풀이를 끝까지 열면 넘어가요');
    const show = () => {
      const [a, why] = p.steps[n++];
      $('#steps', root).insertAdjacentHTML('beforeend', `<li><p>${fmt(a)}</p><p class="why"><b>왜?</b> ${fmt(why)}</p></li>`);
      if (n >= p.steps.length) { $('#step', root).remove(); block(''); } else $('#step', root).textContent = '다음 줄 보기';
    };
    $('#step', root).onclick = show;
    // 아직 열지 않은 줄은 질문에 넣지 않는다
    $('#ai', root).onclick = () => { const lines = [p.q, ...p.steps.slice(0, n).map(([a], i) => `${i + 1}. ${a}`)]; openAI({ title: '풀이 물어보기', asks: [{ label: '한 줄씩 설명', ask: '이 풀이를 한 줄씩 왜 그렇게 하는지 설명해 줘. 한 줄이 끝날 때마다 내가 이해했는지 물어봐 줘.' }, { label: '비슷한 예제', ask: '같은 개념을 쓰지만 상황이나 묻는 방법이 다른 예제를 하나 내고, 단계마다 내가 답하게 해 줘.' }], placeholder: '예: 2번 줄에서 왜 3으로 나눠?',
      build: ({ ask, own }) => learnPrompt({ topic: `${topic.unit} - ${topic.title}`, page: p.title, lines, ask, own }), card: () => `<h2>${esc(p.title)}</h2>${lines.map((l) => `<p>${fmt(l)}</p>`).join('')}`, onHelp: () => app.logAsk(`${topic.title} - ${p.title}`) }); };
  } else {
    body.innerHTML = `<p>${fmt(topic.lesson.teach)}</p><label for="mine">선생님이 되어 설명해 보세요. 틀려도 괜찮아요.</label><textarea id="mine" rows="5" maxlength="600">${esc(pos.explain)}</textarea>
      <aside class="aicard"><div><b>챗GPT에게 확인받기</b><span>내 설명이 맞는지 보고, 빠진 점을 질문으로 알려 줘요.</span></div><button id="ai">질문하기</button></aside>
      <p class="tip">선생님 강의가 더 보고 싶으면 <a href="${topic.ebsLink.url}" target="_blank" rel="noopener">${esc(topic.ebsLink.label)}</a>를 보세요.</p>`;
    const mine = $('#mine', root);
    mine.oninput = () => { pos.explain = mine.value; app.save(); };
    $('#ai', root).onclick = () => openAI({ title: '내 설명 확인받기', asks: [{ label: '', ask: '내 설명에서 맞은 점을 말해 주고, 틀리거나 빠진 점은 질문으로 알려 줘.' }], ownLabel: '더 묻고 싶은 것 (안 써도 돼요)',
      build: ({ own }) => teachPrompt({ topic: `${topic.unit} - ${topic.title}`, task: topic.lesson.teach, mine: mine.value, own }),
      card: () => `<h2>${esc(topic.title)}</h2><p>${fmt(topic.lesson.teach)}</p><h2>내 설명</h2><p>${fmt(mine.value || '(아직 안 썼어요)')}</p>`, onHelp: () => app.logAsk(`${topic.title} - 내 말로 설명하기`) });
  }
}

// 주제 지도에서 직접 연 수업
export default function lesson(root, app, signal) {
  const topic = topicById[app.state.openTopic];
  if (!topic) { app.go('units', true); return; }
  renderLesson(root, app, topic, signal, () => app.startExtra(topic.id), '이 주제 문제 풀기');
}
