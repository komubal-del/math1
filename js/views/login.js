import { topics } from '../content/index.js';
import { currentTopic } from '../engine/scheduler.js';
import { USERS } from '../engine/store.js';
import { $$, esc } from '../ui.js';
import { icon } from '../icons.js';

export const INSTALL = '<ol class="install"><li>아이패드 Safari에서 이 화면을 열고 <b>공유</b> 버튼을 눌러요.</li><li><b>홈 화면에 추가</b>를 누르고 <b>추가</b>를 눌러요.</li><li>앞으로는 홈 화면의 아이콘으로 들어와요. 주소를 칠 필요가 없어요.</li></ol>';
const installed = () => navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
export default function login(root, app) {
  const s = app.state; const cur = currentTopic(topics, s.topics);
  root.innerHTML = `<section class="login"><p class="logo">오늘의 수학</p><h1>누가 들어왔나요?</h1><div class="who2">
    <button data-user="kid">${icon('pen')}<b>${USERS.kid}</b><span>${s.diagDone ? (cur ? `이어서 ${esc(cur.name)}` : '심화 문제 풀기') : '중1 수학 시작하기'}</span></button>
    <button data-user="dad">${icon('parent')}<b>${USERS.dad}</b><span>학습 현황 보기</span></button></div>
    <p class="tip">공부한 기록은 이 기기에 저장돼요. 다음에 들어와도 하던 곳부터 이어져요.</p>${installed() ? '' : `<details class="card inst"><summary>아이패드에 앱으로 설치하기</summary>${INSTALL}</details>`}</section>`;
  $$('[data-user]', root).forEach((b) => { b.onclick = () => app.login(b.dataset.user); });
}
