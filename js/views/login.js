import { topics } from '../content/index.js';
import { currentTopic } from '../engine/scheduler.js';
import { USERS } from '../engine/store.js';
import { $$, esc } from '../ui.js';
import { icon } from '../icons.js';

export default function login(root, app) {
  const s = app.state; const cur = currentTopic(topics, s.topics);
  root.innerHTML = `<section class="login"><p class="logo">오늘의 수학</p><h1>누가 들어왔나요?</h1><div class="who2">
    <button data-user="kid">${icon('pen')}<b>${USERS.kid}</b><span>${s.diagDone ? (cur ? `이어서 ${esc(cur.name)}` : '심화 문제 풀기') : '중1 수학 시작하기'}</span></button>
    <button data-user="dad">${icon('parent')}<b>${USERS.dad}</b><span>학습 현황 보기</span></button></div>
    <p class="tip">공부한 기록은 이 기기에 저장돼요. 다음에 들어와도 하던 곳부터 이어져요.</p></section>`;
  $$('[data-user]', root).forEach((b) => { b.onclick = () => app.login(b.dataset.user); });
}
