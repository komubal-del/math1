import { copy, copyNow } from '../ask.js';
import { fitInk } from '../ink.js';
import { canShare, makeImages, saveFiles, shareFiles } from '../share.js';
import { $, $$, esc } from '../ui.js';
import { owl } from './characters.js';

// 챗GPT에 물어보는 창. 질문을 확인하고 복사하거나, 문제와 풀이를 그림으로 만들어 공유한다. 보내는 일은 늘 학생이 직접 한다.
// asks: [{label, ask, photo, need}], build(x) → 질문, card(x) → 캡처에 보일 HTML, image(x) → 그림에 넣을 내용
// opts: [{id, label}] 더 넣을 것(처음에는 모두 꺼짐). 고르면 글, 그림, 캡처에 똑같이 들어간다
// owner와 slot: 쓰던 질문을 기억할 대상과 그 안의 칸(처음 풀이와 다시 푼 풀이는 칸이 다르다), helped: 이미 도움을 기록했는지
// onOut: 챗GPT 링크를 누르거나 공유창에서 고르고 나옴, onHelp: 학생이 '도움받았어요'를 누름, onOther: 지금 문제와 상관없는 질문이었다고 누름. 복사, 미리보기, 취소, 닫기는 아무것도 기록하지 않는다
// #native: ChatGPT 앱이 있으면 앱의 새 대화로, 없으면 웹으로 열린다. 질문을 주소에 싣지 않으므로 저절로 보내지지 않는다
const CHATGPT = 'https://chatgpt.com/#native';
const kept = new WeakMap(); const SEEN = 'math1.ainote';
const seen = () => { try { return localStorage.getItem(SEEN); } catch { return null; } };
export function openAI({ title, asks, build, card, image, opts = [], topics, check, owner, slot = 'main', helped = false, closeLabel = '닫고 계속하기', ownLabel = '내 질문을 직접 써도 좋아요', placeholder = '', helpAsk = '답을 듣고 돌아왔나요?', helpLabel = '도움받았어요', onOut, onHelp, onOther }) {
  let i = 0; let made = null; let turn = 0; let timer; let sharing = false; const ac = new AbortController();
  const d = document.createElement('dialog'); d.className = 'ai'; d.setAttribute('aria-labelledby', 'aititle');
  d.innerHTML = `<header class="aihead"><span class="aiowl">${owl}</span><h2 id="aititle">${esc(title)}</h2><button id="close">${esc(closeLabel)}</button></header>
  <div class="aiform">
    <details class="ainote" ${seen() ? '' : 'open'}><summary>물어보기 전에 읽어요</summary><p>만 13세 미만이면 보호자가 직접 질문해 주세요. 만 18세 미만은 보호자의 허락이 필요해요. 거주 지역의 최소 이용 연령도 확인해 주세요.</p><p>보호자에게 이 화면을 보여 주고 대신 물어봐 달라고 해도 돼요.</p></details>
    ${asks.length > 1 ? `<h3>1. 어떤 도움이 필요해요?</h3><div class="chips" role="group" aria-label="부탁 고르기">${asks.map((a, k) => `<button data-ask="${k}" aria-pressed="${k === 0}">${esc(a.label)}</button>`).join('')}</div>` : ''}
    ${topics ? `<label for="aitopic">주제 고르기 (안 골라도 돼요)</label><select id="aitopic"><option value="">고르지 않음</option>${topics.map(([g, l]) => `<optgroup label="${esc(g)}">${l.map((x) => `<option>${esc(x)}</option>`).join('')}</optgroup>`).join('')}</select>` : ''}
    <label for="own">${esc(ownLabel)}</label><textarea id="own" rows="2" maxlength="500" placeholder="${esc(placeholder)}"></textarea>
    ${opts.map((o) => `<label class="opt"><input type="checkbox" data-opt="${o.id}"><span>${esc(o.label)}</span></label>`).join('')}
    <h3>2. 보낼 내용을 확인해요</h3>
    <section id="imgbox" hidden><div id="imgs" aria-live="polite"></div><div class="row"><button class="primary" id="share" disabled>풀이 이미지 공유</button><button id="save" disabled>이미지 저장</button></div><p class="tip">공유 목록에 ChatGPT가 없으면 이미지를 저장한 뒤 ChatGPT에서 직접 첨부해요. 첨부가 안 되면 아래 질문을 글로 보내요.</p></section>
    <pre id="preview" tabindex="0" aria-label="챗GPT에 보낼 질문"></pre>
    <p class="tip safe">이름이나 학교가 보이면 지워 주세요. ChatGPT도 틀릴 수 있어요.</p>
    <p id="copied" role="status"></p>
    <h3>3. ChatGPT에 붙여 넣어요</h3>
    <div class="row"><a class="btn primary" id="open" href="${CHATGPT}" target="_blank" rel="noopener noreferrer">복사하고 ChatGPT 열기</a><button id="copy">질문만 복사</button><button id="shot" class="quiet">캡처 화면 보기</button></div>
    <p class="tip">누르면 질문이 복사되고 ChatGPT가 열려요. 입력 칸을 길게 눌러 붙여 넣고, 읽어 본 뒤 직접 보내요.</p>
    ${onHelp ? `<div class="helped"><p>${esc(helpAsk)}</p><div class="row"><button id="helped" ${helped ? 'disabled' : ''}>${helped ? '도움받았다고 적어 두었어요' : esc(helpLabel)}</button>${onOther && !helped ? '<button id="other" class="quiet">다른 내용이었어요</button>' : ''}</div></div>` : ''}</div>
  <div class="capture" hidden><div class="capcard"></div><div class="capask"><b>챗GPT에게</b><p></p></div><div class="row"><span class="tip">이 화면을 캡처해서 ChatGPT에 직접 첨부하세요.</span><button id="back">돌아가기</button></div></div>`;
  document.body.append(d);
  const own = $('#own', d); const say = $('#copied', d); const pre = $('#preview', d); own.value = (owner && kept.get(owner)?.[slot]) || '';
  const now = () => ({ ask: asks[i].ask, short: asks[i].short || asks[i].ask, photo: !!asks[i].photo, told: !!asks[i].need, own: own.value, topic: $('#aitopic', d)?.value || '', ...Object.fromEntries($$('[data-opt]', d).map((o) => [o.dataset.opt, o.checked])) });
  const missing = () => (asks[i].need && !own.value.trim() ? asks[i].need : check?.(now()) || '');
  const drop = () => { made?.urls.forEach((u) => URL.revokeObjectURL(u)); made = null; $('#share', d).disabled = $('#save', d).disabled = true; $('#imgs', d).replaceChildren(); };
  // 고른 것이나 질문이 바뀌면 전에 만든 그림은 버리고 새로 만든다. 늦게 끝난 옛 그림은 쓰지 않는다
  const prepare = () => {
    clearTimeout(timer); const my = ++turn; drop(); const on = !!(image && asks[i].photo); $('#imgbox', d).hidden = !on; if (!on) return;
    $('#imgs', d).textContent = '풀이 그림을 만들고 있어요.';
    timer = setTimeout(async () => {
      try {
        const files = await makeImages(image(now())); if (my !== turn || !d.open) return;
        made = { files, urls: files.map((f) => URL.createObjectURL(f)) }; $('#imgs', d).replaceChildren(...made.urls.map((u, k) => { const m = new Image(); m.src = u; m.alt = `보낼 풀이 그림 ${files.length}장 중 ${k + 1}번째`; return m; }));
        $('#save', d).disabled = false; const ok = canShare(files); $('#share', d).disabled = !ok; $('#share', d).hidden = !ok; $('#save', d).classList.toggle('primary', !ok);
      } catch { if (my === turn && d.open) $('#imgs', d).textContent = '그림을 만들지 못했어요. 아래의 캡처 화면 보기를 눌러 캡처한 뒤 ChatGPT에 직접 첨부해 주세요.'; }
    }, 250);
  };
  let ready = null; // 이미 복사해 둔 글
  const draw = (img = true) => { pre.textContent = missing() || build(now()); pre.classList.toggle('empty', !!missing()); say.textContent = ''; if (img) prepare(); };
  $$('[data-ask]', d).forEach((b) => { b.onclick = () => { i = Number(b.dataset.ask); $$('[data-ask]', d).forEach((x) => x.setAttribute('aria-pressed', x === b)); draw(); }; });
  own.oninput = () => { if (owner) kept.set(owner, { ...kept.get(owner), [slot]: own.value }); draw(); }; $$('[data-opt],#aitopic', d).forEach((o) => { o.onchange = () => draw(); });
  const ask4 = () => { say.textContent = missing(); own.focus(); };
  $('#copy', d).onclick = async () => {
    if (missing()) { ask4(); return; }
    const ok = await copy(pre.textContent, d); if (!d.open) return;
    if (!ok) { pre.focus(); getSelection().selectAllChildren(pre); }
    say.textContent = ok ? '복사했어요. ChatGPT를 열고 붙여 넣은 뒤 직접 보내세요.' : '복사하지 못했어요. 글을 선택해 두었으니 길게 눌러 복사해 주세요.'; ready = ok ? pre.textContent : null;
  };
  $('#open', d).onclick = async (e) => {
    if (missing()) { e.preventDefault(); ask4(); return; }
    // 복사가 안 된 채로 앱만 열지 않는다. 바로 복사가 안 되는 기기는 복사한 뒤 한 번 더 누르게 한다
    if (!copyNow(pre.textContent, d) && ready !== pre.textContent) { e.preventDefault(); await $('#copy', d).onclick(); if (ready && d.open) say.textContent = '복사했어요. 한 번 더 누르면 ChatGPT가 열려요.'; return; }
    say.textContent = '질문을 복사했어요. 열리지 않으면 ChatGPT 앱을 직접 열고 붙여넣어 주세요. 하던 문제는 그대로 있어요.'; onOut?.(); };
  $('#share', d).onclick = async () => {
    if (!made || sharing) return; sharing = true; const r = await shareFiles(made.files); sharing = false; if (r === 'done') onOut?.(); if (!d.open) return;
    say.textContent = { done: '공유창이 닫혔어요. 보냈는지는 ChatGPT에서 확인해 주세요.', cancel: '공유를 취소했어요. 질문과 그림은 그대로 있어요.', fail: '공유창을 열지 못했어요. 이미지를 저장하거나 질문을 복사해 주세요.' }[r];
  };
  $('#save', d).onclick = () => { if (!made) return; saveFiles(made.files); say.textContent = `이미지 ${made.files.length}장을 저장해요. ChatGPT에서 직접 첨부해 주세요.`; };
  const help = $('#helped', d); if (help) help.onclick = () => { if (help.disabled) return; help.disabled = true; help.textContent = '도움받았다고 적어 두었어요'; $('#other', d)?.remove(); onHelp(); };
  const other = $('#other', d); if (other) other.onclick = () => { other.disabled = true; other.textContent = '이 문제 기록은 그대로예요'; onOther(); };
  const mode = (cap) => { d.classList.toggle('capturing', cap); $('.aiform', d).hidden = cap; $('.aihead', d).hidden = cap; $('.capture', d).hidden = !cap; };
  $('#shot', d).onclick = () => {
    if (missing()) { ask4(); return; }
    const x = now(); $('.capcard', d).innerHTML = card(x); $('.capask p', d).textContent = `${x.short} 답은 먼저 말하지 마.${own.value.trim() ? ` 내 질문: ${own.value.trim()}` : ''}`;
    mode(true); fitInk($('.capcard', d), innerHeight * 0.45); $('#back', d).focus({ preventScroll: true }); d.scrollTop = 0;
  };
  $('#back', d).onclick = () => { mode(false); $('#shot', d).focus(); };
  $('#close', d).onclick = () => { d.close(); d.remove(); };
  d.addEventListener('close', () => { turn += 1; clearTimeout(timer); drop(); ac.abort(); d.remove(); }, { once: true });
  window.addEventListener('hashchange', () => d.close(), { signal: ac.signal });
  try { localStorage.setItem(SEEN, '1'); } catch { /* 저장하지 못하면 다음에 다시 보여 준다 */ }
  d.showModal(); draw();
}
export function openDialog(html, mount, label = '닫기') {
  const d = document.createElement('dialog'); const ac = new AbortController();
  d.innerHTML = `${html}<div class="row"><button class="primary" id="close">${label}</button></div>`;
  document.body.append(d); $('#close', d).onclick = () => d.close();
  d.addEventListener('close', () => { ac.abort(); d.remove(); });
  window.addEventListener('hashchange', () => d.close(), { signal: ac.signal });
  d.showModal(); mount?.(d, ac.signal);
}
