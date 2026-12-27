import { topicById } from '../content/index.js';
import { check, answerText } from '../engine/answer.js';
import { HELP, REVIEW, problemPrompt, reviewPrompt } from '../ask.js';
import { $, $$, esc, fmt } from '../ui.js';
import { openAI, openDialog } from './ai.js';
import { icon } from '../icons.js';
import { fitInk, hasInk, inkHtml, mountInk } from '../ink.js';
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
export const figHtml = (fig) => (fig ? `<div class="qfig">${fig}</div>` : '');
export const problemHtml = (a) => `<p class="exq">${fmt(a.text)}</p>${figHtml(a.fig)}${a.options ? `<p>${a.options.map((o, i) => `${i + 1}) ${fmt(o)}`).join('<br>')}</p>` : ''}`;
// 문제와 그 위에 쓴 풀이. 쓴 것이 없으면 문제만
export const withInk = (a) => (hasInk(a.ink) ? `${inkHtml(a.ink, `<h1 class="qtext">${fmt(a.text)}</h1>${figHtml(a.fig)}`)}${a.options ? `<p>${a.options.map((o, i) => `${i + 1}) ${fmt(o)}`).join('　')}</p>` : ''}` : problemHtml(a));
export const askReview = (rec, onUse) => openAI({ title: '틀린 이유 찾아보기', asks: REVIEW, placeholder: '예: 풀이 두 번째 줄을 모르겠어', build: (x) => reviewPrompt({ rec, ...x }), onUse,
  card: () => `${withInk(rec)}<p><b>내가 쓴 답</b> ${rec.tried.map(fmt).join(' / ')}</p><p><b>정답</b> ${fmt(rec.answer)}<br>${fmt(rec.solution)}</p>` });
export function openSummary(topic) {
  openDialog(`<p class="eyebrow">${esc(topic.unit)}</p><h2>${esc(topic.name)}</h2>${hasVideo(topic.id) ? '<div id="v"></div>' : ''}${topic.concept.lines.map((l) => `<p>${fmt(l)}</p>`).join('')}<p class="note"><b>자주 틀려요</b> ${fmt(topic.concept.trap)}</p>`,
    (d, signal) => { if ($('#v', d)) mountPlayer($('#v', d), topic.id, signal); });
}

// item에 푼 과정을 남겨 새로고침해도 이어진다.
export function renderQuestion(root, { q, item, label, progress, diag, signal, persist, onDone, onAsk, onLater, onBack, memo }) {
  item.tried ??= []; item.hints ??= 0;
  const a = q.answer; const choice = a.kind === 'choice'; const topic = topicById[item.topic]; const keys = choice ? [] : keysFor(a, topic.unitNo); const four = keys.includes('/');
  const started = Date.now();
  let input = ''; let locked = false;
  root.innerHTML = `
  <div class="progress" role="progressbar" aria-label="진행" aria-valuemin="0" aria-valuemax="${progress[1]}" aria-valuenow="${progress[0]}"><i style="width:${(progress[0] / progress[1]) * 100}%"></i></div>
  <div class="solve">
    <section class="card question">
      <p class="meta"><b>${esc(label)}</b><span>${diag ? '' : `${LEVEL[q.level]} · `}${progress[0] + 1} / ${progress[1]}</span></p>
      ${memo ? `<button id="memo" aria-pressed="false">${icon('pen')}<span>풀이 쓰기</span></button>` : ''}
      <div class="zone"><h1 class="qtext">${fmt(q.text)}</h1>${figHtml(q.fig)}</div>
      ${choice ? `<div class="choices">${a.options.map((o, i) => `<button data-choice="${i}" aria-pressed="false"><span>${i + 1}</span>${fmt(o)}</button>`).join('')}</div>` : ''}
      <div id="help"></div>
      ${diag ? '' : `<div class="under"><button class="quiet" id="summary">설명과 영상 다시 보기</button>${onBack ? '<button class="quiet" id="past1">지난 문제 보기</button>' : ''}</div>`}
    </section>
    <section class="answer" aria-label="답 쓰기">
      ${choice ? '' : `<div class="field" id="field" role="textbox" aria-label="내 답" aria-readonly="true"><span id="val"></span><button data-key="back" aria-label="한 글자 지우기">${icon('erase')}</button><button data-key="clear">모두<br>지우기</button></div>
      ${a.kind === 'factor' ? '<p class="tip">예: 2<sup>3</sup>×5는 <kbd>2</kbd> <kbd>지수</kbd> <kbd>3</kbd> <kbd>×</kbd> <kbd>5</kbd></p>' : ''}
      ${a.kind === 'expr' ? `<p class="tip">${/π/.test(a.value) ? 'π는 숫자 뒤에 붙여 써요. 예: 12π' : '분수는 1/2처럼 / 키로 써요.'}</p>` : ''}${a.kind === 'point' ? '<p class="tip">x좌표, y좌표 순서로 써요. 예: 3, −2</p>' : ''}
      <div class="pad ${four ? 'wide4' : ''}">${keys.map((k) => (k ? `<button data-key="${k}" ${four && k === '0' ? `style="grid-column:span ${Math.max(1, 17 - keys.length)}"` : ''}>${KEY_LABEL[k] || k}</button>` : '<span></span>')).join('')}</div>`}
      <div id="feedback" aria-live="polite"></div><div class="actions"><button class="primary" id="submit">${diag ? '답 내기' : '확인'}</button><div class="minor"><button id="giveup">모르겠어요</button>${onLater ? '<button id="later">나중에 풀기</button>' : ''}</div></div>
    </section>
  </div>`;

  const fb = $('#feedback', root); const help = $('#help', root); const field = $('#field', root);
  const show = () => {
    if (choice) $$('[data-choice]', root).forEach((b) => b.setAttribute('aria-pressed', b.dataset.choice === String(input)));
    else $('#val', field).innerHTML = `${a.prefix ? `<span class="pre">${fmt(a.prefix)}</span>` : ''}${input ? `${fmt(input)}<i class="caret"></i>` : '<span class="ph">여기에 답이 보여요</span>'}${a.suffix ? `<span class="suf">${fmt(a.suffix)}</span>` : ''}`;
  };
  const asked = (own) => { item.gpt = true; persist(); onAsk?.(q.text, own); };
  const finish = (ok) => {
    const r = { ok, clean: ok && item.tried.length === 1 && !item.hints && !item.gpt && !item.sol, sec: Math.min(600, Math.round((Date.now() - started) / 1000)) };
    locked = true; const box = $('.answer .choices', root); if (box) $('.zone', root).after(box);
    if (diag) { onDone(r); return; }
    $('.answer', root).innerHTML = `<div class="result ${ok ? 'good' : ''}"><p class="big">${ok ? (r.clean ? '혼자서 맞혔어요!' : '끝까지 풀어냈어요!') : '풀이를 보고 이해해 봐요.'}</p>
      <p>${r.clean ? '' : '오답에 모아 뒀어요. 내일부터 숫자를 바꿔 다시 나와요.'}</p><button class="primary" id="next">다음</button>${r.clean ? '' : '<button id="why">왜 틀렸는지 챗GPT와 찾기</button>'}</div>`;
    $$('[data-choice]', root).forEach((b) => { b.disabled = true; });
    fb.innerHTML = '';
    help.innerHTML = `<div class="solution"><h2>풀이</h2><p>${fmt(q.solution)}</p><p><b>답</b> ${fmt(answerText(a))}</p></div>`;
    $('#next', root).onclick = () => onDone(r);
    if ($('#why', root)) $('#why', root).onclick = () => askReview({ text: q.text, fig: q.fig, alt: q.alt, ink: item.ink, options: a.options, tried: item.tried, answer: answerText(a), solution: q.solution }, asked);
    $('#next', root).focus({ preventScroll: true });
  };
  // 새로 열린 힌트가 화면 아래나 세로 화면의 숫자판에 가리면 그만큼만 올린다
  const reveal = () => { const r = help.getBoundingClientRect().bottom; const p = $('.answer', root); const low = getComputedStyle(p).bottom === '0px' && innerWidth <= 820 ? p.getBoundingClientRect().top : innerHeight; if (r > low - 12) window.scrollBy(0, r - low + 12); };
  const drawHelp = () => {
    if (diag || locked) return;
    const opened = q.hints.slice(0, item.hints).map((h, i) => `<p class="hint"><b>힌트 ${i + 1}</b>${fmt(h)}</p>`).join('');
    help.innerHTML = `${opened}${item.tried.length ? `<div class="row">${item.hints < q.hints.length ? `<button id="hint">힌트 ${item.hints + 1} 보기</button>` : ''}<button id="gpt">챗GPT에 물어보기</button>${item.hints < q.hints.length ? '' : '<button class="quiet" id="sol">풀이 보기</button>'}</div>` : ''}`;
    const on = (id, f) => { const b = $(id, help); if (b) b.onclick = f; };
    on('#hint', () => { item.hints += 1; persist(); drawHelp(); reveal(); });
    on('#sol', () => { item.sol = true; persist(); finish(false); });
    on('#gpt', () => {
      const tried = item.tried.filter((t) => t !== '모르겠어요');
      openAI({ title: '챗GPT에 물어보기', asks: HELP, ownLabel: '어디에서 막혔나요? 한 줄만 써도 좋아요.', placeholder: '예: 소인수분해는 했는데 그다음을 모르겠어',
        build: (x) => problemPrompt({ q, tried, ...x }), short: (x) => `답은 말하지 마. ${x}`, onUse: asked,
        card: () => `${withInk({ text: q.text, fig: q.fig, ink: item.ink, options: a.options })}<p><b>내가 쓴 답</b> ${tried.map(fmt).join(' / ') || '아직 못 썼어요'}</p>` });
    });
  };
  const press = (k) => {
    if (locked) return;
    if (k === 'back') input = input.slice(0, -1);
    else if (k === 'clear') input = '';
    else if (input.length < 60) input += k;
    fb.innerHTML = ''; show();
  };
  const submit = () => {
    if (locked) return;
    const res = check(a, input);
    if (res.invalid) { fb.innerHTML = `<p class="note">${fmt(res.msg)}</p>`; return; }
    item.tried.push(choice ? a.options[input] : input); persist();
    if (res.ok || diag) { finish(res.ok); return; }
    fb.innerHTML = `<p class="note miss">${res.msg ? fmt(res.msg) : '아직 아니에요. 다시 생각해 보거나 힌트를 열어 보세요.'}</p>`;
    input = ''; show(); drawHelp();
  };
  $$('[data-choice]', root).forEach((b) => { b.onclick = () => { if (!locked) { input = b.dataset.choice; fb.innerHTML = ''; show(); } }; });
  $$('[data-key]', root).forEach((b) => { b.onclick = () => press(b.dataset.key); });
  $('#submit', root).onclick = submit;
  if ($('#summary', root)) $('#summary', root).onclick = () => openSummary(topic);
  if (onLater) $('#later', root).onclick = onLater;
  if (onBack && $('#past1', root)) $('#past1', root).onclick = onBack;
  $('#giveup', root).onclick = () => {
    item.tried.push('모르겠어요'); persist();
    if (diag) { finish(false); return; }
    fb.innerHTML = '<p class="note">괜찮아요. 힌트를 하나씩 열어 보세요.</p>';
    drawHelp();
  };
  document.addEventListener('keydown', (e) => {
    if (locked || choice || $('dialog[open]') || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === 'Backspace') { e.preventDefault(); press('back'); return; }
    if (e.key === 'Enter' && !e.target.closest?.('button,a')) { submit(); return; }
    const k = e.key === '*' ? '×' : e.key;
    if (k && keys.includes(k)) press(k);
  }, { signal });
  // 풀이판은 필요할 때만 연다. 한 번 열면 다음 문제에서도 열려 있다
  if (memo) {
    const zone = $('.zone', root); const box = $('.choices', root); let off = null;
    const set = (on) => {
      $('#memo', root).setAttribute('aria-pressed', on); $('#memo span', root).textContent = on ? '풀이 접기' : '풀이 쓰기'; $('.solve', root).classList.toggle('memo', on);
      if (box && !locked) (on ? $('.answer', root).prepend(box) : zone.after(box));
      if (on) off = mountInk(zone, { ink: item.ink, signal, onChange: (ink) => { if (ink) item.ink = ink; else delete item.ink; persist(); } }); else { off?.(); off = null; }
    };
    $('#memo', root).onclick = () => { memo.set(!off); set(!off); };
    if (memo.on) set(true);
  }
  show();
  if (item.sol) finish(false); else drawHelp();
}
