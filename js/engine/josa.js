// 숫자·글자 뒤 조사를 읽는 소리에 맞춘다: 12을(를) → 12를, 1/2을(를) → 1/2을(이분의 일), 점 A과(와) → 점 A와
const PAIRS = [['을(를)', '을', '를'], ['이(가)', '이', '가'], ['은(는)', '은', '는'], ['과(와)', '과', '와'], ['(으)로', '으로', '로'], ['이(라)', '이라', '라'],
  ['이에요', '이에요', '예요'], ['예요', '이에요', '예요'], ['으로', '으로', '로'], ['을', '을', '를'], ['를', '을', '를'],
  ['은', '은', '는'], ['는', '은', '는'], ['이', '이', '가'], ['가', '이', '가'], ['과', '과', '와'], ['와', '과', '와'], ['로', '으로', '로']];
const esc = (s) => s.replace(/[()]/g, '\\$&');
// 12과(와)의처럼 괄호로 표시한 조사는 뒤에 글자가 이어져도 바꾼다
const ALT = (paren) => PAIRS.map((p) => p[0]).filter((k) => k.includes('(') === paren).map(esc).join('|');
const MAP = Object.fromEntries(PAIRS.map(([k, a, b]) => [k, [a, b]]));
const NUM = new RegExp(`(\\^?)(?:(\\d+)\\/)?(\\d+)(\\)?)(${ALT(true)}|(?:${ALT(false)})(?![가-힣]))`, 'g');
// 글자 뒤는 괄호로 표시한 조사만 바꾼다. 영어 글자는 이름으로 읽는다(L, M, N, R만 받침)
const TXT = new RegExp(`(cm|km|kg|mm|[a-zA-Zπ°%가-힣])(\\^\\d)?(\\)?)(${ALT(true)})`, 'g');
const pick = (p, batchim, rieul) => { const [a, b] = MAP[p]; return batchim && !(a === '으로' && rieul) ? a : b; };
export const josa = (text) => text
  .replace(NUM, (_, hat, up, n, close, p, at, all) => {
    if (hat && all[at - 1] === 'm') return `${hat}${n}${close}${pick(p, false, false)}`; // cm^2는 제곱센티미터
    const last = (up || n).at(-1);
    return `${hat}${up ? `${up}/` : ''}${n}${close}${pick(p, hat ? true : '013678'.includes(last), !hat && '178'.includes(last))}`;
  })
  .replace(TXT, (_, c, pw = '', close, p, at, all) => {
    if (c === 'L' && /\d\s?$/.test(all.slice(0, at))) return `${c}${pick(p, false, false)}`; // 3L는 리터
    const k = c.at(-1); const code = k.charCodeAt(0) - 0xac00; const ko = code >= 0 && code < 11172;
    const unit = /^(cm|km|kg|mm)$/.test(c);
    const b = pw && !unit ? true : ko ? code % 28 > 0 : c === 'kg' ? true : !unit && /[lmnrLMNR]/.test(k);
    return `${c}${pw}${close}${pick(p, b, ko ? code % 28 === 8 : /[lrLR]/.test(k) && !unit)}`;
  });
