// 챗GPT에 줄 질문. 화면마다 정해진 것만 골라 넣는다. 이름, 날짜, 성적, 다른 문제는 넣지 않는다.
const ME = '나는 중학교 1학년 수학을 혼자 배우는 학생이야.';
const RULES = ['중1 수준의 짧은 말로 설명해 줘.', '중학교 1학년이 아직 안 배운 내용은 쓰지 마.'];
// 문제를 풀 때는 답을 먼저 말하지 않게 한다. 학생이 질문을 써도 이 안내는 늘 남는다
const GUIDE = [...RULES, '정답이나 전체 풀이를 먼저 말하지 말고, 내가 다음 단계로 갈 수 있도록 질문 하나만 해 줘.'];
const BLUR = '손글씨가 잘 안 보이면 추측하지 말고 어느 줄인지 물어봐 줘.';
const join = (blocks) => blocks.filter(Boolean).map(([t, b]) => (t ? `[${t}]\n${b}` : b)).join('\n\n');
const plain = (s) => s.replace(/\*\*/g, '');
const mine = (own, name = '내 질문') => own?.trim() && [name, own.trim()];

export const problemText = (q) => plain(q.text) + (q.alt ? `\n(그림: ${q.alt})` : q.fig ? '\n(그림이 있는 문제야. 그림 내용을 추측하지 말고 나에게 물어봐.)' : '') + (q.options ? `\n${q.options.map((o, i) => `${i + 1}) ${plain(o)}`).join('\n')}` : '');
// 낸 답. 객관식은 번호와 내용을 함께 쓴다
export const triedList = (tried, options) => tried.filter((t) => t !== '모르겠어요').map((t) => { const i = options ? options.indexOf(t) : -1; return i < 0 ? t : `${i + 1}번 (${plain(t)})`; });
const triedText = (tried, options) => triedList(tried, options).join(' / ') || '아직 못 냈어';

// 설명을 읽다가: 지금 보는 장의 문장만
export const learnPrompt = ({ topic, page, lines, ask, own }) => join([
  ['', ME], ['지금 배우는 것', `${topic} - ${page}\n${plain(lines.join('\n'))}`], mine(own),
  ['부탁', ask], ['지켜 줘', [...RULES, '설명이 끝나면 내가 이해했는지 확인하는 질문을 하나만 해 줘.'].join('\n')]]);

// 직접 묻기: 쓴 말과 고른 주제만
export const freePrompt = ({ topic, ask, own }) => join([['', ME], topic && ['주제', topic], mine(own), ask && ['부탁', ask], ['지켜 줘', RULES.join('\n')]]);

// 문제를 풀다가 (답을 알려 달라고 하지 않는다)
export const HELP = [
  { label: '힌트만 줘', ask: '힌트를 한 번에 하나씩만 줘. 내가 답하면 맞는지 보고 다음 힌트를 줘.' },
  { label: '필요한 개념 설명', ask: '이 문제를 풀 때 필요한 개념을 다른 숫자로 쉽게 설명해 줘. 그다음 이 문제의 첫 단계만 나에게 물어봐 줘.' },
];
// 필기가 있을 때만 사진을 말한다. 없으면 글로 설명한다
export const LOOK = { label: '내 풀이 봐줘', ask: '내 손글씨 풀이 사진을 함께 보낼게. 어디까지 맞았는지 말해 주고, 처음 틀린 곳을 찾게 질문해 줘.', short: '내 손글씨 풀이를 보고, 어디까지 맞았는지 말해 줘. 처음 틀린 곳은 내가 찾게 질문해 줘.', photo: true };
export const TELL = { label: '풀이를 글로 설명하기', ask: '내가 어떻게 풀었는지 글로 적었어. 어디까지 맞았는지 말해 주고, 처음 틀린 곳을 찾게 질문해 줘.', need: '어떻게 풀었는지 한 줄이라도 써 주세요.' };
export const problemPrompt = ({ q, topic = '', tried, hints = [], draft = '', ask, own, photo, told }) => join([
  ['', ME], topic && ['단원과 주제', topic], ['문제', problemText({ text: q.text, fig: q.fig, alt: q.alt, options: q.answer.options })],
  ['내가 낸 답', triedText(tried, q.answer.options)], draft && ['아직 내지 않은 답', draft], hints.length && ['이미 본 힌트', plain(hints.join('\n'))],
  mine(own, told ? '내가 푼 방법' : '막힌 부분'), ['부탁', ask], ['지켜 줘', [...GUIDE, photo && BLUR].filter(Boolean).join('\n')]]);

// 틀린 문제를 다시 볼 때. 정답과 풀이는 학생이 넣기를 골랐을 때만 들어간다
export const CHECK_INK = { ...LOOK, label: '내 풀이 검사', ask: '사진에 있는 내 손글씨 풀이를 한 줄씩 읽고, 맞은 줄과 처음 틀린 줄이 어디인지 알려 줘. 틀린 줄은 바로 고쳐 주지 말고 내가 고칠 수 있게 질문해 줘.' };
export const REVIEW = [
  { label: '왜 틀렸는지', ask: '내 답을 보고 어떤 생각을 잘못했는지 추측해 줘. 바로 알려 주지 말고 질문을 하나씩 해서 내가 찾게 도와줘.' },
  { label: '더 쉽게 설명', ask: '이 문제를 푸는 방법을 한 단계씩 쉽게 설명해 줘. 단계마다 내가 먼저 해 보게 질문해 줘.' },
  { label: '비슷한 문제', ask: '같은 개념을 쓰지만 상황이나 묻는 방법이 다른 문제를 하나 내 줘. 내가 답하면 맞는지 보고, 틀리면 힌트를 줘. 맞히면 또 다른 모양의 문제를 이어서 하나씩 내 줘.' },
];
// again: 다시 푼 풀이. 그때 낸 답은 기록에 없어서 처음 낸 답을 대신 넣지 않는다
export const reviewPrompt = ({ rec, again, solution, ask, own, photo }) => join([
  ['', ME], ['틀린 문제', problemText(rec)], again ? ['풀이', '이 문제를 다시 푼 풀이야.'] : ['내가 낸 답', triedText(rec.tried, rec.options)], solution && ['정답과 풀이', `${rec.answer}\n${plain(rec.solution)}`],
  mine(own, '헷갈리는 부분'), ['부탁', ask], ['지켜 줘', [...GUIDE, photo && BLUR].filter(Boolean).join('\n')]]);

// 내 말로 설명하고 확인받기
export const teachPrompt = ({ topic, task, mine: said, own }) => join([
  ['', `${ME} 배운 것을 내 말로 설명해 볼게. 맞게 이해했는지 봐 줘.`], ['주제', topic], ['설명할 것', plain(task)],
  ['내 설명', said.trim() || '(아래에 이어서 쓸게)'], mine(own),
  ['부탁', '잘 설명한 점을 하나 말해 줘. 틀렸거나 빠진 점이 있으면 바로 고쳐 주지 말고 질문으로 알려 줘. 내가 다시 설명하면 확인 문제를 하나 내 줘.'], ['지켜 줘', RULES.join('\n')]]);

// 링크로 앱을 여는 순간에 함께 쓰려고 기다리지 않고 바로 복사한다
export function copyNow(text, host = document.body) {
  const t = document.createElement('textarea');
  t.value = text; t.inputMode = 'none'; t.style.cssText = 'position:fixed;top:0;opacity:0';
  host.append(t); t.focus({ preventScroll: true }); t.select();
  let ok = false; try { ok = document.execCommand('copy'); } catch { /* 실패로 본다 */ }
  t.remove(); return ok;
}
export async function copy(text, host = document.body) {
  try {
    if (navigator.clipboard && window.isSecureContext) { await navigator.clipboard.writeText(text); return true; }
  } catch { /* 아래 방법으로 다시 시도 */ }
  return copyNow(text, host);
}
