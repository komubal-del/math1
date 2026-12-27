import { copy } from '../ask.js';
import { fitInk } from '../ink.js';
import { $, $$, esc } from '../ui.js';

// 챗GPT에 넘기는 창. 글로 복사하거나, 내용과 부탁이 한 화면에 담긴 캡처 화면을 띄운다.
// asks: [{label, ask}], build({ask, own}) → 프롬프트, card: 캡처에 보일 HTML
export function openAI({ title, asks, build, card, ownLabel = '내 질문을 직접 써도 좋아요', placeholder = '', short, onUse }) {
  let i = 0;
  const d = document.createElement('dialog'); d.className = 'ai';
  d.innerHTML = `<div class="aiform"><h2>${esc(title)}</h2>
    ${asks.length > 1 ? `<div class="chips" role="group" aria-label="부탁 고르기">${asks.map((a, k) => `<button data-ask="${k}" aria-pressed="${k === 0}">${esc(a.label)}</button>`).join('')}</div>` : ''}
    <label for="own">${esc(ownLabel)}</label><textarea id="own" rows="2" placeholder="${esc(placeholder)}"></textarea>
    <pre id="preview" tabindex="0" aria-label="챗GPT에 줄 프롬프트"></pre>
    <p id="photo" class="note" hidden>손글씨는 글로 복사되지 않아요. <b>캡처 화면 보기</b>를 눌러 캡처한 사진을 챗GPT에 보내세요.</p><p id="copied" aria-live="polite"></p>
    <div class="row"><button class="primary" id="copy">1. 프롬프트 복사</button><a class="btn" id="open" href="https://chatgpt.com/" target="_blank" rel="noopener">2. 챗GPT 열기</a><button id="shot">캡처 화면 보기</button><button class="quiet" id="close">닫기</button></div>
    <p class="tip">챗GPT도 가끔 틀려요. 앱의 설명과 다르면 앱의 풀이를 다시 보고, 부모님께도 물어보세요.</p></div>
  <div class="capture" hidden><div class="capcard"></div><div class="capask"><b>챗GPT에게</b><p></p></div><div class="row"><span class="tip">이 화면을 캡처해서 챗GPT에 보내세요.</span><button id="back">돌아가기</button></div></div>`;
  document.body.append(d);
  const own = $('#own', d);
  const text = () => build({ ask: asks[i].ask, own: own.value });
  const draw = () => { $('#preview', d).textContent = text(); $('#photo', d).hidden = !asks[i].photo; };
  $$('[data-ask]', d).forEach((b) => { b.onclick = () => { i = Number(b.dataset.ask); $$('[data-ask]', d).forEach((x) => x.setAttribute('aria-pressed', x === b)); draw(); }; });
  own.oninput = draw;
  const used = () => onUse?.(own.value.trim());
  $('#copy', d).onclick = async () => {
    draw(); const ok = await copy(text(), d);
    if (!ok) getSelection().selectAllChildren($('#preview', d));
    $('#copied', d).textContent = ok ? '복사했어요. 챗GPT를 열고 붙여 넣어 보세요.' : '글이 선택됐어요. 길게 눌러 복사해 주세요.';
    used();
  };
  const mode = (cap) => { d.classList.toggle('capturing', cap); $('.aiform', d).hidden = cap; $('.capture', d).hidden = !cap; };
  $('#shot', d).onclick = () => {
    $('.capcard', d).innerHTML = card();
    $('.capask p', d).textContent = `나는 중1 수학을 혼자 배우고 있어. ${own.value.trim()} ${short ? short(asks[i].ask) : asks[i].ask}`.replace(/\s+/g, ' ');
    mode(true); fitInk($('.capcard', d), innerHeight * 0.45); d.scrollTop = 0; used();
  };
  $('#back', d).onclick = () => mode(false);
  $('#close', d).onclick = () => d.close();
  d.addEventListener('close', () => d.remove());
  window.addEventListener('hashchange', () => d.close(), { once: true });
  draw(); d.showModal();
}
export function openDialog(html, mount, label = '닫기') {
  const d = document.createElement('dialog'); const ac = new AbortController();
  d.innerHTML = `${html}<div class="row"><button class="primary" id="close">${label}</button></div>`;
  document.body.append(d); $('#close', d).onclick = () => d.close();
  d.addEventListener('close', () => { ac.abort(); d.remove(); });
  window.addEventListener('hashchange', () => d.close(), { once: true });
  d.showModal(); mount?.(d, ac.signal);
}
