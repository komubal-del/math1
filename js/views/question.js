import { topicById } from '../content/index.js';
import { check, answerText, unitChoices, unitOf } from '../engine/answer.js';
import { CHECK_INK, HELP, LOOK, REVIEW, TELL, problemPrompt, reviewPrompt, triedList } from '../ask.js';
import { $, $$, esc, fmt } from '../ui.js';
import { openAI, openDialog } from './ai.js';
import { icon } from '../icons.js';
import { hasInk, inkHtml, inkSpans, mountInk } from '../ink.js';
import { hasVideo, mountPlayer } from './player.js';

const LEVEL = { 1: '기본', 2: '응용', 3: '심화' };
// 답 모양이 힌트가 되지 않게, 1단원이 아니면 수를 쓰는 문제에 항상 부호·분수·소수점 키를 보여 준다
const keysFor = (a, unitNo) => {
  const power = a.kind === 'factor' || a.allowExpr;
  if (unitNo > 1 && !power) {
    const v = a.kind === 'expr' ? (a.vars || [...new Set(String(a.value).match(/[a-zπ]/g) || [])]) : [];
    const last = a.kind === 'expr' ? ['+', '.', ...v] : a.kind === 'num' ? ['.'] : [',', '.'];
    return ['7', '8', '9', '-', '4', '5', '6', '/', '1', '2', '3', last[0], '0', ...last.slice(1)];
  }
  return ['7', '8', '9', '4', '5', '6', '1', '2', '3', a.kind === 'set' ? ',' : power ? '×' : '', '0', power ? '^' : ''];
};
const KEY_LABEL = { '^': '지수', ',': '쉼표', '-': '−', '/': '분수 /' };
// 틀린 까닭을 스스로 고른다. 복습노트에 모여 자주 틀리는 습관이 보인다
export const WHY = ['계산 실수', '문제를 잘못 읽음', '개념이 헷갈림', '방법을 모름'];
export const whyChips = (on) => `<div class="chips why" role="group" aria-label="틀린 까닭">${WHY.map((w) => `<button data-why="${w}" aria-pressed="${w === on}">${w}</button>`).join('')}</div>`;
export const whyCount = (l) => WHY.map((w) => [w, l.filter((a) => a.why === w).length]).filter(([, n]) => n).sort((a, b) => b[1] - a[1]);
export const figHtml = (fig) => (fig ? `<div class="qfig">${fig}</div>` : '');
export const problemHtml = (a) => `<p class="exq">${fmt(a.text)}</p>${figHtml(a.fig)}${a.options ? `<p>${a.options.map((o, i) => `${i + 1}) ${fmt(o)}`).join('<br>')}</p>` : ''}`;
// 문제와 그 위에 쓴 풀이. 쓴 것이 없으면 문제만
export const withInk = (a) => (hasInk(a.ink) ? `${inkHtml(a.ink, `<h1 class="qtext">${fmt(a.text)}</h1>${figHtml(a.fig)}`)}${a.options ? `<p>${a.options.map((o, i) => `${i + 1}) ${fmt(o)}`).join('　')}</p>` : ''}` : problemHtml(a));
// 학생이 골라서 더 넣는 것. 글, 그림, 캡처에 똑같이 들어간다
const moreHtml = (a, x) => `${x.draft && a.draft ? `<p><b>아직 내지 않은 답</b> ${fmt(a.draft)}</p>` : ''}${x.solution ? `<p><b>정답</b> ${fmt(a.answer)}<br>${fmt(a.solution)}</p>` : ''}`;
// 그림으로 보낼 내용: 문제와 풀이, 보기, 낸 답. 앱 화면의 다른 것은 넣지 않는다
const shotOf = (a, tried, x) => ({ html: inkHtml(a.ink, `<h1 class="qtext">${fmt(a.text)}</h1>${figHtml(a.fig)}`), spans: inkSpans(a.ink), note: `중1 수학${a.where ? `(${a.where})` : ''} 문제와 내 풀이야. ${x.short} 답은 먼저 말하지 말고 질문 하나만 해 줘.${x.own.trim() ? ` 내 질문: ${x.own.trim()}` : ''}`,
  foot: `${a.options ? `<p>${a.options.map((o, i) => `${i + 1}) ${fmt(o)}`).join('　')}</p>` : ''}${tried ? `<p><b>내가 낸 답</b> ${tried}</p>` : ''}${moreHtml(a, x)}` });
const triedHtml = (l, options) => triedList(l, options).map(fmt).join(' / ');
// rec.ink에는 지금 고른 풀이 하나만 담겨 온다. again이면 다시 푼 풀이
export const askReview = (rec, { again = false, ...more } = {}) => openAI({ title: again ? '다시 푼 풀이 물어보기' : '틀린 이유 찾아보기', asks: hasInk(rec.ink) ? [CHECK_INK, ...REVIEW] : REVIEW, placeholder: '예: 풀이 두 번째 줄을 모르겠어',
  opts: [{ id: 'solution', label: '앱의 정답과 풀이도 넣기' }], build: (x) => reviewPrompt({ rec, again, ...x }), image: hasInk(rec.ink) ? (x) => shotOf(rec, again ? '' : triedHtml(rec.tried, rec.options), x) : null, ...more,
  card: (x) => `${withInk(rec)}${again ? '<p><b>다시 푼 풀이</b></p>' : `<p><b>내가 낸 답</b> ${triedHtml(rec.tried, rec.options) || '아직 못 냈어요'}</p>`}${moreHtml(rec, x)}` });
export function openSummary(topic) {
  openDialog(`<p class="eyebrow">${esc(topic.unit)}</p><h2>${esc(topic.name)}</h2>${hasVideo(topic.id) ? '<div id="v"></div>' : ''}${topic.concept.lines.map((l) => `<p>${fmt(l)}</p>`).join('')}<p class="note"><b>자주 틀려요</b> ${fmt(topic.concept.trap)}</p>`,
    (d, signal) => { if ($('#v', d)) mountPlayer($('#v', d), topic.id, signal); });
}

// item에 푼 과정을 남겨 새로고침해도 이어진다.
export function renderQuestion(root, { q, item, label, progress, diag, signal, persist, onDone, onAsk, onOpen, onLater, onBack }) {
  item.tried ??= []; item.hints ??= 0;
  const a = q.answer; const choice = a.kind === 'choice'; const topic = topicById[item.topic]; const keys = choice ? [] : keysFor(a, topic.unitNo); const four = keys.includes('/');
  const units = diag ? [] : unitChoices(a); // 단위도 학생이 고른다. 시작점 찾기에서는 적어 둔다
  const started = Date.now();
  let input = item.draft && (!choice || a.options[item.draft]) ? item.draft : ''; let locked = false; // 쓰던 답. 앱을 나갔다 와도 이어진다
  const keep = () => { if (input === '') delete item.draft; else item.draft = input; persist(); };
  if (!units.includes(item.unit)) delete item.unit;
  root.innerHTML = `
  <div class="progress" role="progressbar" aria-label="진행" aria-valuemin="0" aria-valuemax="${progress[1]}" aria-valuenow="${progress[0]}"><i style="width:${(progress[0] / progress[1]) * 100}%"></i></div>
  <div class="solve">
    <section class="question">
      <div class="qtop"><p class="meta"><b>${esc(label)}</b><span>${diag ? '' : `${LEVEL[q.level]} · `}${progress[0] + 1} / ${progress[1]}</span></p>
        ${diag ? '' : `<button class="quiet" id="summary">설명 보기</button>${onBack ? '<button class="quiet" id="past1">지난 문제</button>' : ''}`}</div>
      <div class="desk"><div class="zone"><div class="prob"><h1 class="qtext">${fmt(q.text)}</h1>${figHtml(q.fig)}</div></div></div>
    </section>
    <section class="answer" aria-label="답 쓰기"><button id="fold" aria-controls="panel"></button><div id="panel"><div id="help"></div><div class="padbox">
      ${choice ? `<div class="choices">${a.options.map((o, i) => `<button data-choice="${i}" aria-pressed="false"><span>${i + 1}</span><em>${fmt(o)}</em></button>`).join('')}</div>` : ''}
      ${choice ? '' : `<div class="field" id="field" role="textbox" aria-label="내 답" aria-readonly="true"><span id="val"></span><button data-key="back" aria-label="한 글자 지우기">${icon('erase')}</button><button data-key="clear" aria-label="답 모두 지우기">답<br>지우기</button></div>
      ${units.length ? `<div class="units" role="group" aria-label="단위 고르기"><span>단위</span>${units.map((u) => `<button data-unit="${u}" aria-pressed="${u === item.unit}">${fmt(u)}</button>`).join('')}</div>` : ''}
      ${a.kind === 'factor' ? '<p class="tip">예: 2<sup>3</sup>×5는 <kbd>2</kbd> <kbd>지수</kbd> <kbd>3</kbd> <kbd>×</kbd> <kbd>5</kbd></p>' : ''}
      ${a.kind === 'expr' ? `<p class="tip">${/π/.test(a.value) ? 'π는 숫자 뒤에 붙여 써요. 예: 12π' : '분수는 1/2처럼 / 키로 써요.'}</p>` : ''}${a.kind === 'point' ? '<p class="tip">x좌표, y좌표 순서로 써요. 예: 3, −2</p>' : ''}
      <div class="pad ${four ? 'wide4' : ''}">${keys.map((k) => (k ? `<button data-key="${k}" ${four && k === '0' ? `style="grid-column:span ${Math.max(1, 17 - keys.length)}"` : ''}>${KEY_LABEL[k] || k}</button>` : '<span></span>')).join('')}</div>`}
      <div id="feedback" aria-live="polite"></div><div class="actions"><button class="primary" id="submit">${diag ? '답 내기' : '확인'}</button><button class="primary" id="write">${choice ? '보기 고르기' : '답 쓰기'}</button><div class="minor"><button id="giveup">모르겠어요</button><button id="peek">힌트 보기</button>${onLater ? '<button id="later">나중에 풀기</button>' : ''}</div></div></div></div>
    </section>
  </div>`;

  const fb = $('#feedback', root); const help = $('#help', root); const field = $('#field', root);
  const sufText = () => (!units.length ? a.suffix : !item.unit ? '' : a.suffix === unitOf(a) ? item.unit : `(${item.unit})`);
  const show = () => {
    $$('[data-unit]', root).forEach((b) => b.setAttribute('aria-pressed', b.dataset.unit === item.unit));
    if (choice) $$('[data-choice]', root).forEach((b) => b.setAttribute('aria-pressed', b.dataset.choice === String(input)));
    else $('#val', field).innerHTML = `${a.prefix ? `<span class="pre">${fmt(a.prefix)}</span>` : ''}${input ? `${fmt(input)}<i class="caret"></i>` : '<span class="ph">답 쓰기</span>'}${sufText() ? `<span class="suf">${fmt(sufText())}</span>` : ''}`;
    foldText();
  };
  // 답 칸 접고 펼치기. 같은 화면을 감추기만 해서 쓰던 답과 필기, 되돌리기가 그대로 남는다
  const solve = $('.solve', root); const panel = $('#panel', root); const foldBtn = $('#fold', root); let opened = true;
  const foldText = () => {
    const mine = choice ? (input === '' ? '' : `고른 답 ${Number(input) + 1}번`) : input ? `내 답 ${a.prefix ? `${fmt(a.prefix)} ` : ''}${fmt(input)}` : '';
    foldBtn.innerHTML = opened ? `<span>${locked ? '풀이 접기' : '접기'}</span>${icon('down')}` : `${mine && !locked ? `<b>${mine}</b>` : ''}<span>${locked ? '풀이 보기' : choice ? '보기 열기' : '답 쓰기'}</span>${icon('up')}`;
  };
  const setOpen = (on) => { opened = on; panel.hidden = !on; foldBtn.setAttribute('aria-expanded', on); solve.classList.toggle('open', on); foldText(); place(); };
  // 화면이 낮아 힌트와 숫자판이 함께 들어가지 않으면(.tight) 한 번에 하나만 크게 보여 준다. reading이면 힌트, 아니면 숫자판
  let reading = item.tried.length > 0 && !input;
  const fitHelp = () => {
    solve.classList.remove('tight', 'reading'); if (locked || !opened || !help.innerHTML) return;
    const tight = help.scrollHeight > help.clientHeight + 2 || panel.scrollHeight > panel.clientHeight + 2;
    solve.classList.toggle('tight', tight); solve.classList.toggle('reading', tight && reading);
  };
  const read = (on) => { if (reading === on) return; reading = on; place(); if (on) reveal(); };
  // 가로로 넓으면 오른쪽, 아니면 아래에서 연다. 가려진 만큼 아래를 비워 끝까지 밀어 볼 수 있게 한다
  const place = () => {
    const wide = innerWidth >= 1020 && innerWidth > innerHeight; solve.classList.toggle('side', wide); solve.classList.toggle('low', !wide); fitHelp();
    const res = $('.solve>.result', root)?.offsetHeight || 0; solve.style.setProperty('--res', `${res}px`);
    solve.style.paddingBottom = `${res + (wide ? (opened ? 0 : foldBtn.offsetHeight + 28) : $('.answer', root).offsetHeight) + 12}px`; ink?.layout();
  };
  // 챗GPT를 연 것(out)과 도움받은 것(gpt)은 다르다. 도움은 학생이 직접 알려 줄 때 한 번만 적는다
  const out = () => { if (!item.out) { item.out = true; persist(); } };
  const gotHelp = () => { if (item.gpt) return; item.gpt = true; persist(); onAsk?.(q.text); };
  // 빠른 메뉴에서 바로 물어볼 때 쓴다. 이 문제에 도움이 됐는지는 학생이 고른다. 채점이 끝난 문제는 넘기지 않는다
  const where = `${topic.unit} · ${topic.name}`;
  if (!diag) onOpen?.(() => (locked ? null : { helped: !!item.gpt, onOut: out, onHelp: gotHelp, wasOut: !!item.out, undoOut: () => { delete item.out; persist(); } }));
  const finish = (ok) => {
    const alone = () => ok && item.tried.length === 1 && !item.hints && !item.gpt && !item.sol;
    const r = { ok, clean: alone(), sec: Math.min(600, Math.round((Date.now() - started) / 1000)) };
    locked = true; delete item.draft; delete item.unit; if (!diag) persist();
    if (diag) { onDone(r); return; }
    // 풀이는 내 글씨 옆에, 결과는 아래 줄에 크게 보여 준다
    const wrote = hasInk(item.ink); $('.padbox', root).remove(); solve.classList.add('checked'); let went = false;
    // 채점한 뒤에 도움받았다고 알려 줘도 화면, 점수, 기록이 같은 말을 하도록 결과를 통째로 다시 그린다
    const result = () => { r.clean = alone(); $('.solve>.result', root)?.remove();
    help.innerHTML = `<div class="solution"><h2>바른 풀이</h2><p>${fmt(q.solution)}</p><p class="ans"><b>답</b> ${fmt(answerText(a))}</p></div>
      ${r.clean ? '' : `<div class="whybox"><h2>왜 막혔을까요?</h2>${wrote ? '<p class="tip">내 풀이와 비교하고, 틀린 줄에 빨간 펜으로 표시해 보세요.</p>' : ''}${whyChips(item.why)}</div>`}${choice ? `<div class="choices">${a.options.map((o, i) => `<button disabled class="${i === a.index ? 'right' : a.options[i] === item.tried.at(-1) ? 'miss' : ''}"><span>${i === a.index ? icon('check') : i + 1}</span><em>${fmt(o)}</em></button>`).join('')}</div>` : ''}`;
    $('.solve', root).insertAdjacentHTML('beforeend', `<div class="result ${ok ? 'good' : ''}"><div><p class="big">${ok ? (r.clean ? '맞았어요!' : '끝까지 풀어냈어요!') : '풀이를 보고 이해해 봐요.'}</p>
      <p>${r.clean ? '혼자 힘으로 한 번에 풀었어요.' : wrote ? '내가 쓴 풀이도 복습노트에 담았어요.' : '복습노트에 담았어요. 내일부터 숫자를 바꿔 다시 나와요.'}${ok && item.gpt ? ' 챗GPT에 도움받았다고 적었어요.' : ''}</p>${r.clean && item.out ? '<p class="didhelp">챗GPT에 물어보려던 문제예요. <button id="didhelp">도움받았어요</button></p>' : ''}</div>${r.clean ? '' : '<button id="why">챗GPT와 이유 찾기</button>'}<button class="primary" id="next">다음${icon('next')}</button></div>`);
    $$('[data-why]', root).forEach((b) => { b.onclick = () => { item.why = item.why === b.dataset.why ? '' : b.dataset.why; persist(); $$('[data-why]', root).forEach((x) => x.setAttribute('aria-pressed', x.dataset.why === item.why)); }; });
    if (!r.clean) ink?.pick('r');
    help.scrollTop = 0; setOpen(true); $('#next', root).onclick = () => { if (!went) { went = true; onDone(r); } };
    if ($('#why', root)) $('#why', root).onclick = () => askReview({ text: q.text, fig: q.fig, alt: q.alt, ink: item.ink, options: a.options, tried: item.tried, answer: answerText(a), solution: q.solution }, { owner: item, slot: 'review', helped: !!item.gpt, onOut: out, onHelp: gotHelp });
    if ($('#didhelp', root)) $('#didhelp', root).onclick = () => { gotHelp(); result(); };
    $('#next', root).focus({ preventScroll: true }); };
    result();
  };
  const reveal = () => { help.scrollTop = help.scrollHeight; };
  let ink = null;
  const drawHelp = () => {
    if (diag || locked) return;
    const shown = q.hints.slice(0, item.hints).map((h, i) => `<p class="hint"><b>힌트 ${i + 1}</b>${fmt(h)}</p>`).join('');
    help.innerHTML = `${shown ? `<div class="hints">${shown}</div>` : ''}${item.tried.length ? `<div class="row">${item.hints < q.hints.length ? `<button id="hint">힌트 ${item.hints + 1} 보기</button>` : ''}<button id="gpt">챗GPT에 물어보기</button>${item.hints < q.hints.length ? '' : '<button class="quiet" id="sol">풀이 보기</button>'}</div>` : ''}`;
    const on = (id, f) => { const b = $(id, help); if (b) b.onclick = f; };
    on('#hint', () => { item.hints += 1; persist(); drawHelp(); reading = true; place(); reveal(); });
    on('#sol', () => { item.sol = true; persist(); finish(false); });
    on('#gpt', () => {
      const ink2 = hasInk(item.ink); const seen = q.hints.slice(0, item.hints); const draft = input === '' ? '' : choice ? `${Number(input) + 1}번 (${a.options[input]})` : input;
      const now = { text: q.text, fig: q.fig, ink: item.ink, options: a.options, where, draft }; const done = triedHtml(item.tried, a.options);
      openAI({ title: '챗GPT에 물어보기', asks: [...HELP, ink2 ? LOOK : TELL], owner: item, helped: !!item.gpt, onOut: out, onHelp: gotHelp, closeLabel: '닫고 문제 계속 풀기', ownLabel: '어디에서 막혔나요? 한 줄만 써도 좋아요.', placeholder: '예: 소인수분해는 했는데 그다음을 모르겠어',
        opts: draft ? [{ id: 'draft', label: '아직 내지 않은 답도 넣기' }] : [], build: (x) => problemPrompt({ q, tried: item.tried, hints: seen, ...x, topic: where, draft: x.draft ? draft : '' }),
        image: ink2 ? (x) => shotOf(now, done, x) : null, card: (x) => `${withInk(now)}<p><b>내가 낸 답</b> ${done || '아직 못 냈어요'}</p>${moreHtml(now, x)}` });
    });
  };
  const press = (k) => {
    if (locked) return; if (!opened) setOpen(true); read(false);
    if (k === 'back') input = input.slice(0, -1);
    else if (k === 'clear') input = '';
    else if (input.length < 60) input += k;
    fb.innerHTML = ''; show(); keep();
  };
  const submit = () => {
    if (locked) return;
    let res = check(a, input);
    // 단위를 안 골랐거나 단위만 다르면 틀린 답으로 세지 않고 다시 고르게 한다
    if (!res.invalid && units.length && !item.unit) res = { invalid: true, msg: '단위도 골라 주세요.' };
    else if (res.ok && units.length && item.unit !== unitOf(a)) res = { invalid: true, msg: '수나 식은 맞아요. 단위를 다시 골라 보세요.' };
    if (res.invalid) { fb.innerHTML = `<p class="note">${fmt(res.msg)}</p>`; return; }
    item.tried.push(choice ? a.options[input] : input); delete item.draft; persist();
    if (res.ok || diag) { finish(res.ok); return; }
    fb.innerHTML = `<p class="note miss">${res.msg ? fmt(res.msg) : '아직 아니에요. 다시 생각해 보거나 힌트를 열어 보세요.'}</p>`;
    input = ''; reading = true; show(); drawHelp(); place(); reveal();
  };
  $$('[data-choice]', root).forEach((b) => { b.onclick = () => { if (!locked) { input = b.dataset.choice; fb.innerHTML = ''; show(); keep(); } }; });
  $$('[data-key]', root).forEach((b) => { b.onclick = () => press(b.dataset.key); });
  $$('[data-unit]', root).forEach((b) => { b.onclick = () => { if (!locked) { item.unit = b.dataset.unit; fb.innerHTML = ''; show(); persist(); } }; });
  if (field) field.addEventListener('click', () => read(false));
  $('#write', root).onclick = () => { fb.innerHTML = ''; read(false); }; $('#peek', root).onclick = () => { fb.innerHTML = ''; read(true); };
  $('#submit', root).onclick = submit;
  if ($('#summary', root)) $('#summary', root).onclick = () => openSummary(topic);
  if (onLater) $('#later', root).onclick = onLater;
  if (onBack && $('#past1', root)) $('#past1', root).onclick = onBack;
  foldBtn.onclick = () => setOpen(!opened);
  $('#giveup', root).onclick = () => {
    if (locked) return;
    item.tried.push('모르겠어요'); persist();
    if (diag) { finish(false); return; }
    fb.innerHTML = '<p class="note">괜찮아요. 힌트를 하나씩 열어 보세요.</p>';
    reading = true; drawHelp(); place(); reveal();
  };
  document.addEventListener('keydown', (e) => {
    if (locked || choice || $('dialog[open]') || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === 'Backspace') { e.preventDefault(); press('back'); return; }
    if (e.key === 'Enter' && !e.target.closest?.('button,a')) { if (opened) submit(); else setOpen(true); return; }
    const k = e.key === '*' ? '×' : e.key;
    if (k && keys.includes(k)) press(k);
  }, { signal });
  // 화면 전체가 종이다. 펜으로 어디든 바로 쓴다
  ink = mountInk($('.zone', root), { ink: item.ink, signal, full: () => solve.clientWidth, minH: () => Math.max(420, innerHeight - 210), bottom: () => ($('.solve>.result', root)?.offsetHeight || 0) + (solve.classList.contains('low') ? $('.answer', root).offsetHeight : 0), onChange: (x) => { if (x) item.ink = x; else delete item.ink; persist(); } });
  // 쓰는 동안 손바닥이 답 칸에 닿아도 눌리지 않는다
  solve.addEventListener('click', (e) => { if (ink.busy()) { e.stopPropagation(); e.preventDefault(); } }, true);
  show(); setOpen(choice || item.tried.length > 0 || item.hints > 0 || input !== '');
  const ro = new ResizeObserver(place); ro.observe($('.answer', root)); window.addEventListener('resize', place, { signal }); signal.addEventListener('abort', () => ro.disconnect(), { once: true });
  if (item.sol) finish(false); else { drawHelp(); place(); if (reading) reveal(); }
}
