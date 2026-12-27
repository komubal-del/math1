import timeline from '../content/timeline.js';
import { $, $$, esc, fmt } from '../ui.js';
import { topicById, videos } from '../content/index.js';
import { bean, owl } from './characters.js';

const clock = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
// 대본과 녹음의 문장 수가 다르면 보여 주지 않는다
export const hasVideo = (id) => !!(videos[id] && timeline[id]?.marks.length === videos[id].scenes.reduce((n, s) => n + s.lines.length, 0));
export const videoLength = (id) => clock(timeline[id].duration);

let ac; // 퀴즈 소리
function beep(ok) {
  try {
    ac ??= new (window.AudioContext || window.webkitAudioContext)(); ac.resume();
    (ok ? [659, 784, 1047] : [330, 262]).forEach((f, i) => {
      const o = ac.createOscillator(); const g = ac.createGain(); const t = ac.currentTime + i * 0.12;
      o.frequency.value = f; g.gain.setValueAtTime(0.12, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.35); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + 0.36);
    });
  } catch { /* 소리 없이 진행 */ }
}

// 목소리 파일의 재생 위치에 맞춰 칠판, 캐릭터, 자막을 움직인다. 소리를 못 불러오면 자막만으로 재생한다.
export function mountPlayer(root, id, signal, onEnd) {
  const v = videos[id]; const dur = timeline[id].duration;
  let count = {}; const marks = timeline[id].marks.map(([s, t, d, env]) => { count[s] = (count[s] || 0) + 1; return { s, t, d, env, b: count[s] }; });
  root.innerHTML = `<div class="player"><div class="stage"><div class="board"><div class="scene"></div></div><span class="chapter"></span>
      <div class="who t">${owl}</div><div class="who s">${bean}</div><p class="subtitle" aria-live="off"><b></b><span></span></p>
      <div class="quizbox" hidden></div><button class="bigplay" aria-label="영상 재생">▶</button></div>
    <div class="controls"><button data-p="play" aria-label="재생">▶</button><button data-p="back" aria-label="앞 문장 다시 듣기">↺ 다시</button><input type="range" min="0" max="${dur}" step="0.1" value="0" aria-label="재생 위치"><span class="time">0:00 / ${clock(dur)}</span><button data-p="rate">보통</button><button data-p="full" aria-pressed="false">크게 보기</button></div>
    <div class="chapters" aria-label="장면 고르기">${v.scenes.map((s, i) => `<button data-c="${i}">${esc(s.name)}</button>`).join('')}</div>
    <p class="tip" data-p="msg" hidden></p></div>`;
  const player = $('.player', root); const scene = $('.scene', root); const sub = $('.subtitle', root); const range = $('input', root); const big = $('.bigplay', root);
  const playBtn = $('[data-p=play]', root); const qbox = $('.quizbox', root); const chars = { t: $('.who.t', root), s: $('.who.s', root) };
  const audio = new Audio(); let silent = false; let playing = false; let pos = 0; let last = 0; let shown = -1; let mark = -1; let raf; let url; let dragging = false; let items = [];
  const solved = new Set(); let asking = false;
  const rates = [[1, '보통'], [0.85, '천천히'], [1.2, '빠르게']]; let ri = 0;
  const goSilent = () => { if (silent) return; silent = true; const m = $('[data-p=msg]', root); m.hidden = false; m.textContent = '소리를 불러오지 못해 자막으로 보여줘요.'; };
  // 통째로 받아 두면 구간 요청을 지원하지 않는 서버의 사파리에서도 재생된다
  const ready = fetch(`assets/audio/${id}.m4a`, { signal, cache: 'no-cache' }).then((r) => { if (!r.ok) throw 0; return r.blob(); })
    .then((b) => { url = URL.createObjectURL(new Blob([b], { type: 'audio/mp4' })); audio.src = url; }).catch(() => { if (!signal.aborted) goSilent(); });
  const now = () => (silent ? pos : audio.currentTime);
  const draw = () => {
    const t = now(); let i = 0;
    while (i + 1 < marks.length && marks[i + 1].t <= t + 0.02) i++;
    const m = marks[i]; const sc = v.scenes[m.s]; const [who, text, opt = {}] = sc.lines[m.b - 1];
    if (m.s !== shown) {
      shown = m.s; scene.innerHTML = sc.stage; scene.getBoundingClientRect();
      items = $$('.v', scene).map((e) => ({ e, at: Number(e.dataset.at), off: Number(e.dataset.off) || Infinity, hl: Number(e.dataset.hl) || Infinity, cut: Number(e.dataset.cut) || Infinity }));
      $('.chapter', root).textContent = `${topicById[id].unit} · ${topicById[id].name}`;
      $$('[data-c]', root).forEach((b) => b.toggleAttribute('aria-current', Number(b.dataset.c) === m.s));
    }
    if (i !== mark) {
      mark = i;
      for (const k of ['t', 's']) chars[k].className = `who ${k} ${k === who ? `on ${opt.emo || ''}` : 'listen'}`;
      sub.className = `subtitle ${who}`; $('b', sub).textContent = who === 't' ? '부엉쌤' : '콩이'; $('span', sub).innerHTML = fmt(text.replace(/ ([=×÷]) /g, '\u00a0$1\u00a0'));
    }
    const p = m.b + Math.max(0, Math.min(0.999, (t - m.t) / m.d));
    for (const x of items) {
      const c = `${x.at <= p && x.off > p}${x.off <= p}${x.hl <= p}${x.cut <= p}`;
      if (c === x.c) continue; x.c = c;
      x.e.classList.toggle('on', x.at <= p && x.off > p); x.e.classList.toggle('gone', x.off <= p); x.e.classList.toggle('wait', x.at > p && x.e.matches('.swap'));
      x.e.classList.toggle('hl', x.hl <= p); x.e.classList.toggle('cut', x.cut <= p);
    }
    const level = playing ? Number(m.env[Math.floor((t - m.t) * 12)] || 0) / 9 : 0;
    chars[who].style.setProperty('--mouth', level.toFixed(2));
    if (!dragging) range.value = t;
    $('.time', root).textContent = `${clock(t)} / ${clock(dur)}`;
    if (playing && sc.quiz && m.b === sc.quiz.after && !solved.has(m.s) && t >= m.t + m.d + 0.12) ask(sc.quiz, m.s);
  };
  const ui = () => { playBtn.textContent = playing ? '❚❚' : '▶'; playBtn.setAttribute('aria-label', playing ? '잠시 멈춤' : '재생'); big.hidden = playing || asking || now() > 0.1; player.classList.toggle('playing', playing); };
  const stop = () => { playing = false; cancelAnimationFrame(raf); audio.pause(); chars.t.style.setProperty('--mouth', 0); chars.s.style.setProperty('--mouth', 0); ui(); };
  const closeQuiz = () => { asking = false; qbox.hidden = true; };
  const ask = (q, s) => {
    asking = true; stop();
    qbox.innerHTML = `<div><b class="qtag">잠깐 퀴즈!</b><p>${fmt(q.q)}</p><div class="qopts">${q.options.map((o, i) => `<button data-q="${i}">${fmt(o)}</button>`).join('')}</div><p class="qmsg" aria-live="polite"></p><button class="skip">그냥 이어 보기</button></div>`;
    qbox.hidden = false;
    const go = () => { solved.add(s); closeQuiz(); play(); };
    $('.skip', qbox).onclick = go;
    $$('[data-q]', qbox).forEach((b) => { b.onclick = () => {
      const ok = Number(b.dataset.q) === q.index; beep(ok); b.classList.add(ok ? 'right' : 'miss');
      $('.qmsg', qbox).innerHTML = ok ? '정답이야!' : `아쉽다! ${fmt(q.hint)}`;
      if (ok) { chars.s.className = 'who s on h'; $$('button', qbox).forEach((x) => { x.disabled = true; }); setTimeout(() => { if (!signal.aborted && asking) go(); }, 1100); }
    }; });
  };
  const tick = (ts) => {
    if (!playing) return;
    if (silent) pos = Math.min(dur, pos + ((ts - last) / 1000) * rates[ri][0]);
    last = ts; draw();
    if (!playing) return;
    if (silent ? pos >= dur : audio.ended) { stop(); onEnd?.(); return; }
    raf = requestAnimationFrame(tick);
  };
  const seek = (t) => { closeQuiz(); const x = Math.max(0, Math.min(dur - 0.05, t)); if (silent) pos = x; else audio.currentTime = x; draw(); ui(); };
  async function play() {
    if (asking) return;
    if (!url && !silent) { $('span', sub).textContent = '영상을 준비하고 있어요…'; await ready; mark = -1; draw(); }
    if (now() >= dur - 0.1 || audio.ended) { solved.clear(); seek(0); }
    if (!silent) {
      try { audio.playbackRate = rates[ri][0]; await audio.play(); } catch (e) {
        if (e.name === 'NotAllowedError') { $('span', sub).textContent = '준비됐어요. ▶를 한 번 더 눌러 주세요.'; return; }
        if (e.name === 'AbortError') return;
        goSilent();
      }
    }
    if (signal.aborted) { stop(); return; }
    playing = true; last = performance.now(); ui(); cancelAnimationFrame(raf); raf = requestAnimationFrame(tick);
  }
  const toggle = () => (playing ? stop() : play());
  big.onclick = play; playBtn.onclick = toggle; $('.board', root).onclick = toggle;
  $('[data-p=back]', root).onclick = () => { const m = marks[mark]; seek(now() - m.t > 1.5 || !mark ? m.t : marks[mark - 1].t); if (!playing) play(); };
  $('[data-p=rate]', root).onclick = (e) => { ri = (ri + 1) % rates.length; audio.playbackRate = rates[ri][0]; e.currentTarget.textContent = rates[ri][1]; };
  // 아이패드 홈 화면 앱에서는 브라우저의 전체 화면 기능이 안 될 수 있어, 화면을 꽉 채우는 일을 직접 한다
  const full = $('[data-p=full]', root);
  const wide = (on) => { player.classList.toggle('wide', on); full.textContent = on ? '작게 보기' : '크게 보기'; full.setAttribute('aria-pressed', on); };
  full.onclick = () => wide(!player.classList.contains('wide'));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && player.classList.contains('wide')) { e.preventDefault(); wide(false); } }, { signal });
  $$('[data-c]', root).forEach((b) => { b.onclick = () => { const s = Number(b.dataset.c); solved.delete(s); seek(marks.find((m) => m.s === s).t); play(); }; });
  range.oninput = () => { dragging = true; seek(Number(range.value)); }; range.onchange = () => { dragging = false; };
  signal.addEventListener('abort', () => { stop(); audio.removeAttribute('src'); if (url) URL.revokeObjectURL(url); });
  document.addEventListener('visibilitychange', () => { if (document.hidden && playing) stop(); }, { signal });
  draw();
}
