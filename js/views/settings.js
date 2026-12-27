import { topics } from '../content/index.js';
import { exportText, importText, initial } from '../engine/store.js';
import { ymd } from '../engine/scheduler.js';
import { emptyTopic } from '../engine/mastery.js';
import { INSTALL } from './login.js';
import { toast } from '../shell.js';
import { GIFT } from './attend.js';
import { $, dateText, esc } from '../ui.js';

// 아이패드는 공유 창에서 '파일에 저장'을 고르게 하고, 나머지는 바로 내려받는다
export async function backup(app) {
  const name = `math-backup-${ymd()}.json`; const file = new File([exportText(app.state)], name, { type: 'application/json' });
  if (matchMedia('(pointer:coarse)').matches && navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file] }); } catch { toast('백업을 저장하지 않았어요.'); return; }
  } else { const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); }
  app.state.backupAt = ymd(); app.save(); app.render(); toast('백업했어요.');
}

export default function settings(root, app) {
  const s = app.state;
  root.innerHTML = `<h1 class="page">설정</h1><div class="parent">
  <section class="card"><h2>하루 분량</h2><label for="min">하루에 공부할 시간</label> <select id="min">${[15, 20, 30, 45, 60].map((m) => `<option ${m === s.settings.minutes ? 'selected' : ''} value="${m}">약 ${m}분</option>`).join('')}</select><p class="tip gap">영상 보기와 틀린 문제 다시 풀기까지 합친 시간이에요. 문제 수는 푸는 속도에 맞춰 저절로 조절돼요. 다음 날 할 일부터 적용돼요.</p></section>
  <section class="card"><h2>출석 선물</h2><label for="gift">출석 10일마다 나올 아빠 선물</label><input id="gift" class="line" maxlength="30" placeholder="예: 떡볶이 데이트" value="${esc(s.settings.gift || '')}"><p class="tip">비워 두면 '${GIFT}'이라고 나와요. 이미 연 선물은 바뀌지 않아요.</p></section>
  <section class="card"><h2>태블릿에 앱처럼 설치하기</h2>${INSTALL}<p class="tip">아이패드는 Safari와 홈 화면 앱의 기록이 따로예요. 이미 공부한 기록이 있으면 Safari에서 <b>백업 파일 저장</b>을 하고, 설치한 앱의 이 화면에서 <b>백업 불러오기</b>를 하세요.</p></section>
  <section class="card"><h2>기록 백업</h2><p>기록은 이 기기의 이 브라우저에만 있어요. 브라우저 데이터를 지우면 사라지니 일주일에 한 번 백업해 주세요. <b>${s.backupAt ? `마지막 백업 ${dateText(s.backupAt)}` : '아직 백업한 적이 없어요.'}</b></p>
    <div class="row"><button id="out">백업 파일 저장</button><label class="btn">백업 불러오기<input type="file" id="in" accept="application/json,.json"></label></div><p id="msg" aria-live="polite"></p></section>
  <section class="card"><h2>다시 시작하기</h2><p><button id="fresh">주제만 처음부터 배우기</button><br><span class="tip">틀린 문제와 공부 기록은 그대로 두고, 주제 상태만 처음으로 돌려요.</span></p>
    <p><button id="wipe" class="danger">모든 기록 지우기</button><br><span class="tip">공부한 날, 틀린 문제까지 모두 지우고 첫 화면부터 시작해요. 되돌릴 수 없어요.</span></p></section></div>`;
  $('#min', root).onchange = (e) => { s.settings.minutes = Number(e.target.value); app.save(); toast('저장했어요.'); };
  $('#gift', root).onchange = (e) => { s.settings.gift = e.target.value.trim(); app.save(); toast('저장했어요.'); };
  $('#fresh', root).onclick = () => {
    if (!confirm('모든 주제를 “아직”으로 바꾸고 처음부터 배울까요?')) return;
    s.diagDone = true; s.session = null; s.extra = null; Object.values(s.lessons).forEach((l) => { l.page = 0; l.max = 0; l.passed = {}; }); s.topics = Object.fromEntries(topics.map((t) => [t.id, emptyTopic()])); app.save(); toast('주제를 처음으로 돌렸어요.');
  };
  $('#wipe', root).onclick = () => {
    if (!confirm('공부한 기록을 모두 지울까요? 되돌릴 수 없어요.')) return;
    app.state = initial(); app.save(); app.render(); toast('모든 기록을 지웠어요.');
  };
  $('#out', root).onclick = () => backup(app);
  $('#in', root).onchange = async (e) => {
    try {
      const next = importText(await e.target.files[0].text());
      if (!confirm('지금 기록을 백업 파일의 기록으로 바꿀까요?')) return;
      app.state = next; app.save(); app.render(); toast('백업을 불러왔어요.');
    } catch (err) { $('#msg', root).textContent = err.message; }
  };
}
