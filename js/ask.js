// 챗GPT에 줄 프롬프트. 이름 등 개인정보는 넣지 않는다.
const ME = '나는 중학교 1학년 수학을 혼자 처음 배우는 학생이야.';
const RULES = ['짧고 쉬운 말로, 한 번에 한 가지씩 알려 줘.', '중학교 1학년이 아직 안 배운 내용은 쓰지 마.', '설명이 끝나면 내가 이해했는지 확인하는 질문을 하나만 해 줘.'];
const join = (blocks) => blocks.filter(Boolean).map(([t, b]) => (t ? `[${t}]\n${b}` : b)).join('\n\n');
const plain = (s) => s.replace(/\*\*/g, '');

export const problemText = (q) => plain(q.text) + (q.alt ? `\n(그림: ${q.alt})` : '') + (q.options ? `\n${q.options.map((o, i) => `${i + 1}) ${o}`).join('\n')}` : '');

// 설명을 읽다가
export const learnPrompt = ({ topic, page, lines, ask, own }) => join([
  ['', ME], ['지금 배우는 것', `${topic} - ${page}\n${plain(lines.join('\n'))}`],
  ['부탁', own.trim() || ask], ['지켜 줘', RULES.join('\n')]]);

// 문제를 풀다가 (답을 알려 달라고 하지 않는다)
export const HELP = [
  { label: '힌트만 줘', ask: '힌트를 한 번에 하나씩만 줘. 내가 답하면 맞는지 보고 다음 힌트를 줘.' },
  { label: '필요한 개념 설명', ask: '이 문제를 풀 때 필요한 개념을 다른 숫자로 쉽게 설명해 줘. 그다음 이 문제의 첫 단계만 나에게 물어봐 줘.' },
  { label: '내 풀이 봐줘', ask: '내가 쓴 풀이 사진을 같이 보낼게. 어디까지 맞았는지 말해 주고, 처음 틀린 곳을 찾게 질문해 줘.' },
];
export const problemPrompt = ({ q, tried, ask, own }) => join([
  ['', ME], ['문제', problemText({ text: q.text, alt: q.alt, options: q.answer.options })],
  ['내가 쓴 답', tried.length ? tried.join(' / ') : '아직 못 썼어'],
  own.trim() && ['막힌 부분', own.trim()],
  ['부탁', `답은 말하지 마. ${ask}`], ['지켜 줘', RULES.slice(0, 2).join('\n')]]);

// 틀린 문제를 다시 볼 때 (앱의 정답과 풀이를 함께 줘서 AI가 다른 답을 말하는 일을 줄인다)
// 손으로 쓴 풀이가 있을 때. 캡처 화면에 풀이가 함께 담긴다
export const CHECK_INK = { label: '내 풀이 검사', ask: '사진에 있는 내 손글씨 풀이를 한 줄씩 읽고, 맞은 줄과 처음 틀린 줄이 어디인지 알려 줘. 글씨를 읽기 어려우면 나에게 물어봐. 틀린 줄은 바로 고쳐 주지 말고 내가 고칠 수 있게 질문해 줘.', photo: true };
export const REVIEW = [
  { label: '왜 틀렸는지', ask: '내 답을 보고 어떤 생각을 잘못했는지 추측해 줘. 바로 알려 주지 말고 질문을 하나씩 해서 내가 찾게 도와줘.' },
  { label: '풀이를 더 쉽게', ask: '풀이를 한 줄씩 왜 그렇게 하는지 더 쉽게 설명해 줘.' },
  { label: '비슷한 문제', ask: '숫자만 바꾼 비슷한 문제를 하나 내 줘. 내가 답하면 맞는지 보고, 틀리면 힌트를 줘.' },
];
export const reviewPrompt = ({ rec, ask, own }) => join([
  ['', ME], ['틀린 문제', problemText(rec)], ['내가 쓴 답', rec.tried.join(' / ')], ['정답과 풀이', `${rec.answer}\n${plain(rec.solution)}`],
  own.trim() && ['헷갈리는 부분', own.trim()], ['부탁', ask], ['지켜 줘', RULES.slice(0, 2).join('\n')]]);

// 내 말로 설명하고 확인받기
export const teachPrompt = ({ topic, task, mine }) => join([
  ['', `${ME} 배운 것을 내 말로 설명해 볼게. 맞게 이해했는지 봐 줘.`], ['주제', topic], ['설명할 것', plain(task)],
  ['내 설명', mine.trim() || '(아래에 이어서 쓸게)'],
  ['부탁', '잘 설명한 점을 하나 말해 줘. 틀렸거나 빠진 점이 있으면 바로 고쳐 주지 말고 질문으로 알려 줘. 내가 다시 설명하면 확인 문제를 하나 내 줘.']]);

export async function copy(text, host = document.body) {
  try {
    if (navigator.clipboard && window.isSecureContext) { await navigator.clipboard.writeText(text); return true; }
  } catch { /* 아래 방법으로 다시 시도 */ }
  const t = document.createElement('textarea');
  t.value = text; t.style.cssText = 'position:fixed;top:0;opacity:0';
  host.append(t); t.focus({ preventScroll: true }); t.select();
  const ok = document.execCommand('copy');
  t.remove();
  return ok;
}
