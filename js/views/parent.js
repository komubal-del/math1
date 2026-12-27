import { topics, topicById, units } from '../content/index.js';
import { addDays, currentTopic, ymd } from '../engine/scheduler.js';
import { isDone } from '../engine/mastery.js';
import { USERS } from '../engine/store.js';
import { $, $$, dateText, esc, fmt, minutesText } from '../ui.js';
import { whyCount } from './question.js';
import { attended, giftsDue } from '../engine/attend.js';
import { backup } from './settings.js';
import { doneCount, openWrong, statusText } from './today.js';


const rate = (l) => Math.round((l.filter((a) => a.clean).length / l.length) * 100);
export default function parent(root, app) {
  const s = app.state; const day = ymd(); const real = s.attempts.filter((a) => !a.diag); const on = (d) => s.attempts.filter((a) => a.day === d);
  const now = currentTopic(topics, s.topics); const nowUnit = units.find((u) => u.no === now?.unitNo) || units.at(-1); const ses = s.session?.date === day ? s.session : null;
  const spent = (d) => s.days[d]?.sec || on(d).reduce((x, a) => x + a.sec, 0); const parked = topics.filter((t) => s.topics[t.id]?.park > day && !isDone(s.topics[t.id]));
  const owed = giftsDue(attended(s.days, day).length).filter((k) => !s.gifts[k]?.got);
  const since = s.backupAt || s.attempts[0]?.day; const remind = since && addDays(since, 7) <= day;
  const td = on(day); const state = s.days[day]?.done ? '완료' : ses?.index || td.length ? '하는 중' : '아직 시작 전';
  const week = Array.from({ length: 7 }, (_, i) => addDays(day, i - 6)); const done = topics.filter((t) => isDone(s.topics[t.id])).length;
  const days = [...new Set(s.attempts.map((a) => a.day))].sort().reverse().slice(0, 14);
  const gpt = s.asks.slice(-15).reverse(); const said = topics.filter((t) => s.lessons[t.id]?.explain?.trim());
  const weak = topics.map((t) => [t, real.filter((a) => a.topic === t.id)]).filter(([, l]) => l.length >= 5 && rate(l) < 60).sort((a, b) => rate(a[1]) - rate(b[1])).slice(0, 3);
  const whys = whyCount(s.attempts);
  const tile = (a, b, c) => `<div class="card stat"><span>${a}</span><b>${b}</b><small>${c}</small></div>`;
  root.innerHTML = `<h1 class="page">${USERS.kid} 학습 현황</h1>
  ${remind ? `<div class="card note again"><span>${s.backupAt ? `마지막 백업이 ${dateText(s.backupAt)}이에요.` : '아직 백업한 적이 없어요.'} 기록은 이 태블릿에만 있으니 파일로 저장해 두세요.</span><button class="primary" id="bk">지금 백업</button></div>` : ''}
  <div class="stats">${tile('오늘', state, td.length ? `${td.length}문제 · ${minutesText(spent(day))}` : ses ? `${ses.items.length}개 중 ${Math.min(ses.index, ses.items.length)}개` : '오늘 기록 없음')}
    ${tile('이번 주 공부한 날', `${week.filter((d) => on(d).length).length}일`, `공부한 시간 ${minutesText(week.reduce((x, d) => x + spent(d), 0))}`)}
    ${tile('전체 진도', `${done} / ${topics.length}`, now ? `지금 ${esc(now.name)}` : '모든 주제를 익혔어요')}
    ${tile('남은 틀린 문제', `${openWrong(s)}개`, real.length ? `혼자 한 번에 맞힌 비율 ${rate(real)}%` : '아직 푼 문제 없음')}</div>
  ${owed.length ? `<p class="card note"><b>줄 선물</b> ${owed.map((k) => `출석 ${k}일 선물${s.gifts[k] ? `(${esc(s.gifts[k].name)})` : ''}`).join(', ')}</p>` : ''}
  <div class="parent"><section class="card"><h2>최근 7일</h2><ol class="week">${week.map((d) => { const l = on(d); return `<li class="${s.days[d]?.done ? 'on' : l.length ? 'some' : ''}"><small>${'일월화수목금토'[new Date(`${d}T12:00`).getDay()]}</small><b>${Number(d.slice(8))}</b><span>${l.length ? `${l.length}문제` : '–'}</span></li>`; }).join('')}</ol><p class="tip">진한 칸은 오늘 할 일을 끝까지 마친 날이에요. 시간에는 영상과 설명을 본 시간도 들어가요. 3분 넘게 손대지 않으면 세지 않아요.</p></section>
  <section class="card"><h2>도와주면 좋은 주제</h2>${weak.length ? `<ul class="list">${weak.map(([t, l]) => `<li><b>${esc(t.name)}</b><br>혼자 한 번에 맞힌 비율 ${rate(l)}% (${l.length}문제)</li>`).join('')}</ul>` : `<p>${real.length ? '지금은 크게 막히는 주제가 없어요.' : '문제를 풀기 시작하면 여기에 보여요.'}</p>`}${whys.length ? `<p><b>스스로 고른 틀린 까닭</b><br>${whys.map(([w, n]) => `${w} ${n}번`).join(' · ')}</p>` : ''}${parked.length ? `<p class="note"><b>잠시 미뤄 둔 주제</b><br>${parked.map((t) => `${esc(t.name)} (${dateText(s.topics[t.id].park)}에 다시)`).join('<br>')}</p>` : ''}</section>
  <section class="card"><h2>단원별 진도</h2>${units.map((u) => `<details class="unitbox" ${u === nowUnit ? 'open' : ''}><summary><b>${u.no}단원</b><span>${esc(u.title)}</span><em>${doneCount(u, s)} / ${u.topics.length} 주제</em></summary><table><thead><tr><th>주제</th><th>상태</th><th>푼 문제</th><th>혼자 한 번에</th></tr></thead><tbody>
    ${u.topics.map((t) => { const l = real.filter((a) => a.topic === t.id); return `<tr><td>${esc(t.name)}</td><td>${statusText(s.topics[t.id])}</td><td>${l.length}</td><td>${l.length ? `${rate(l)}%` : '–'}</td></tr>`; }).join('')}</tbody></table><p><b>${u.no}단원 심화</b> ${s.finals[u.id] ? `${dateText(s.finals[u.id].day)} · ${s.finals[u.id].total}문제 중 혼자 ${s.finals[u.id].clean}문제` : '아직 안 풀었어요'}</p></details>`).join('')}
    <p class="tip gap">“알고 있어요”는 “아는 단원” 확인에서 2문제를 모두 맞힌 주제, “익혔어요”는 응용을 포함해 도움 없이 4문제를 이어서 맞힌 주제예요.</p></section>
  <section class="card"><h2>날짜별 기록</h2>${days.length ? `<ul class="list">${days.map((d) => { const l = on(d); return `<li><b>${dateText(d)}</b> ${l.length}문제 · ${minutesText(spent(d))}${s.days[d]?.done ? ' · 완료' : ''}<br><span class="tip">${[...new Set(l.map((a) => topicById[a.topic]?.name).filter(Boolean))].map(esc).join(', ')}</span>${s.days[d]?.note ? `<br>“${esc(s.days[d].note)}”` : ''}</li>`; }).join('')}</ul>` : '<p>아직 기록이 없어요.</p>'}</section>
  <section class="card"><h2>챗GPT에 도움받은 것</h2>${gpt.length ? `<ul class="list">${gpt.map((a) => `<li><b>${dateText(a.day)}</b> ${fmt(a.about)}${a.own ? `<br>“${esc(a.own)}”` : ''}</li>`).join('')}</ul>` : '<p>아직 없어요.</p>'}</section>
  <section class="card"><h2>자기 말로 한 설명</h2>${said.length ? `<ul class="list">${said.map((t) => `<li><b>${esc(t.title)}</b><br>${esc(s.lessons[t.id].explain)}</li>`).join('')}</ul>` : '<p>아직 없어요.</p>'}</section></div>`;
  if ($('#bk', root)) $('#bk', root).onclick = () => backup(app);
  $$('.unitbox', root).forEach((d) => { d.ontoggle = () => { if (d.open) $$('.unitbox', root).forEach((x) => { if (x !== d) x.open = false; }); }; });
}
