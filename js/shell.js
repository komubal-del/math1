// 어느 화면에서나 같은 자리에 있는 것: 왼쪽 메뉴, 배우는 중의 위쪽 줄, 빠른 메뉴, 짧은 알림
import { units } from './content/index.js';
import { USERS } from './engine/store.js';
import { isIn } from './engine/attend.js';
import { ymd } from './engine/scheduler.js';
import { freePrompt } from './ask.js';
import { icon } from './icons.js';
import { $, $$, esc } from './ui.js';
import { openAI } from './views/ai.js';

export const MENU = {
  kid: [['today', '오늘'], ['units', '단원'], ['wrong', '복습노트'], ['notes', '개념'], ['attend', '출석체크']],
  dad: [['parent', '현황'], ['wrong', '복습노트'], ['settings', '설정']],
};
export const FOCUS = ['lesson', 'learn', 'diagnosis'];

export function renderShell(app, name) {
  const user = app.user; const focus = FOCUS.includes(name); const rail = $('#rail'); const bar = $('#bar');
  document.body.dataset.view = name; document.body.classList.toggle('focus', focus); document.body.classList.toggle('bare', !user);
  rail.hidden = !user || focus; bar.hidden = !user || !focus;
  // 숨은 쪽은 비운다. 같은 이름의 빠른 메뉴 단추가 남으면 보이지 않는 단추에 동작이 붙는다
  if (rail.hidden) rail.innerHTML = ''; if (bar.hidden) bar.innerHTML = '';
  if (!rail.hidden) {
    const came = isIn(app.state.days, ymd(), ymd()); const left = app.state.attempts.filter((a) => a.text && !a.resolved).length;
    rail.innerHTML = `<a class="brand" href="#${MENU[user][0][0]}">오늘의<br>수학</a>${MENU[user].map(([id, label]) => `<a href="#${id}" ${id === name ? 'aria-current="page"' : ''}>${icon(id)}<span>${label}</span>${id === 'wrong' && left ? `<em aria-label="남은 문제 ${left}개">${left > 99 ? '99+' : left}</em>` : ''}${id === 'attend' && !came ? '<em class="dot" aria-label="오늘 도장을 찍을 수 있어요"></em>' : ''}</a>`).join('')}
      ${user === 'kid' ? `<button id="quick">${icon('quick')}<span>빠른 메뉴</span></button>` : `<button id="switch">${icon('user')}<span>사용자</span></button>`}`;
  }
  if (!bar.hidden) {
    bar.innerHTML = `<button id="exit">${icon('back')}<span>나가기</span></button><p id="bartitle"></p><button id="quick">${icon('quick')}<span>빠른 메뉴</span></button>`;
    $('#exit').onclick = () => app.exit();
  }
  if ($('#switch')) $('#switch').onclick = () => app.logout();
  if ($('#quick')) $('#quick').onclick = () => openQuick(app, focus);
}
export function toast(text) {
  const t = $('#toast'); t.textContent = text; t.classList.add('on');
  clearTimeout(toast.timer); toast.timer = setTimeout(() => t.classList.remove('on'), 2600);
}
// 직접 묻기. 보던 화면의 내용은 가져오지 않고, 쓴 말과 고른 주제만 넣는다
function askAnything(app) {
  // 진단은 혼자 아는 만큼 풀어야 시작점을 바르게 찾는다
  if (document.body.dataset.view === 'diagnosis' && app.state.diag && app.state.diag.index < app.state.diag.items.length) { toast('시작점 찾기를 마친 뒤에 물어볼 수 있어요.'); return; }
  // 문제를 풀던 중이면 그 문제에 도움이 됐는지 학생이 고른다. 고르지 않거나 다른 내용이었으면 점수는 그대로다
  const p = app.problem?.(); const general = () => app.logAsk('자유 질문');
  const help = p ? { helpAsk: '지금 푸는 문제에 도움이 됐나요?', helpLabel: '이 문제에 도움받았어요', helped: p.helped, onOut: p.onOut, onHelp: p.onHelp, onOther: () => { if (!p.wasOut) p.undoOut(); general(); } } : { onHelp: general };
  openAI({ title: '챗GPT에 물어보기', asks: [{ label: '쉽게 설명해 줘', ask: '생활 속 예를 들어 쉽게 설명해 줘.' }, { label: '퀴즈 내 줘', ask: '쉬운 퀴즈를 한 번에 하나씩 세 개 내 줘. 틀리면 힌트를 줘.' }, { label: '어디에 쓰여?', ask: '생활에서 어디에 쓰이는지 재미있는 예를 두 개 알려 줘.' }],
    placeholder: '예: 소수랑 합성수가 자꾸 헷갈려', topics: units.map((u) => [u.label, u.topics.map((t) => t.title)]), check: (x) => (x.own.trim() || x.topic ? '' : '궁금한 것을 쓰거나 주제를 골라 주세요.'), build: freePrompt,
    card: (x) => `<h2>${esc(x.topic || '내 질문')}</h2><p>${esc(x.own)}</p>`, ...help });
}
export function openQuick(app, focus) {
  const go = (v) => () => app.go(v); const s = app.state; const going = s.session && !s.session.finished;
  const base = [
    ...(focus ? [] : [{ i: 'play', t: going && s.session.index ? '이어서 하기' : '오늘 할 일', f: () => { if (going && s.diagDone) { s.extra = null; app.save(); app.go('learn'); } else app.go('today'); } }]),
    ...(focus ? [{ i: 'today', t: '오늘 화면', f: go('today') }] : []),
    { i: 'units', t: '단원 고르기', f: go('units') }, { i: 'wrong', t: '복습노트', f: go('wrong') }, { i: 'notes', t: '개념 찾기', f: go('notes') }, { i: 'attend', t: '출석체크', f: go('attend') },
    ...(app.quick.some((x) => x.i === 'ai') ? [] : [{ i: 'ai', t: '챗GPT에 묻기', f: () => askAnything(app) }]),
    { i: 'user', t: '사용자 바꾸기', f: () => app.logout() },
  ];
  const d = document.createElement('dialog'); d.className = 'quick'; const all = [...app.quick, ...base];
  const btn = (x, k) => `<button data-qm="${k}">${icon(x.i)}<span>${x.t}</span></button>`;
  d.innerHTML = `<div class="qhead"><h2>빠른 메뉴</h2><button id="close" aria-label="닫기">${icon('close')}</button></div>
    ${app.quick.length ? `<h3>지금 화면</h3><div class="qgrid">${app.quick.map(btn).join('')}</div><h3>이동하기</h3>` : ''}<div class="qgrid">${base.map((x, k) => btn(x, k + app.quick.length)).join('')}</div>${focus ? '<p class="tip">이동해도 하던 곳은 저장돼요.</p>' : ''}`;
  document.body.append(d);
  $$('[data-qm]', d).forEach((b) => { b.onclick = () => { d.close(); all[Number(b.dataset.qm)].f(); }; });
  $('#close', d).onclick = () => d.close(); d.onclick = (e) => { if (e.target === d) d.close(); };
  d.addEventListener('close', () => d.remove()); window.addEventListener('hashchange', () => d.close(), { once: true });
  d.showModal();
}
export { USERS };
