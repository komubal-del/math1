import { USERS, currentUser, load, save, setUser } from './engine/store.js';
import { buildTopicSet, finalItems, ymd } from './engine/scheduler.js';
import { topicById, units } from './content/index.js';
import { $ } from './ui.js';
import { trimInk } from './ink.js';
import { MENU, renderShell, toast } from './shell.js';
import login from './views/login.js';
import today from './views/today.js';
import unitsView from './views/units.js';
import notes from './views/notes.js';
import diagnosis from './views/diagnosis.js';
import lesson from './views/lesson.js';
import learn from './views/learn.js';
import attend from './views/attend.js';
import wrong from './views/wrong.js';
import parent from './views/parent.js';
import settings from './views/settings.js';

const views = { login, today, units: unitsView, notes, diagnosis, lesson, learn, wrong, attend, parent, settings };
const ALLOW = { kid: ['today', 'units', 'notes', 'diagnosis', 'lesson', 'learn', 'wrong', 'attend'], dad: ['parent', 'wrong', 'settings'] };
const app = {
  state: load(), user: currentUser(),
  quick: [], topic: null, problem: null, // 지금 화면에서만 쓰는 빠른 메뉴, 주제, 풀고 있는 문제. 화면이 바뀌면 비운다
  save() {
    try { save(app.state); } catch {
      // 저장 공간이 모자라면 오래된 손글씨부터 비우고 다시 저장한다
      for (const left of [600000, 200000, 0]) { trimInk(app.state.attempts, left); try { save(app.state); return; } catch { /* 더 비운다 */ } }
      alert('기록을 저장하지 못했어요. 아빠에게 알려 주세요.'); }
  },
  login(u) { setUser(u); app.user = u; app.go(MENU[u][0][0], true); if (u === 'kid') toast(`${USERS.kid}, 반가워요!`); },
  logout() { setUser(null); app.user = null; app.go('login'); },
  unit(no) { document.body.dataset.tone = no; }, // 단원마다 다른 색
  title(text) { const p = $('#bartitle'); if (p) p.textContent = text; },
  // 배우던 화면에서 나가기. 하던 곳은 이미 저장되어 있다
  exit() {
    const s = app.state; const v = document.body.dataset.view;
    const to = v === 'learn' ? s.extra?.from || (s.extra ? 'units' : 'today') : v === 'diagnosis' && !s.diagDone ? 'today' : 'units';
    app.go(to); toast('여기까지 저장했어요. 이어서 할 수 있어요.');
  },
  // 챗GPT에 도움받은 문제는 아빠 화면에 보인다. 질문에 쓴 말은 남기지 않고, 같은 날 같은 내용은 한 번만 적는다
  logAsk(about) {
    const day = ymd(); if (app.state.asks.some((x) => x.day === day && x.about === about)) return;
    app.state.asks.push({ day, about, own: '' }); app.save();
  },
  startFinal(id) {
    const s = app.state;
    // 오늘 할 일에 이미 단원 심화가 있거나 풀던 중이면 이어서 푼다
    if (s.session?.final === id && !s.session.finished) s.extra = null;
    else if (s.extra?.final !== id) s.extra = { index: 0, final: id, items: finalItems(units.find((u) => u.id === id)) };
    app.save(); app.go('learn');
  },
  startExtra(id) { app.state.extra = buildTopicSet(topicById[id]); app.save(); app.go('learn'); },
  // replace: 뒤로 가기로 다시 돌아오지 않게 지금 화면을 바꿔 넣는다
  go(name, replace) {
    if (location.hash === `#${name}`) app.render();
    else if (replace) { history.replaceState(null, '', `#${name}`); app.render(); } else location.hash = name;
  },
  render() {
    cleanup?.abort();
    cleanup = new AbortController();
    let name = location.hash.slice(1);
    if (!app.user) name = 'login'; else if (!ALLOW[app.user].includes(name)) name = MENU[app.user][0][0];
    app.quick = []; app.topic = null; app.problem = null; app.unit(1);
    const old = $('#main');
    const main = old.cloneNode(false);
    old.replaceWith(main);
    renderShell(app, name);
    views[name](main, app, cleanup.signal);
    window.scrollTo(0, 0);
  },
};
let cleanup;
window.addEventListener('hashchange', app.render);
// 기기의 뒤로 버튼: 수업은 앞 장으로, 문제를 풀던 중이면 저장하고 나간다
window.addEventListener('popstate', (e) => {
  const v = document.body.dataset.view; const st = e.state;
  if (!st?.topic || !['#learn', '#lesson'].includes(location.hash) || location.hash !== `#${v}`) return;
  if (app.topic === st.topic && $('.lesson')) { (app.state.lessons[st.topic] ??= { page: 0, explain: '' }).page = st.page; app.save(); app.render(); } else { app.go(app.state.extra ? 'units' : 'today', true); toast('여기까지 저장했어요. 이어서 할 수 있어요.'); }
});
// 다른 탭에서 바뀐 기록을 덮어쓰지 않도록 다시 읽는다
window.addEventListener('storage', () => { app.state = load(); app.user = currentUser(); app.render(); });
// 공부한 시간: 배우는 화면이 보이고 최근 3분 안에 만졌거나 영상이 나올 때만 센다
let touched = Date.now();
for (const t of ['pointerdown', 'pointermove', 'keydown', 'scroll']) window.addEventListener(t, () => { touched = Date.now(); }, { passive: true });
setInterval(() => {
  const v = document.body.dataset.view; const s = app.state; const day = ymd();
  if (app.user !== 'kid' || document.hidden || !['learn', 'lesson', 'diagnosis'].includes(v)) return;
  if (Date.now() - touched > 180000 && !$('.player.playing')) return;
  const d = s.days[day] ??= {}; d.sec = (d.sec || 0) + 10;
  if (v === 'learn' && !s.extra && s.session?.date === day) s.session.sec = (s.session.sec || 0) + 10;
  app.save();
}, 10000);
navigator.storage?.persist?.().catch(() => {});
app.render();
