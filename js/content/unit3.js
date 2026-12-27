// 3단원 문자와 식 — 성취기준 [9수02-01]~[9수02-04]
import { fr, poly, str } from '../engine/poly.js';
import * as D from './draw.js';
import * as T from './draw3.js';

// 풀이에서 'x = 6' 줄이 이어서 두 번 나오면 하나로 줄인다
const tidy = (make) => (r) => { const x = make(r); return { ...x, solution: x.solution.replace(/(^|\s)(x = -?\d+)\n\2(?=\n|$)/gm, '$1$2') }; };
const g = (id, level, make) => ({ id, level, make: tidy(make) });
const undo = (b) => (b > 0 ? `양변에서 ${b}을(를) 빼면` : `양변에 ${-b}을(를) 더하면`);
const num = (value, e) => ({ kind: 'num', value, ...e });
const xis = (v) => num(v, { prefix: 'x =' });
const expr = (value, vars = ['x'], e) => ({ kind: 'expr', value, vars, ...e });
const choice = (r, right, wrongs) => {
  const w = [...new Set(wrongs)].filter((x) => x !== right).slice(0, 3); if (w.length < 3) throw new Error(`보기 부족: ${right} | ${wrongs}`);
  const options = r.shuffle([right, ...w]); return { kind: 'choice', options, index: options.indexOf(right) };
};
const nz = (r, a, b, not = []) => { let x; do x = r.int(a, b); while (!x || not.includes(x)); return x; };
// 과일 저울 두 개를 나란히
const twoScales = (p, s, u, n) => { const f = (k, t) => Array(k).fill(t); const inner = (z) => z.replace(/^<svg[^>]*>|<\/svg>$/g, ''); const fruit = { 사과: 'c', 귤: 'b', 딸기: 'd' };
  return D.svg(360, 304, [`<g>${inner(T.balance({ left: [...f(p, '사과'), ...f(s, '귤')], right: u > 3 ? [`귤 ${u}개`] : f(u, '귤'), fruit }))}</g>`, `<g transform="translate(0,156)">${inner(T.balance({ left: ['귤'], right: [`딸기 ${n}개`], fruit }))}</g>`]); };
const L = (a, b, v = 'x') => poly([[a, v], [b, '']]);
const P = (n) => (String(n).startsWith('-') ? `(${n})` : `${n}`); // 음수는 괄호로
const J = (n) => (n < 0 ? `${n}` : `+${n}`); // 뒤에 이어 쓰는 수
const JP = (n) => (n < 0 ? `+(${n})` : `+${n}`);
const q = (n, d = 1) => str(fr(n, d));
const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
const lcm = (a, b) => (a * b) / gcd(a, b);
const SPOT = ['ㄱ', 'ㄴ', 'ㄷ', '틀린 곳이 없다'];
const spot = (i) => ({ kind: 'choice', options: [...SPOT], index: i });

const letter = [
  g('letter.omit', 1, (r) => {
    const k = nz(r, -9, 9, [1, -1]); const t = r.int(0, 2);
    const [q0, right, w, why] = [
      [`x×${P(k)}×y`, `${k}xy`, [`x${J(k)}y`, `${k}x+y`, `xy${J(k)}`], '수는 문자 앞에, 문자는 알파벳 순서로 써요.'],
      [`a×${P(k)}×a×b`, `${k}a^2b`, [`${2 * k}ab`, `${k}ab^2`, `${k}(2a+b)`], 'a가 두 번 곱해졌으니 a^2이에요.'],
      [`(x+y)×${P(k)}`, `${k}(x+y)`, [`${k}x+y`, `x${J(k)}y`, `${k}xy`], '괄호는 한 덩어리예요. 수를 괄호 앞에 써요.']][t];
    return { text: `${q0}에서 곱셈 기호를 생략하여 바르게 나타낸 것은 어느 것일까요?`, answer: choice(r, right, w), hints: ['수와 문자의 곱에서는 ×를 빼고, 수를 맨 앞에 써요.', '더하기로 바뀌는 것은 아니에요. 모두 곱해진 모양인지 살펴보세요.'], solution: `${why}\n${q0} → ${right}` };
  }),
  g('letter.div', 1, (r) => {
    const [k, m] = r.pick([[3, 2], [5, 2], [4, 3], [7, 3], [5, 4], [9, 2], [7, 5], [8, 3], [5, 3]]); const t = r.int(0, 3);
    const [q0, right, w, s] = [
      [`x÷${k}`, `x/${k}`, [`${k}/x`, `${k}x`, `x-${k}`], `${k}(으)로 나누는 것은 1/${k}을(를) 곱하는 것과 같아요.`],
      [`${k}÷x`, `${k}/x`, [`x/${k}`, `${k}x`, `${k}-x`], '나누는 문자 x가 분모로 가요.'],
      [`x÷${k}×${m}`, `${m}x/${k}`, [`x/${k * m}`, `${k}x/${m}`, `${k * m}x`], `앞에서부터 차례로 해요. x÷${k}은(는) x/${k}, 여기에 ${m}을(를) 곱해요.`],
      [`${m}÷x×${k}`, `${k * m}/x`, [`x/${k * m}`, `${k * m}x`, `${m}x/${k}`], `앞에서부터 차례로 해요. ${m}/x에 ${k}을(를) 곱하면 분자에 곱해져요.`]][t];
    return { text: `${q0}을(를) 나눗셈 기호 없이 바르게 나타낸 것은 어느 것일까요?`, answer: choice(r, right, w), hints: ['나눗셈은 분수로 바꿔요. 나누는 쪽이 분모가 돼요.', '기호가 두 개면 앞에서부터 하나씩 바꿔 보세요.'], solution: `${s}\n${q0} → ${right}` };
  }),
  g('letter.word', 1, (r) => {
    const a = r.int(2, 9); const b = r.int(1, 12); const t = r.int(0, 3);
    const [s, v, h] = [[`x의 ${a}배보다 ${b}만큼 작은 수`, L(a, -b), `x의 ${a}배를 먼저 써요.`], [`x의 ${a}배보다 ${b}만큼 큰 수`, L(a, b), `x의 ${a}배를 먼저 써요.`],
      [`${b}에서 x의 ${a}배를 뺀 수`, poly([[b, ''], [-a, 'x']]), `${b}에서 시작해요. 빼는 것은 x의 ${a}배예요.`], [`x를 ${a}(으)로 나눈 수보다 ${b}만큼 큰 수`, L(`1/${a}`, b), `x를 ${a}(으)로 나눈 수를 먼저 써요. 분수로 쓰면 돼요.`]][t];
    return { text: `다음을 문자를 사용한 식으로 나타내세요.\n${s}`, answer: expr(v), hints: ['말을 앞에서부터 끊어 읽고, 한 덩어리씩 식으로 바꿔 보세요.', h], solution: `${h}\n그래서 식은 ${v}` };
  }),
  g('letter.price', 1, (r) => {
    const p = r.int(3, 12) * 100; const k = r.int(2, 6); const e = r.int(5, 20) * 100; const t = r.int(0, 2);
    const [s, v, sol] = [
      [`한 자루에 ${p}원인 연필 x자루와 ${e}원짜리 필통 한 개의 값`, L(p, e), `연필값은 ${p}×x = ${p}x(원)이에요.\n필통값 ${e}원을 더해요.`],
      [`한 개에 ${p}원인 빵 x개를 사고 10000원을 냈을 때의 거스름돈`, poly([[10000, ''], [-p, 'x']]), `빵값은 ${p}×x = ${p}x(원)이에요.\n낸 돈 10000원에서 빵값을 빼요.`],
      [`한 송이에 x원인 꽃 ${k}송이와 ${e}원짜리 꽃병 한 개의 값`, L(k, e), `꽃값은 x×${k} = ${k}x(원)이에요.\n꽃병값 ${e}원을 더해요.`]][t];
    return { text: `다음을 문자를 사용한 식으로 나타내세요.\n${s}`, answer: expr(v, ['x'], { suffix: '원' }), hints: ['x 대신 2나 3을 넣으면 어떻게 계산할지 먼저 생각해 보세요. 같은 방법으로 x를 쓰면 돼요.', '(한 개의 값)×(개수)를 먼저 식으로 써 보세요.'], solution: `${sol}\n답은 (${v})원` };
  }),
  g('letter.unitmix', 2, (r) => {
    const [a, b, k] = r.pick([['m', 'cm', 100], ['kg', 'g', 1000], ['시간', '분', 60], ['분', '초', 60], ['km', 'm', 1000]]); const n = r.int(2, 9) * 5; const y = r.next() < 0.5;
    const v = poly([[k, 'x'], y ? [1, 'y'] : [n, '']]);
    return { text: `x${a} ${y ? 'y' : n}${b}은(는) 모두 몇 ${b}인지 식으로 나타내세요.`, answer: expr(v, y ? ['x', 'y'] : ['x'], { suffix: b }), hints: [`1${a}은(는) 몇 ${b}인가요? 단위를 먼저 ${b}(으)로 맞춰요.`, `1${a} = ${k}${b}이니까 x${a}은(는) x의 ${k}배만큼의 ${b}이에요.`], solution: `x${a} = ${k}x${b}\n여기에 ${y ? 'y' : n}${b}을(를) 더해 ${v}(${b})` };
  }),
  g('letter.digit', 2, (r) => {
    const k = r.int(1, 9); const t = r.int(0, 3);
    const [s, v, vars, sol] = [
      ['십의 자리 숫자가 a, 일의 자리 숫자가 b인 두 자리 자연수', '10a+b', ['a', 'b'], '10이 a개, 1이 b개예요.'], [`십의 자리 숫자가 a, 일의 자리 숫자가 ${k}인 두 자리 자연수`, L(10, k, 'a'), ['a'], `10이 a개, 1이 ${k}개예요.`],
      [`백의 자리 숫자가 a, 십의 자리 숫자가 b, 일의 자리 숫자가 ${k}인 세 자리 자연수`, `100a+10b+${k}`, ['a', 'b'], `100이 a개, 10이 b개, 1이 ${k}개예요.`],
      [`백의 자리 숫자가 a, 십의 자리 숫자가 ${k}, 일의 자리 숫자가 b인 세 자리 자연수`, `100a+${10 * k}+b`, ['a', 'b'], `100이 a개, 10이 ${k}개, 1이 b개예요.`]][t];
    return { text: `${s}를 식으로 나타내세요.`, answer: expr(v, vars), hints: ['37은 3과 7을 붙여 쓴 것이지만, 값은 10이 3개, 1이 7개예요.', '37 = 10×3+7이에요. 숫자 자리에 문자를 넣어 보세요.'], solution: `${sol}\n그래서 ${v}\nab라고 쓰면 a×b라는 뜻이 되니 조심해요.` };
  }),
  g('letter.wrong', 2, (r) => {
    const k = r.int(2, 9); const bad = r.pick([[`a+a+a = a^3`, 'a를 세 번 더한 것은 3a예요. a^3은 세 번 곱한 것이에요.'], [`0.1×x = 0.x`, '0.1은 1을 줄이지 않고 0.1x라고 써요.'], [`${k}÷x = x/${k}`, `나누는 x가 분모로 가야 해요. ${k}/x가 맞아요.`], [`x×(-1) = x-1`, '빼는 것이 아니라 곱하는 것이에요. -x가 맞아요.'], [`x×${k}+y = ${k}(x+y)`, `${k}은(는) x에만 곱했어요. ${k}x+y가 맞아요.`]]);
    const ok = r.shuffle([`x×${k}×y = ${k}xy`, 'a×a×a = a^3', `x÷${k} = x/${k}`, `(x+y)×${k} = ${k}(x+y)`, '1×x = x', `b×(-${k})×a = -${k}ab`]).slice(0, 3);
    return { text: '다음 중 곱셈 기호나 나눗셈 기호를 **잘못** 생략한 것은 어느 것일까요?', answer: choice(r, bad[0], ok), hints: ['왼쪽 식을 직접 고쳐 보고 오른쪽과 비교해 보세요.', '문자에 2나 3을 넣어 양쪽의 값이 같은지 확인해도 돼요.'], solution: `${bad[0]}은(는) 틀렸어요.\n${bad[1]}` };
  }),
  g('letter.area', 2, (r) => {
    const t = r.int(0, 2); const a = r.int(4, 9);
    if (t === 0) return { text: '그림과 같은 직사각형의 둘레의 길이를 x를 사용한 식으로 나타내세요.', fig: T.rect(170, 84, 'x cm', `${a} cm`), alt: `가로가 x cm, 세로가 ${a} cm인 직사각형`, answer: expr(L(2, 2 * a), ['x'], { suffix: 'cm' }), hints: ['둘레에는 가로가 두 번, 세로도 두 번 나와요.', '가로 두 개는 x의 2배예요. 여기에 세로 두 개를 더해요.'], solution: `가로 두 개: 2×x = 2x\n세로 두 개: 2×${a} = ${2 * a}\n둘레는 ${L(2, 2 * a)} (cm)` };
    if (t === 1) { const h = r.int(2, 6) * 2; return { text: '그림과 같은 삼각형의 넓이를 x를 사용한 식으로 나타내세요.', fig: D.svg(250, 142, [D.poly([[20, 112], [220, 112], [90, 14]], { cls: 'a f' }), D.seg([90, 14], [90, 112], { cls: 'dash' }), D.right([90, 112], [90, 14], [220, 112]), D.text(120, 134, 'x cm'), D.text(97, 75, `${h} cm`, { anchor: 'start', size: 15 })]), alt: `밑변의 길이가 x cm, 높이가 ${h} cm인 삼각형`, answer: expr(L(h / 2, 0), ['x'], { suffix: 'cm^2' }), hints: ['(삼각형의 넓이) = (밑변)×(높이)÷2예요.', `x×${h}÷2에서 수끼리 먼저 계산해 보세요.`], solution: `x×${h}÷2에서 ${h}÷2 = ${h / 2}\n넓이는 ${L(h / 2, 0)} (cm^2)` }; }
    const b = r.int(2, 6); const c = r.int(2, a - 1); const hh = 112; const cc = (hh * c) / a;
    return { text: '그림과 같은 도형의 넓이를 x를 사용한 식으로 나타내세요. (모든 각은 직각)', fig: D.svg(300, 164, [D.poly([[58, 14], [168, 14], [168, 14 + hh - cc], [232, 14 + hh - cc], [232, 14 + hh], [58, 14 + hh]], { cls: 'a f' }), D.seg([168, 14 + hh - cc], [168, 14 + hh], { cls: 'dash' }), D.text(113, 148, 'x cm'), D.text(200, 148, `${b} cm`), D.text(50, 74, `${a} cm`, { anchor: 'end' }), D.text(240, 14 + hh - cc / 2 + 5, `${c} cm`, { anchor: 'start' })]),
      alt: `가로가 x cm, 세로가 ${a} cm인 직사각형의 오른쪽 아래에 가로가 ${b} cm, 세로가 ${c} cm인 직사각형이 붙은 도형`, answer: expr(L(a, b * c), ['x'], { suffix: 'cm^2' }), hints: ['점선을 따라 두 직사각형으로 나누어 보세요.', '왼쪽 직사각형의 넓이는 x를 사용한 식, 오른쪽은 그냥 수가 돼요.'], solution: `왼쪽: x×${a} = ${a}x\n오른쪽: ${b}×${c} = ${b * c}\n넓이는 ${L(a, b * c)} (cm^2)` };
  }),
  g('letter.remain', 2, (r) => {
    const v = r.int(2, 5); const d = v * r.int(4, 9) + r.int(0, 3); const t = r.int(0, 2);
    const [s, u] = [[`${d} km 떨어진 할머니 댁을 향해 시속 ${v} km로 x시간 동안 걸었습니다. 남은 거리는 몇 km인지 식으로 나타내세요.`, 'km'], [`물이 ${d} L 들어 있는 물통에서 1분에 ${v} L씩 x분 동안 물을 뺐습니다. 남은 물은 몇 L인지 식으로 나타내세요.`, 'L'], [`길이가 ${d} cm인 양초가 1시간에 ${v} cm씩 탑니다. 불을 붙이고 x시간이 지났을 때 남은 길이는 몇 cm인지 식으로 나타내세요.`, 'cm']][t]; const a = poly([[d, ''], [-v, 'x']]);
    return { text: s, answer: expr(a, ['x'], { suffix: u }), hints: ['x가 2라면 얼마나 줄어들까요? 먼저 줄어든 양을 식으로 써 보세요.', `한 번에 ${v} ${u}씩 x번 줄어드니까, 줄어든 양은 ${v}×x예요.`], solution: `줄어든 양은 ${v}×x = ${v}x (${u})\n처음 ${d} ${u}에서 빼면 ${a} (${u})` };
  }),
  g('letter.pattern', 3, (r) => {
    if (r.next() < 0.5) { const side = r.pick([3, 4]); const k = r.int(3, 5); const m = side - 1; const name = side === 3 ? '정삼각형' : '정사각형'; return { text: `그림과 같이 성냥개비로 ${name}을 옆으로 이어 붙여 만듭니다. ${name}을 n개 만들 때 필요한 성냥개비의 개수를 n을 사용한 식으로 나타내세요.`, fig: T.sticks(side, k), alt: `성냥개비로 만든 ${name} ${k}개가 옆으로 한 변씩 맞붙어 이어진 그림. 맞붙은 변의 성냥개비는 1개를 함께 쓴다.`, answer: expr(L(m, 1, 'n'), ['n'], { suffix: '개' }), hints: ['1개일 때, 2개일 때, 3개일 때 필요한 개수를 세어 표로 써 보세요.', `첫 도형은 ${side}개가 필요하지만, 하나 더 이을 때마다 ${m}개씩만 더 필요해요.`], solution: `맨 앞 성냥개비 1개를 따로 두면, 도형 하나마다 ${m}개씩 필요해요.\n그래서 ${m}×n에 1을 더해요.\n답은 (${L(m, 1, 'n')})개` }; }
    const d = r.int(2, 4); const c = r.int(1, 3);
    return { text: '그림과 같은 규칙으로 바둑돌을 놓습니다. n번째에 놓이는 바둑돌의 개수를 n을 사용한 식으로 나타내세요.', fig: T.stones(d, c, 3), alt: `바둑돌이 첫 번째에 ${d + c}개, 두 번째에 ${2 * d + c}개, 세 번째에 ${3 * d + c}개 놓여 있다. 한 단계마다 세로로 ${d}개짜리 줄이 하나씩 늘어난다.`, answer: expr(L(d, c, 'n'), ['n'], { suffix: '개' }), hints: ['한 단계 올라갈 때마다 몇 개씩 늘어나나요? 변하지 않는 돌도 찾아보세요.', `늘어나는 줄은 한 줄에 ${d}개예요. n번째에는 이런 줄이 몇 줄 있을까요?`], solution: `${d}개짜리 줄이 n줄이면 ${d}n개\n색이 다른 돌 ${c}개는 항상 그대로예요.\n답은 (${L(d, c, 'n')})개` };
  }),
  g('letter.sale', 3, (r) => {
    const p = r.pick([10, 20, 25, 30, 40, 50]); const n = r.int(1, 4); const v = L(q(n * (100 - p), 100), 0);
    return { text: `정가가 x원인 공책을 ${p}% 할인해서 팝니다. 이 공책 ${n}권을 살 때 내야 하는 돈을 x를 사용한 식으로 나타내세요. (분수나 소수로 써도 돼요.)`, answer: expr(v, ['x'], { suffix: '원' }), hints: [`${p}%를 할인하면 처음 값의 몇 %를 내면 될까요?`, `한 권은 x의 ${100 - p}%, 곧 x×${q(100 - p, 100)}이에요.`], solution: `${p}% 할인이면 ${100 - p}%만 내요. ${100 - p}% = ${q(100 - p, 100)}\n한 권의 값: ${L(q(100 - p, 100), 0)}원${n > 1 ? `\n${n}권이면 ${n}배를 해서 ${v}원` : ''}` };
  }),
  g('letter.salt', 3, (r) => {
    const w = r.int(2, 6) * 100; const s = r.int(1, 6) * 5; const v = L(w / 100, s);
    return { text: `소금물에서 “농도 x%”는 소금물 100 g에 소금이 x g 들어 있다는 뜻입니다. 농도가 x%인 소금물 ${w} g에 소금 ${s} g을 더 넣었을 때, 들어 있는 소금은 모두 몇 g인지 식으로 나타내세요.`, answer: expr(v, ['x'], { suffix: 'g' }), hints: [`${w} g은 100 g짜리 소금물 몇 개와 같을까요?`, '100 g마다 소금이 x g씩 들어 있어요. 처음에 있던 소금부터 식으로 써 보세요.'], solution: `${w} g은 100 g의 ${w / 100}배이니 처음 소금은 ${L(w / 100, 0)} (g)\n더 넣은 ${s} g을 더하면 ${v} (g)` };
  }),
  g('letter.meaning', 3, (r) => {
    const n = r.int(2, 6); const p = r.int(2, 9) * 500; const all = [[`${n}a+${p}`, `한 개에 a원인 사탕 ${n}개와 ${p}원짜리 인형 한 개를 살 때 내는 돈`], [`${p}-${n}a`, `한 개에 a원인 사탕 ${n}개를 사고 ${p}원을 냈을 때 받는 거스름돈`], [`${n}(a+${p})`, `a원짜리 사탕과 ${p}원짜리 인형을 각각 ${n}개씩 살 때 내는 돈`], [`a-${n * p}`, `한 개에 ${p}원인 인형 ${n}개를 사고 a원을 냈을 때 받는 거스름돈`]]; const i = r.int(0, 3);
    return { text: `다음 중 식 ${all[i][0]}이(가) 나타내는 상황은 어느 것일까요?`, answer: choice(r, all[i][1], all.filter((_, k) => k !== i).map((x) => x[1])), hints: ['거꾸로 해 봐요. 보기의 상황을 하나씩 식으로 써 보세요.', '빼는 식이면 거스름돈, 괄호가 있으면 묶음이 여러 개인 상황이에요.'], solution: all.map(([e, s]) => `${s} → ${e}`).join('\n') };
  }),
];

const subst = [
  g('subst.one', 1, (r) => {
    const a = nz(r, -6, 6, [1, -1]); const b = nz(r, -9, 9); const x = nz(r, -6, 6); const v = a * x + b;
    return { text: `x = ${x}일 때, 식 ${L(a, b)}의 값을 구하세요.`, answer: num(v), hints: [`${L(a, 0)}은(는) ${a}×x라는 뜻이에요. 숨은 ×를 되살려요.`, `x 자리에 ${P(x)}을(를) 넣으면 ${a}×${P(x)}${J(b)}이에요.`], solution: `${a}×${P(x)}${J(b)}\n= ${a * x}${J(b)}\n= ${v}` };
  }),
  g('subst.why', 1, (r) => {
    const a = r.int(2, 6); const b = r.int(1, 9); const x = -r.int(2, 6); const m = r.next() < 0.5; const e = m ? `${b}-${a}x` : `${a}x+${b}`;
    const right = m ? `${b}-${a}×(${x})` : `${a}×(${x})+${b}`; const w = m ? [`${b}-${a}${x}`, `${b}-${a}×${-x}`, `(${b}-${a})×(${x})`] : [`${a}${x}+${b}`, `${a}×${-x}+${b}`, `${a}×(${x}+${b})`];
    return { text: `x = ${x}일 때, 식 ${e}의 x에 ${x}을(를) 바르게 대입한 것은 어느 것일까요?`, answer: choice(r, right, w), hints: [`${a}x에는 곱셈 기호가 숨어 있어요.`, '음수를 넣을 때는 괄호로 감싸야 부호가 엉키지 않아요.'], solution: `${a}x = ${a}×x이니까 x 자리에 (${x})을(를) 넣어요.\n${right}` };
  }),
  g('subst.two', 1, (r) => {
    const a = r.int(2, 5); const b = r.int(2, 5); const x = nz(r, -5, 5); const y = -r.int(1, 5); const v = a * x - b * y;
    return { text: `a = ${x}, b = ${y}일 때, ${a}a-${b}b의 값을 구하세요.`, answer: num(v), hints: ['문자가 두 개여도 똑같아요. 각각 제자리에 넣어요. 음수는 괄호를 꼭 해요.', `${a}×${P(x)}-${b}×(${y})을(를) 계산해 보세요.`], solution: `${a}×${P(x)}-${b}×(${y})\n= ${a * x}-(${b * y})\n= ${a * x}+${-b * y}\n= ${v}` };
  }),
  g('subst.machine', 1, (r) => {
    const a = nz(r, -5, 5, [1, -1]); const b = nz(r, -8, 8); const x = nz(r, -5, 5); const first = r.next() < 0.5; const m = `×${P(a)}`; const p = J(b); const st = first ? [m, p] : [p, m]; const v = first ? a * x + b : (x + b) * a;
    return { text: '그림의 수 기계에 수를 넣으면 화살표를 따라 차례로 계산되어 나옵니다. 마지막에 나오는 수를 구하세요.', fig: T.machine(x, st, '?'), alt: `수 기계. 넣은 수 ${x}, 첫 번째 칸 ${st[0]}, 두 번째 칸 ${st[1]}, 나온 수 물음표`, answer: num(v), hints: ['왼쪽 칸부터 차례로 하나씩 계산해요.', `첫 번째 칸을 지나면 ${first ? `${x}×${P(a)}` : `${x}${J(b)}`}의 값이 돼요.`], solution: first ? `${x}×${P(a)} = ${a * x}\n${a * x}${J(b)} = ${v}` : `${x}${J(b)} = ${x + b}\n${P(x + b)}×${P(a)} = ${v}` };
  }),
  g('subst.square', 2, (r) => {
    const x = -r.int(2, 6); const k = r.int(2, 6); const s = x * x; const t = r.int(0, 3);
    const [e, v, sol] = [[`-x^2+${k}x`, -s + k * x, `-(${x})^2+${k}×(${x})\n= -${s}${J(k * x)}`], [`(-x)^2-${k}`, s - k, `-x = ${-x}이므로 ${-x}^2-${k}\n= ${s}-${k}`], [`${k}-x^2`, k - s, `${k}-(${x})^2\n= ${k}-${s}`], [`${k}x^2-x`, k * s - x, `${k}×(${x})^2-(${x})\n= ${k * s}+${-x}`]][t];
    return { text: `x = ${x}일 때, ${e}의 값을 구하세요.`, answer: num(v), hints: ['거듭제곱을 가장 먼저 계산해요. 음수의 제곱은 양수예요.', `x^2 = (${x})^2 = ${s}이에요. x^2 앞에 −가 있는지도 살펴보세요.`], solution: `${sol}\n= ${v}` };
  }),
  g('subst.compare', 2, (r) => {
    const k = r.int(2, 5); const x = -k; const big = r.next() < 0.5; const l = r.shuffle([['-x', k], ['x^2', k * k], ['-x^2', -k * k], ['2x', -2 * k], ['x+1', 1 - k], ['1-2x', 1 + 2 * k], ['x^3', -(k ** 3)], ['3-x', 3 + k]]).filter((a, i, z) => z.findIndex((b) => b[1] === a[1]) === i).slice(0, 4).sort((a, b) => (big ? b[1] - a[1] : a[1] - b[1]));
    return { text: `x = ${x}일 때, 다음 중 값이 가장 ${big ? '큰' : '작은'} 것은 어느 것일까요?`, answer: choice(r, l[0][0], l.slice(1).map((a) => a[0])), hints: ['눈으로 짐작하지 말고 하나씩 값을 구해 보세요.', `모든 x 자리에 (${x})을(를) 괄호째 넣어요.`], solution: l.map(([e, v]) => `${e} → ${v}`).join('\n') };
  }),
  g('subst.frac', 2, (r) => {
    const n = r.int(2, 5) * (r.next() < 0.5 ? -1 : 1); const a = r.int(2, 9); const b = nz(r, -8, 8); const v = a * n + b; const xs = q(1, n);
    return { text: `x = ${xs}일 때, ${a}/x${J(b)}의 값을 구하세요.`, answer: num(v), hints: [`${a}/x은(는) ${a}÷x라는 뜻이에요. 분수를 분수에 넣지 말고 나눗셈으로 바꿔요.`, `${a}÷${P(xs)}은(는) ${a}에 ${xs}의 역수를 곱한 것과 같아요.`], solution: `${a}/x = ${a}÷${P(xs)} = ${a}×${P(n)} = ${a * n}\n${a * n}${J(b)} = ${v}` };
  }),
  g('subst.wrong', 2, (r) => {
    const m = r.int(2, 5); const a = r.int(2, 4); const b = r.int(2, 5) * (r.next() < 0.5 ? -1 : 1); const i = r.int(0, 3); const s = b < 0 ? '-' : '+'; const c = -b * m; const f = a * m * m;
    const l1 = i === 0 ? `${a}×(-${m})^2${s}${Math.abs(b)}×${m}` : `${a}×(-${m})^2${s}${Math.abs(b)}×(-${m})`; const c1 = i === 0 ? -c : c; const l2 = i === 1 ? `${a}×(-${m * m})${J(c1)}` : `${a}×${m * m}${J(c1)}`; const v = (i === 1 ? -f : f) + (i === 2 ? -c1 : c1);
    return { text: `x = -${m}일 때, ${poly([[a, 'x^2'], [b, 'x']])}의 값을 구한 풀이입니다. **처음으로 틀린 곳**은 어디일까요?\n(식의 값) = ${l1} … ㄱ\n= ${l2} … ㄴ\n= ${v} … ㄷ`, answer: spot(i), hints: ['한 줄씩, 바로 윗줄과 값이 같은지 확인해 보세요.', `x 자리마다 (-${m})이(가) 들어갔는지, (-${m})^2의 부호가 맞는지 살펴요.`],
      solution: `바른 풀이\n${a}×(-${m})^2${s}${Math.abs(b)}×(-${m})\n= ${a}×${m * m}${J(c)}\n= ${f + c}\n${i === 3 ? '풀이에 틀린 곳이 없어요.' : `${SPOT[i]}에서 처음 틀렸어요. ${['두 번째 x 자리에 음수의 부호를 빠뜨렸어요.', `(-${m})^2은 음수를 두 번 곱해서 양수예요.`, '마지막 덧셈, 뺄셈의 부호를 틀렸어요.'][i]}`}` };
  }),
  g('subst.life', 2, (r) => {
    const t = r.int(0, 2);
    if (t === 0) { const c = r.int(1, 7) * 5; const v = 331 + (c * 3) / 5; return { text: `기온이 x℃일 때, 소리는 1초 동안 (331+0.6x) m를 갑니다. 기온이 ${c}℃일 때 소리는 1초 동안 몇 m를 가는지 구하세요.`, answer: num(v, { suffix: 'm' }), hints: ['문자 x가 무엇을 나타내는지 먼저 찾아요. 그 자리에 기온을 넣어요.', `331+0.6×${c}을(를) 계산해요. 곱셈이 먼저예요.`], solution: `331+0.6×${c}\n= 331+${(c * 3) / 5}\n= ${v}` }; }
    if (t === 1) { const a = r.int(10, 28); const h = r.int(2, 6); const v = a - 6 * h; return { text: `땅의 기온이 ${a}℃일 때, 높이가 h km인 곳의 기온은 (${a}-6h)℃라고 합니다. 높이가 ${h} km인 곳의 기온을 구하세요.`, answer: num(v, { suffix: '℃' }), hints: ['문자 h가 무엇을 나타내는지 먼저 찾아요.', `${a}-6×${h}을(를) 계산해요. 곱셈이 먼저예요.`], solution: `${a}-6×${h}\n= ${a}-${6 * h}\n= ${v}` }; }
    const c = r.int(-6, 7) * 5; const v = (c * 9) / 5 + 32; return { text: `미국에서는 온도를 화씨(℉)로 나타냅니다. 우리가 쓰는 온도 x℃는 화씨로 (9/5x+32)℉예요. ${c}℃는 화씨로 몇 ℉인지 구하세요.`, answer: num(v, { suffix: '℉' }), hints: ['x 자리에 우리가 쓰는 온도를 넣어요.', `9/5×${P(c)}+32를 계산해요. 먼저 약분하면 쉬워요.`], solution: `9/5×${P(c)}+32\n= ${(c * 9) / 5}+32\n= ${v}` };
  }),
  g('subst.trapezoid', 2, (r) => {
    const a = r.int(3, 8); const b = a + r.int(2, 6); const h = r.int(2, 6) * 2; const v = ((a + b) * h) / 2;
    return { text: `그림과 같은 사다리꼴의 넓이는 1/2(a+b)h (cm^2)입니다. a = ${a}, b = ${b}, h = ${h}일 때 넓이를 구하세요.`, fig: D.svg(260, 146, [D.poly([[70, 28], [170, 28], [226, 116], [24, 116]], { cls: 'a f' }), D.seg([70, 28], [70, 116], { cls: 'dash' }), D.right([70, 116], [70, 28], [226, 116]), D.text(120, 20, 'a cm'), D.text(125, 138, 'b cm'), D.text(78, 78, 'h cm', { anchor: 'start' })]), alt: '윗변이 a cm, 아랫변이 b cm, 높이가 h cm인 사다리꼴', answer: num(v, { suffix: 'cm^2' }), hints: ['1/2, (a+b), h가 모두 곱해진 식이에요.', `1/2×(${a}+${b})×${h}을(를) 괄호부터 계산해요.`], solution: `1/2×(${a}+${b})×${h}\n= 1/2×${a + b}×${h}\n= ${v}` };
  }),
  g('subst.reverse', 3, (r) => {
    const f = r.pick([[1, -1, 0], [1, 2, 0], [2, -1, 1], [1, -3, 2], [-1, 2, 5], [1, 1, -4], [-2, 1, 3]]); const F = (x) => f[0] * x * x + f[1] * x + f[2]; let xs; let x; do { xs = r.shuffle([-4, -3, -2, -1, 1, 2, 3, 4]).slice(0, 5).sort((a, b) => a - b); x = r.pick(xs); } while (xs.filter((k) => F(k) === F(x)).length > 1);
    const e = poly([[f[0], 'x^2'], [f[1], 'x'], [f[2], '']]);
    return { text: `x가 ${xs.join(', ')} 중 하나일 때, 식 ${e}의 값이 ${F(x)}이(가) 되었습니다. x의 값을 구하세요.`, answer: xis(x), hints: ['후보가 다섯 개뿐이에요. 하나씩 넣어 값을 구해 보세요.', 'x와 식의 값을 두 줄짜리 표로 써 보면 빠뜨리지 않아요.'], solution: `${xs.map((k) => `x = ${k} → ${F(k)}`).join('\n')}\n값이 ${F(x)}인 것은 x = ${x}` };
  }),
  g('subst.whole', 3, (r) => {
    const a = r.int(1, 3); const b = nz(r, -4, 4, [a, -a]); const k = nz(r, -6, 9); const m = r.pick([2, 3, 4, -2, -3]); const c = nz(r, -9, 9); const v = m * k + c; const s = poly([[a, 'a'], [b, 'b']]);
    return { text: `${s} = ${k}일 때, ${poly([[m * a, 'a'], [m * b, 'b'], [c, '']])}의 값을 구하세요.`, answer: num(v), hints: ['a와 b를 따로 알 수는 없어요. 묶음째로 넣을 수 있는지 찾아보세요.', `${poly([[m * a, 'a'], [m * b, 'b']])}은(는) ${s}의 몇 배일까요? 계수를 비교해 보세요.`], solution: `${poly([[m * a, 'a'], [m * b, 'b']])} = ${m}×(${s})\n${s} 자리에 ${k}을(를) 통째로 넣으면\n${m}×${P(k)}${J(c)} = ${v}` };
  }),
  g('subst.range', 3, (r) => {
    const lo = -r.int(2, 4); const hi = r.int(1, 5); const c = r.int(1, 9); const t = r.int(0, 2); const [e, F] = [[`${c}-x^2`, (x) => c - x * x], [`x^2+${c}`, (x) => x * x + c], [`${c}-2x`, (x) => c - 2 * x]][t]; const xs = Array.from({ length: hi - lo + 1 }, (_, i) => lo + i); const v = xs.map(F); const M = Math.max(...v); const m = Math.min(...v);
    return { text: `x가 ${lo} 이상 ${hi} 이하인 정수일 때, 식 ${e}의 값 중에서 가장 큰 값과 가장 작은 값의 합을 구하세요.`, answer: num(M + m), hints: ['x에 들어갈 수 있는 정수를 모두 써 보세요. 0도 잊지 마세요.', '각 정수를 넣은 값을 표로 정리하고 가장 큰 값과 가장 작은 값을 골라요. 양 끝이 답이 아닐 수도 있어요.'], solution: `${xs.map((x, i) => `x = ${x} → ${v[i]}`).join('\n')}\n가장 큰 값 ${M}, 가장 작은 값 ${m}\n${M}${JP(m)} = ${M + m}` };
  }),
  g('subst.recip', 3, (r) => {
    const m = r.int(2, 5); const n = -r.int(2, 5); const a = r.int(1, 4); const b = r.int(1, 4); const v = a * m - b * n;
    return { text: `x = ${q(1, m)}, y = ${q(1, n)}일 때, ${a}/x-${b}/y의 값을 구하세요.`, answer: num(v), hints: ['a/x는 a÷x예요. 분수로 나누는 것은 역수를 곱하는 것과 같아요.', `${a}÷${q(1, m)}과(와) ${b}÷(${q(1, n)})을(를) 따로 구한 다음 빼요.`], solution: `${a}/x = ${a}×${m} = ${a * m}\n${b}/y = ${b}×(${n}) = ${b * n}\n${a * m}-(${b * n}) = ${v}` };
  }),
];

const linear = [
  g('linear.terms', 1, (r) => {
    const two = r.next() < 0.5; const a = nz(r, -7, 7, [1, -1]); const b = nz(r, -9, 9, [a]); const c = nz(r, -9, 9, [b]); const e = two ? poly([[a, 'x^2'], [b, 'x'], [c, '']]) : poly([[b, 'x'], [c, '']]); const d = two ? 2 : 1; const v = b + c + d;
    return { text: `다항식 ${e}에서 x의 계수를 a, 상수항을 b, 다항식의 차수를 c라고 할 때, a+b+c의 값을 구하세요.`, answer: num(v), hints: ['앞에 붙은 부호까지 모두 계수와 상수항이에요.', '계수는 문자 앞에 곱해진 수, 상수항은 문자가 없는 항, 차수는 문자를 곱한 횟수 중 가장 큰 것이에요.'], solution: `x의 계수 a = ${b}\n상수항 b = ${c}\n차수 c = ${d}\n${b}${JP(c)}+${d} = ${v}` };
  }),
  g('linear.is', 1, (r) => {
    const n = () => r.int(2, 9); const right = r.pick([poly([[n(), ''], [-n(), 'x']]), `x/${n()}-${n()}`, `-x+${n()}`, `${n()}x`]); const w = r.shuffle([`x^2+${n()}`, `${n()}/x+${n()}`, `0×x+${n()}`, `${n()}`, `x^2-${n()}x`]).slice(0, 3);
    return { text: '다음 중 x에 대한 일차식은 어느 것일까요?', answer: choice(r, right, w), hints: ['일차식은 차수가 1인 다항식이에요. 문자가 한 번만 곱해져 있어야 해요.', 'x가 분모에 있으면 곱한 것이 아니라 나눈 것이라 다항식이 아니에요. x의 계수가 0이면 x가 사라져요.'], solution: `${right}은(는) x를 한 번 곱한 항이 있고 차수가 1이에요.\n${w.map((x) => `${x} → ${x.includes('^2') ? '차수가 2' : x.includes('/x') ? 'x가 분모에 있어 다항식이 아님' : 'x가 남지 않아 차수가 0'}`).join('\n')}` };
  }),
  g('linear.like', 1, (r) => {
    const n = () => nz(r, -9, 9, [1, -1]); const v = r.pick(['x', 'y', 'a']); const u = v === 'a' ? 'b' : v === 'x' ? 'y' : 'x'; const k = n();
    const right = r.pick([`${n()}${v}, ${n()}${v}`, `${v}, ${n()}${v}`, `${n()}${v}^2, ${n()}${v}^2`]);
    return { text: '다음 중 동류항끼리 짝 지은 것은 어느 것일까요?', answer: choice(r, right, [`${k}${v}, ${k}${u}`, `${n()}${v}, ${n()}${v}^2`, `${k}${v}, ${k}`]), hints: ['계수는 달라도 괜찮아요. 문자와 차수를 보세요.', '문자도 같고, 그 문자를 곱한 횟수도 같아야 동류항이에요.'], solution: `${right}: 문자와 차수가 모두 같으니 동류항이에요.\n나머지는 문자가 다르거나 차수가 달라요.` };
  }),
  g('linear.mul', 1, (r) => {
    const k = nz(r, -6, 6, [1, -1]); const a = nz(r, -6, 6); const b = nz(r, -9, 9); const v = L(k * a, k * b);
    return { text: `${k}(${L(a, b)})을(를) 계산하세요.`, answer: expr(v), hints: ['괄호 앞의 수는 괄호 안의 **모든** 항에 곱해요.', `${k}×(${L(a, 0)})와 ${k}×${P(b)}을(를) 각각 계산해요.`], solution: `${k}×(${L(a, 0)}) = ${L(k * a, 0)}\n${k}×${P(b)} = ${k * b}\n답은 ${v}` };
  }),
  g('linear.add', 1, (r) => {
    const a = nz(r, -7, 7); const b = nz(r, -9, 9); const c = nz(r, -7, 7, [-a]); const d = nz(r, -9, 9); const v = L(a + c, b + d);
    return { text: `(${L(a, b)})+(${L(c, d)})을(를) 계산하세요.`, answer: expr(v), hints: ['x가 있는 항끼리, 수는 수끼리 모아요.', `x의 계수끼리 ${a}${JP(c)}, 상수항끼리 ${b}${JP(d)}을(를) 계산해요.`], solution: `x의 계수: ${a}${JP(c)} = ${a + c}\n상수항: ${b}${JP(d)} = ${b + d}\n답은 ${v}` };
  }),
  g('linear.sub', 2, (r) => {
    const a = nz(r, -7, 7); const b = nz(r, -9, 9); const c = nz(r, -7, 7, [a]); const d = nz(r, -9, 9); const v = L(a - c, b - d);
    return { text: `(${L(a, b)})-(${L(c, d)})을(를) 계산하세요.`, answer: expr(v), hints: ['괄호 앞의 −는 괄호 안의 모든 항에 (-1)을 곱하라는 뜻이에요.', `빼는 괄호를 풀면 ${L(-c, -d)}이에요. 이제 동류항끼리 모아요.`], solution: `괄호를 풀면 ${L(a, b)}${poly([[-c, 'x']]).startsWith('-') ? '' : '+'}${L(-c, -d)}\nx의 계수: ${a}-${P(c)} = ${a - c}\n상수항: ${b}-${P(d)} = ${b - d}\n답은 ${v}` };
  }),
  g('linear.div', 2, (r) => {
    const n = r.pick([2, 3, 4, 5, -2, -3, -4]); const dn = r.pick([1, 1, 2, 3].filter((x) => gcd(x, n) === 1)); const a = nz(r, -4, 4); const b = nz(r, -5, 5); const A = n * a; const B = n * b; const v = L(a * dn, b * dn); const s = q(n, dn); const inv = q(dn, n);
    return { text: `(${L(A, B)})÷${P(s)}을(를) 계산하세요.`, answer: expr(v), hints: ['나눗셈은 역수의 곱셈으로 바꿀 수 있어요.', `괄호 안의 모든 항에 ${inv}을(를) 곱해 보세요.`], solution: `÷${P(s)}을(를) ×${P(inv)}(으)로 바꿔요.\nx의 계수: ${A}×${P(inv)} = ${a * dn}\n상수항: ${B}×${P(inv)} = ${b * dn}\n답은 ${v}` };
  }),
  g('linear.dist', 2, (r) => {
    let k; let m; let a; let b; let c; let d; do { k = r.int(2, 5); m = -r.int(2, 5); a = r.int(1, 4); b = nz(r, -5, 5); c = r.int(1, 4); d = nz(r, -5, 5); } while (k * a + m * c === 0); const v = L(k * a + m * c, k * b + m * d);
    return { text: `${k}(${L(a, b)})${m}(${L(c, d)})을(를) 계산하세요.`, answer: expr(v), hints: ['괄호를 하나씩 먼저 풀어요. 두 번째 괄호는 앞의 −까지 함께 곱해요.', `앞 괄호를 풀면 ${L(k * a, k * b)}이에요. 뒤 괄호에는 ${m}을(를) 곱해요.`], solution: `${k}(${L(a, b)}) = ${L(k * a, k * b)}\n${m}(${L(c, d)}) = ${L(m * c, m * d)}\n동류항끼리 모으면 ${v}` };
  }),
  g('linear.blank', 2, (r) => {
    const a = nz(r, -6, 6); const b = nz(r, -8, 8); const c = nz(r, -6, 6, [a, -a]); const d = nz(r, -8, 8); const t = r.int(0, 2); const A = L(a, b); const B = L(c, d);
    const [s, v, h] = [[`□+(${A}) = ${B}`, L(c - a, d - b), `□ = (${B})-(${A})`], [`□-(${A}) = ${B}`, L(c + a, d + b), `□ = (${B})+(${A})`], [`(${A})-□ = ${B}`, L(a - c, b - d), `□ = (${A})-(${B})`]][t];
    return { text: `□ 안에 알맞은 식을 구하세요.\n${s}`, answer: expr(v), hints: ['숫자라면 어떻게 할까요? □+3 = 8이나 9-□ = 4일 때를 떠올려 보세요.', `${h}이에요.`], solution: `${h}\n= ${v}` };
  }),
  g('linear.mistake', 2, (r) => {
    const a = r.int(2, 7); const b = r.int(2, 9); const k = r.int(2, 6); const all = [[`-(${a}x-${b})`, `-${a}x+${b}`, `-${a}x-${b}`], [`${k}(x+${b})`, `${k}x+${k * b}`, `${k}x+${b}`], [`${a}x+${b}x`, `${a + b}x`, `${a + b}x^2`], [`${a + 1}x-x`, `${a}x`, `${a + 1}`], [`(${k}x+${k * b})÷${k}`, `x+${b}`, `x+${k * b}`], [`${a}x+${b}`, null, `${a + b}x`]];
    const l = r.shuffle(all.filter((x) => x[1])); const right = l[0]; const w = r.shuffle([...l.slice(1), all[5]]).slice(0, 3);
    return { text: '다음 중 계산이 옳은 것은 어느 것일까요?', answer: choice(r, `${right[0]} = ${right[1]}`, w.map((x) => `${x[0]} = ${x[2]}`)), hints: ['괄호 앞의 수나 부호가 괄호 안 끝까지 곱해졌는지 보세요.', '헷갈리면 x에 2를 넣어 양쪽의 값을 비교해 보세요.'], solution: `${right[0]} = ${right[1]} (옳아요)\n${w.map((x) => (x[1] ? `${x[0]}은(는) ${x[1]}` : `${x[0]}은(는) 동류항이 아니라 더 간단히 할 수 없어요`)).join('\n')}` };
  }),
  g('linear.perim', 2, (r) => {
    const a = r.int(1, 4); const b = r.int(1, 6); const c = r.int(1, 4); const d = -r.int(1, 3); const u = ' cm';
    if (r.next() < 0.5) { const v = L(2 * (a + c), 2 * (b + d)); return { text: '그림과 같은 직사각형의 둘레의 길이를 간단한 식으로 나타내세요.', fig: T.rect(180, 84, `(${L(a, b)})${u}`, `(${L(c, d)})${u}`, '', 118), alt: `가로가 (${L(a, b)}) cm, 세로가 (${L(c, d)}) cm인 직사각형`, answer: expr(v, ['x'], { suffix: 'cm' }), hints: ['둘레는 가로와 세로를 더한 것의 2배예요.', '먼저 (가로)+(세로)를 동류항끼리 모아 간단히 해 보세요.'], solution: `(가로)+(세로) = ${L(a + c, b + d)}\n둘레는 2(${L(a + c, b + d)}) = ${v}` }; }
    const e = r.int(1, 3); const f = r.int(1, 5); const v = L(a + c + e, b + d + f); const [A, B, C] = [[130, 16], [36, 122], [252, 122]];
    return { text: '그림과 같은 삼각형의 둘레의 길이를 간단한 식으로 나타내세요. (단위는 cm)', fig: D.svg(300, 152, [D.poly([A, B, C], { cls: 'a f' }), D.text(74, 62, L(a, b), { anchor: 'end' }), D.text(202, 62, L(c, d), { anchor: 'start' }), D.text(144, 144, L(e, f))]), alt: `세 변의 길이가 각각 (${L(a, b)}) cm, (${L(c, d)}) cm, (${L(e, f)}) cm인 삼각형`, answer: expr(v, ['x'], { suffix: 'cm' }), hints: ['둘레는 세 변을 모두 더한 것이에요.', 'x가 있는 항끼리, 상수항끼리 모아 보세요. x 앞에 수가 없으면 계수는 1이에요.'], solution: `x의 계수: ${a}+${c}+${e} = ${a + c + e}\n상수항: ${b}${JP(d)}+${f} = ${b + d + f}\n둘레는 ${v}` };
  }),
  g('linear.wrongop', 3, (r) => {
    const a = nz(r, -5, 5); const b = nz(r, -8, 8); let c; do c = nz(r, -6, 6); while (c + 2 * a === 0 || c - 2 * a === 0 || c + a === 0 || c - a === 0); const d = nz(r, -8, 8); const add = r.next() < 0.5; const s = add ? 1 : -1; const o = L(c + s * a, d + s * b); const v = L(c + 2 * s * a, d + 2 * s * b);
    return { text: `어떤 식${add ? '에' : '에서'} ${L(a, b)}을(를) ${add ? '더해야' : '빼야'} 할 것을 잘못하여 ${add ? '뺐더니' : '더했더니'} ${L(c, d)}이(가) 되었습니다. 바르게 계산한 식을 구하세요.`, answer: expr(v), hints: ['먼저 “어떤 식”을 찾아요. 잘못한 계산을 거꾸로 되돌리면 돼요.', `(어떤 식)${add ? '-' : '+'}(${L(a, b)}) = ${L(c, d)}이에요. 여기서 어떤 식을 구해요.`], solution: `(어떤 식) = (${L(c, d)})${add ? '+' : '-'}(${L(a, b)}) = ${o}\n바른 계산: (${o})${add ? '+' : '-'}(${L(a, b)}) = ${v}` };
  }),
  g('linear.frac', 3, (r) => {
    let m; let n; let a; let b; let c; let d; let X1; do { [m, n] = r.pick([[2, 3], [3, 2], [2, 4], [3, 6], [3, 4], [2, 6], [4, 2]]); a = nz(r, -5, 5); b = nz(r, -5, 5); c = r.int(1, 5); d = nz(r, -5, 5); X1 = lcm(m, n); } while ((a * X1) / m - (c * X1) / n === 0 || gcd(gcd(a, b), m) > 1 || gcd(gcd(c, d), n) > 1);
    const A = (a * X1) / m - (c * X1) / n; const B = (b * X1) / m - (d * X1) / n; const v = L(q(A, X1), q(B, X1));
    return { text: `1/${m}(${L(a, b)})-1/${n}(${L(c, d)})을(를) 계산하세요. (계수가 분수이면 분수로 쓰세요.)`, answer: expr(v), hints: ['괄호를 풀고 x항끼리, 상수항끼리 통분해요. 뒤 괄호는 −까지 곱해요.', `x의 계수는 ${q(a, m)}-${q(c, n)}이에요. 분모를 ${X1}(으)로 통분해 보세요.`], solution: `괄호를 풀면 ${L(q(a, m), q(b, m))}${L(q(-c, n), q(-d, n))}\nx의 계수: ${q(a, m)}-${q(c, n)} = ${q(A, X1)}\n상수항: ${q(b, m)}-${P(q(d, n))} = ${q(B, X1)}\n답은 ${v}` };
  }),
  g('linear.degree', 3, (r) => {
    const k = nz(r, -6, 6, [1, -1]); const b = nz(r, -7, 7); const c = nz(r, 1, 9); const d = nz(r, -7, 7, [-b]); const v = k + b + d;
    return { text: `다항식 ${poly([[k, 'x^2'], [b, 'x'], [c, '']])}-ax^2${d < 0 ? L(d, 0) : `+${L(d, 0)}`}이(가) x에 대한 일차식이 되도록 하는 수 a의 값을 m, 이때 간단히 한 식에서 x의 계수를 n이라고 합니다. m+n의 값을 구하세요.`, answer: num(v), hints: ['일차식이 되려면 x^2 항이 사라져야 해요.', `x^2 항끼리 모으면 계수는 ${k}-a예요. 이것이 0이 되어야 해요.`], solution: `x^2의 계수 ${k}-a가 0이어야 하므로 m = ${k}\nx의 계수는 ${b}${JP(d)} = ${b + d}이므로 n = ${b + d}\nm+n = ${v}` };
  }),
  g('linear.wall', 3, (r) => {
    let A; let B; let C; do { A = [nz(r, -3, 4), nz(r, -5, 5)]; B = [nz(r, -3, 4), nz(r, -5, 5)]; C = [nz(r, -3, 4), nz(r, -5, 5)]; } while (A[0] + B[0] === 0 || C[0] + B[0] === 0 || A[0] + 2 * B[0] + C[0] === 0);
    const e = (p) => L(...p); const plus = (p, s) => [p[0] + s[0], p[1] + s[1]]; const l = plus(A, B); const R = plus(B, C); const top = plus(l, R); const up = r.next() < 0.5;
    const rows = up ? [['?'], ['', ''], [e(A), e(B), e(C)]] : [[e(top)], ['', e(R)], ['?', e(B), '']]; const v = up ? e(top) : e(A);
    return { text: '이웃한 두 칸의 식을 더하면 바로 위 칸의 식이 됩니다. 물음표에 알맞은 식을 구하세요.', fig: T.wall(rows), alt: `식을 쌓은 벽(위에서부터, 이웃한 두 칸의 합이 바로 위 칸). ${rows.map((x, i) => `${['맨 위', '가운데', '맨 아래'][i]} 줄: ${x.map((t) => (t === '' ? '빈칸' : t === '?' ? '물음표' : t)).join(' | ')}`).join(' / ')}`, answer: expr(v),
      hints: up ? ['맨 아래 줄에서 시작해 가운데 줄부터 채워요.', '가운데 줄의 왼쪽 칸은 맨 아래의 첫째 칸과 둘째 칸의 합이에요.'] : ['위에서 아래로 내려갈 때는 더하기를 거꾸로, 빼기로 생각해요.', '가운데 줄 왼쪽 칸은 (맨 위)-(가운데 줄 오른쪽 칸)이에요.'],
      solution: up ? `가운데 줄: ${e(l)}, ${e(R)}\n맨 위: ${v}` : `가운데 왼쪽: (${e(top)})-(${e(R)}) = ${e(l)}\n물음표: (${e(l)})-(${e(B)}) = ${v}` };
  }),
];

const eq = (a, b, c, d) => `${L(a, b)} = ${L(c, d)}`;
const equality = [
  g('equality.is', 1, (r) => {
    const a = r.int(2, 7); const b = r.int(1, 9); const c = r.int(2, 9); const right = r.pick([`${a}x-${b} = ${c}`, `x+${b} = ${a}x`, `x/${a} = ${b}`]);
    return { text: '다음 중 방정식은 어느 것일까요?', answer: choice(r, right, r.shuffle([`${a}x+${b}`, `${b}+${c} = ${b + c}`, `x+${a}x = ${a + 1}x`, `x-${b} > ${c}`]).slice(0, 3)), hints: ['먼저 등호 =가 있는지 살펴보세요.', 'x에 어떤 수를 넣으면 참, 다른 수를 넣으면 거짓이 되는 등식을 찾아요.'], solution: `${right}은(는) x의 값에 따라 참이 되기도, 거짓이 되기도 하니 방정식이에요.\n등호가 없거나, x가 없거나, 어떤 x를 넣어도 항상 참이면 방정식이 아니에요.` };
  }),
  g('equality.check', 1, (r) => {
    const x = nz(r, -4, 5); const mk = (z) => { const a = r.int(2, 5); const b = nz(r, -7, 7); return `${L(a, b)} = ${a * z + b}`; }; const others = r.shuffle([-5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6].filter((k) => k !== x)).slice(0, 3); const right = mk(x);
    return { text: `다음 방정식 중 해가 x = ${x}인 것은 어느 것일까요?`, answer: choice(r, right, others.map(mk)), hints: ['해는 등식을 참이 되게 하는 x의 값이에요. 풀지 않고 넣어 보기만 해도 돼요.', `각 식의 x 자리에 ${P(x)}을(를) 넣고, 왼쪽 값과 오른쪽 값이 같은지 보세요.`], solution: `${right}에 x = ${x}을(를) 넣으면 왼쪽이 ${right.split('= ')[1]}이(가) 되어 양쪽이 같아요.\n다른 식은 양쪽의 값이 달라요.` };
  }),
  g('equality.write', 1, (r) => {
    const a = r.int(2, 6); const b = r.int(2, 9); const x = r.int(3, 9); const t = r.int(0, 2);
    const [s, right, w] = [
      [`어떤 수 x의 ${a}배에서 ${b}을(를) 뺀 수는 ${a * x - b}과(와) 같다.`, `${a}x-${b} = ${a * x - b}`, [`${a}(x-${b}) = ${a * x - b}`, `${a}x+${b} = ${a * x - b}`, `${b}-${a}x = ${a * x - b}`]],
      [`어떤 수 x에 ${b}을(를) 더한 수의 ${a}배는 ${a * (x + b)}이다.`, `${a}(x+${b}) = ${a * (x + b)}`, [`${a}x+${b} = ${a * (x + b)}`, `x+${a * b} = ${a * (x + b)}`, `${a}(x-${b}) = ${a * (x + b)}`]],
      [`공책 ${a * x + b}권을 x명에게 ${a}권씩 나누어 주었더니 ${b}권이 남았다.`, `${a * x + b}-${a}x = ${b}`, [`${a}x-${a * x + b} = ${b}`, `${a * x + b}+${a}x = ${b}`, `${a}x = ${a * x + 2 * b}`]]][t];
    return { text: `다음 문장을 등식으로 바르게 나타낸 것은 어느 것일까요?\n${s}`, answer: choice(r, right, w), hints: ['문장에서 “같다”, “이다”에 해당하는 곳에 =를 놓아요.', '=의 왼쪽과 오른쪽에 각각 무엇이 와야 하는지 말로 먼저 써 보세요.'], solution: `문장을 순서대로 옮기면\n${right}` };
  }),
  g('equality.scale', 1, (r) => {
    const n = r.int(1, 3); const x = r.int(2, 9); const b = r.int(1, 8); const c = n * x + b;
    return { text: '그림의 양팔저울은 수평입니다. 모양이 같은 주머니는 무게도 모두 같습니다. 주머니 한 개의 무게는 몇 g인지 구하세요. (추에 쓴 수는 추의 무게이고 단위는 g)', fig: T.balance({ left: [...Array(n).fill('x'), b], right: [c] }), alt: `수평인 양팔저울. 왼쪽 접시에는 주머니 ${n}개와 ${b} g 추, 오른쪽 접시에는 ${c} g 추`, answer: num(x, { suffix: 'g' }), hints: ['양쪽에서 똑같은 무게를 덜어 내도 저울은 계속 수평이에요.', `양쪽에서 ${b} g씩 덜어 내면 왼쪽에는 주머니만 남아요.`], solution: `양쪽에서 ${b} g씩 덜어 내면 주머니 ${n}개 = ${c - b} g${n > 1 ? `\n양쪽을 ${n}(으)로 나누면 주머니 한 개 = ${x} g` : ''}` };
  }),
  g('equality.root', 2, (r) => {
    const x = r.int(-2, 2); const a = nz(r, -4, 5); const c = nz(r, -4, 5, [a]); const b = nz(r, -6, 6); const d = (a - c) * x + b;
    return { text: `x가 -2, -1, 0, 1, 2 중 하나일 때, 방정식 ${eq(a, b, c, d)}의 해를 구하세요.`, answer: xis(x), hints: ['다섯 개의 수를 하나씩 넣어 양쪽의 값을 비교해 보세요.', '왼쪽 식의 값과 오른쪽 식의 값을 표로 써 보면 같아지는 곳이 보여요.'], solution: `${[-2, -1, 0, 1, 2].map((k) => `x = ${k} → 왼쪽 ${a * k + b}, 오른쪽 ${c * k + d}`).join('\n')}\n양쪽이 같아지는 것은 x = ${x}` };
  }),
  g('equality.prop', 2, (r) => {
    const c = r.int(2, 9); const good = [`a = b이면 a-${c} = b-${c}`, `a/${c} = b/${c}이면 a = b`, `a = b이면 -${c}a = -${c}b`, `a = b이면 ${c}-a = ${c}-b`, `a = 2b이면 a+${c} = 2b+${c}`, `a+${c} = b+${c}이면 a = b`];
    const bad = [[`a = b이면 a+${c} = b-${c}`, '한쪽은 더하고 한쪽은 뺐어요.'], ['ac = bc이면 a = b', 'c = 0이면 a와 b가 달라도 0 = 0이 돼요.'], [`a = 2b이면 a+${c} = 2(b+${c})`, `오른쪽은 ${2 * c}만큼 커졌어요.`], ['a/2 = b/3이면 2a = 3b', '양변에 6을 곱하면 3a = 2b예요.'], [`a = b이면 a+${c} = b`, '한쪽에만 더했어요.'], [`a = b이면 ${c}a = b/${c}`, '한쪽은 곱하고 한쪽은 나눴어요.']];
    const right = r.pick(good); const w = r.shuffle(bad).slice(0, 3);
    return { text: '다음 중 항상 옳은 것은 어느 것일까요?', answer: choice(r, right, w.map((z) => z[0])), hints: ['앞의 등식에서 뒤의 등식으로 갈 때 **양변에 똑같은 일**을 했는지 보세요.', '0으로 나눌 수는 없어요. 문자가 0일 수도 있다는 점을 조심해요.'], solution: `${right}: 양변에 같은 계산을 했으니 옳아요.\n${w.map(([s, y]) => `✗ ${s} → ${y}`).join('\n')}` };
  }),
  g('equality.trans', 2, (r) => {
    const n = r.int(2, 9); const x = r.int(2, 9); const t = r.int(0, 3); const o = [`양변에 ${n}을(를) 더한다`, `양변에서 ${n}을(를) 뺀다`, `양변에 ${n}을(를) 곱한다`, `양변을 ${n}(으)로 나눈다`]; const [A, B] = [[`x-${n} = ${x}`, `x = ${x + n}`], [`x+${n} = ${x + n}`, `x = ${x}`], [`x/${n} = ${x}`, `x = ${n * x}`], [`${n}x = ${n * x}`, `x = ${x}`]][t];
    return { text: `방정식 ${A}을(를) ${B}(으)로 바꾸었습니다. 이때 한 일은 어느 것일까요?`, answer: choice(r, o[t], o.filter((_, i) => i !== t)), hints: ['왼쪽에 x만 남기려고 무엇을 없앴는지 보세요.', '더해진 것은 빼서, 곱해진 것은 나누어서 없앨 수 있어요. 거꾸로도 마찬가지예요.'], solution: `${o[t]}\n그러면 ${B}이(가) 돼요.` };
  }),
  g('equality.step', 2, (r) => {
    const a = r.int(2, 7); const x = nz(r, -6, 8); const b = nz(r, -9, 9); const m = a * x; const v = m + x;
    return { text: `방정식 ${L(a, b)} = ${m + b}을(를) 등식의 성질로 푸는 과정입니다.\n양변${b > 0 ? `에서 ${b}을(를) 빼면` : `에 ${-b}을(를) 더하면`} ${a}x = ㉠\n양변을 ${a}(으)로 나누면 x = ㉡\n㉠과 ㉡에 알맞은 수의 합을 구하세요.`, answer: num(v), hints: ['왼쪽에 한 일을 오른쪽에도 똑같이 해요.', `㉠은 ${m + b}${b > 0 ? `-${b}` : `+${-b}`}을(를) 계산한 값이에요.`], solution: `㉠: ${m + b}${b > 0 ? `-${b}` : `+${-b}`} = ${m}\n㉡: ${m}÷${a} = ${x}\n합은 ${v}` };
  }),
  g('equality.always', 2, (r) => {
    const a = r.int(2, 6); const b = r.int(1, 8); const c = r.int(2, 6); const right = r.pick([`${a}(x+${b}) = ${a}x+${a * b}`, `${a + c}x-${c}x = ${a}x`, `x+${b} = ${b}+x`, `${a}x-${b} = -${b}+${a}x`]); const w = r.shuffle([`${a}x+${b} = ${a + b}x`, `x+${b} = ${b}`, `${a}x = ${a}x+${b}`, `${a}(x-${b}) = ${a}x-${b === 1 ? a + 1 : b}`, `${c}x = ${c + 1}`]).slice(0, 3);
    return { text: '다음 중 x에 어떤 수를 넣어도 항상 참이 되는 등식(항등식)은 어느 것일까요?', answer: choice(r, right, w), hints: ['양쪽을 각각 간단히 해서 똑같은 식이 되는지 보세요.', 'x에 0과 1을 차례로 넣어 보고, 한 번이라도 거짓이면 지워요.'], solution: `${right}은(는) 양쪽을 간단히 하면 똑같은 식이에요. 그래서 항상 참이에요.\n나머지는 거짓이 되는 x가 있어요.` };
  }),
  g('equality.ident', 3, (r) => {
    const c = nz(r, -5, 6, [1, -1]); const d = nz(r, -7, 7); const e = nz(r, -5, 5, [-c]); const v = c + e + d;
    return { text: `등식 ax${J(c * d)} = ${c}(x+b)${e < 0 ? L(e, 0) : `+${L(e, 0)}`}이(가) x에 대한 항등식일 때, 두 수 a, b에 대하여 a+b의 값을 구하세요.`, answer: num(v), hints: ['항등식은 양쪽을 간단히 하면 똑같은 식이 돼요. 먼저 오른쪽 괄호를 풀어요.', 'x의 계수끼리 같고, 상수항끼리 같아야 해요.'], solution: `오른쪽을 정리하면 x의 계수는 ${c}${JP(e)} = ${c + e}, 상수항은 ${c}×b예요.\nx의 계수가 같으니 a = ${c + e}\n상수항이 같으니 ${c}b = ${c * d}, b = ${d}\na+b = ${v}` };
  }),
  g('equality.param', 3, (r) => {
    const x = nz(r, -5, 5, [1]); const a = nz(r, -6, 6); const b = nz(r, -8, 8); const c = nz(r, -5, 5); const d = a * x + b - c * x;
    return { text: `방정식 ax${J(b)} = ${L(c, d)}의 해가 x = ${x}일 때, 수 a의 값을 구하세요.`, answer: num(a, { prefix: 'a =' }), hints: ['해를 x 자리에 넣으면 등식이 참이 돼요.', `x에 ${P(x)}을(를) 넣으면 a만 모르는 식이 돼요. 오른쪽 값부터 계산해 보세요.`], solution: `x = ${x}을(를) 넣으면 a×${P(x)}${J(b)} = ${c * x + d}\n${undo(b)} a×${P(x)} = ${a * x}\n양변을 ${P(x)}(으)로 나누면 a = ${a}` };
  }),
  g('equality.scale2', 3, (r) => {
    const m = r.int(2, 4); const n = r.int(2, 5); const p = r.int(1, 2); const s = r.int(1, 2); const u = p * m + s;
    return { text: '두 양팔저울이 모두 수평입니다. 같은 과일은 무게가 모두 같습니다. 사과 1개의 무게는 딸기 몇 개의 무게와 같은지 구하세요.', fig: twoScales(p, s, u, n), alt: `양팔저울 두 개. 첫째 저울: 왼쪽에 사과 ${p}개와 귤 ${s}개, 오른쪽에 귤 ${u}개. 둘째 저울: 왼쪽에 귤 1개, 오른쪽에 딸기 ${n}개`, answer: num(m * n, { suffix: '개' }), hints: ['첫째 저울의 양쪽에서 귤을 똑같이 덜어 내 보세요.', '사과 1개가 귤 몇 개와 같은지 알아낸 다음, 귤을 딸기로 바꿔요.'], solution: `첫째 저울의 양쪽에서 귤을 ${s}개씩 덜어 내면 사과 ${p}개 = 귤 ${u - s}개${p > 1 ? `\n양쪽을 ${p}(으)로 나누면 사과 1개 = 귤 ${m}개` : ''}\n귤 1개 = 딸기 ${n}개이므로 사과 1개 = 딸기 ${m}×${n} = ${m * n}개` };
  }),
  g('equality.roots', 3, (r) => {
    let p; let s; do { p = r.int(-3, 3); s = r.int(-3, 3); } while (p >= s || p + s === 0); const b = p + s; const c = -p * s;
    return { text: `절댓값이 3 이하인 정수 중에서 등식 x^2 = ${L(b, c)}을(를) 참이 되게 하는 x의 값을 모두 구하세요.`, answer: { kind: 'set', values: [p, s] }, hints: ['절댓값이 3 이하인 정수는 -3부터 3까지 7개예요. 하나씩 넣어 봐요.', '음수의 제곱은 양수예요. 왼쪽과 오른쪽 값을 표로 써서 비교해 보세요.'], solution: `${[-3, -2, -1, 0, 1, 2, 3].map((k) => `x = ${k} → 왼쪽 ${k * k}, 오른쪽 ${b * k + c}`).join('\n')}\n같아지는 것은 x = ${p}, x = ${s}` };
  }),
];

const linearEq = (r, lo = -7, hi = 7) => { const x = nz(r, lo, hi); const a = nz(r, -7, 8); const c = nz(r, -6, 6, [a, a - 1]); const b = nz(r, -9, 9); return { x, a, b, c, d: (a - c) * x + b }; };
const t10 = (n) => String(n / 10); const dec = (a, b) => { const A = Math.abs(a); return `${a < 0 ? '-' : ''}${A === 10 ? '' : t10(A)}x${b ? (b < 0 ? '-' : '+') + t10(Math.abs(b)) : ''}`; };
const xf = (m, p, b) => `${m === 1 ? '' : m}x/${p}${b ? J(b) : ''}`;
const solve = [
  g('solve.move', 1, (r) => {
    const a = r.int(4, 9); const c = r.int(2, a - 1); const b = r.int(1, 9); let d; do d = r.int(1, 9); while (d === b); const s = r.next() < 0.5; const e = s ? `${a}x-${b} = ${c}x+${d}` : `${a}x+${b} = ${d}-${c}x`;
    const right = s ? `${a}x-${c}x = ${d}+${b}` : `${a}x+${c}x = ${d}-${b}`; const w = s ? [`${a}x+${c}x = ${d}+${b}`, `${a}x-${c}x = ${d}-${b}`, `${a}x+${c}x = ${d}-${b}`] : [`${a}x-${c}x = ${d}-${b}`, `${a}x+${c}x = ${d}+${b}`, `${a}x-${c}x = ${d}+${b}`];
    return { text: `방정식 ${e}에서 x항은 왼쪽으로, 상수항은 오른쪽으로 바르게 이항한 것은 어느 것일까요?`, answer: choice(r, right, w), hints: ['등호를 건너간 항만 부호가 바뀌어요.', '제자리에 있는 항의 부호는 그대로예요. 건너간 두 항을 먼저 찾아보세요.'], solution: `${s ? `${c}x가 왼쪽으로 가면 -${c}x, -${b}이(가) 오른쪽으로 가면 +${b}` : `-${c}x가 왼쪽으로 가면 +${c}x, +${b}이(가) 오른쪽으로 가면 -${b}`}\n${right}` };
  }),
  g('solve.basic', 1, (r) => {
    const a = nz(r, -8, 9, [1, -1]); const x = nz(r, -8, 9); const b = nz(r, -9, 9); const c = a * x + b;
    return { text: `방정식 ${L(a, b)} = ${c}을(를) 푸세요.`, answer: xis(x), hints: [`왼쪽에 ${L(a, 0)}만 남기려면 어떤 항을 옮겨야 할까요?`, `${P(b)}을(를) 이항하면 ${L(a, 0)} = ${c}${b > 0 ? `-${b}` : `+${-b}`}이에요.`], solution: `${L(a, 0)} = ${c}${b > 0 ? `-${b}` : `+${-b}`}\n${L(a, 0)} = ${a * x}\n양변을 ${P(a)}(으)로 나누면 x = ${x}\n확인: ${a}×${P(x)}${J(b)} = ${c}` };
  }),
  g('solve.both', 1, (r) => {
    const { x, a, b, c, d } = linearEq(r);
    return { text: `방정식 ${eq(a, b, c, d)}을(를) 푸세요.`, answer: xis(x), hints: ['x항은 왼쪽으로, 상수항은 오른쪽으로 모아요. 건너가면 부호가 바뀌어요.', `${L(c, 0)}을(를) 왼쪽으로 옮기면 왼쪽 x의 계수는 ${a}-${P(c)}이(가) 돼요.`], solution: `이항하면 x의 계수는 ${a}-${P(c)} = ${a - c}, 오른쪽은 ${d}-${P(b)} = ${d - b}\n${L(a - c, 0)} = ${d - b}\nx = ${x}\n확인: x = ${x}이면 양쪽 모두 ${a * x + b}` };
  }),
  g('solve.is', 2, (r) => {
    const a = r.int(2, 6); const b = r.int(1, 8); const c = r.int(1, 8); const right = r.pick([`x^2+${a}x = x^2-${b}`, `${a + 1}x-${b} = x+${c}`, `${a}(x-${b}) = x`, `x/${a} = ${b}`]);
    return { text: '다음 중 x에 대한 일차방정식은 어느 것일까요?', answer: choice(r, right, r.shuffle([`x^2+${b} = ${a}x`, `${a}(x+${b}) = ${a}x+${a * b}`, `${a}x-${b} = ${a}x+${c}`, `${a}x+${b}`, `${a}/x = ${b}`]).slice(0, 3)), hints: ['모든 항을 왼쪽으로 옮겨 정리해 보세요. (일차식) = 0 모양이 되어야 해요.', '정리했을 때 x^2이나 x가 사라지는지 잘 보세요.'], solution: `${right}은(는) 모두 왼쪽으로 옮겨 정리하면 (일차식) = 0이 돼요.\n나머지는 x^2이 남거나, x가 사라지거나, x가 분모에 있거나, 등식이 아니에요.` };
  }),
  g('solve.paren', 2, (r) => {
    const x = nz(r, -6, 7); const p = nz(r, -5, 5, [1]); const s = nz(r, -6, 6); const c = nz(r, -5, 5, [p]); const d = p * (x + s) - c * x; const left = `${p === -1 ? '-' : p}(x${J(s)})`;
    return { text: `방정식 ${left} = ${L(c, d)}을(를) 푸세요.`, answer: xis(x), hints: ['괄호부터 풀어요. 괄호 앞의 수는 두 항에 모두 곱해요.', `왼쪽은 ${L(p, p * s)}이(가) 돼요. 이제 이항해 보세요.`], solution: `괄호를 풀면 ${eq(p, p * s, c, d)}\n이항하여 정리하면 ${L(p - c, 0)} = ${d - p * s}\nx = ${x}\n확인: x = ${x}이면 양쪽 모두 ${p * (x + s)}` };
  }),
  g('solve.dec', 2, (r) => {
    const x = nz(r, -8, 9); const a = nz(r, -9, 12); const c = nz(r, -9, 9, [a, a - 1]); const b = nz(r, -15, 15, [10, -10]); const d = (a - c) * x + b;
    return { text: `방정식 ${dec(a, b)} = ${dec(c, d)}을(를) 푸세요.`, answer: xis(x), hints: ['소수를 정수로 바꿀 수 있어요. 양변에 몇을 곱하면 될까요?', `양변의 모든 항에 10을 곱하면 왼쪽은 ${L(a, b)}이(가) 돼요.`], solution: `양변의 모든 항에 10을 곱하면\n${eq(a, b, c, d)}\n${L(a - c, 0)} = ${d - b}\nx = ${x}` };
  }),
  g('solve.frac', 2, (r) => {
    const [p, s] = r.pick([[2, 3], [3, 2], [2, 4], [4, 2], [3, 6], [6, 3], [3, 4], [4, 3], [2, 5]]); const l = lcm(p, s); let m; do m = r.int(1, 3); while (gcd(m, p) > 1 || m / p === 1 / s); const x = l * (r.next() < 0.4 ? -1 : 1) * r.int(1, 12 / l > 1 ? 2 : 1); const b = nz(r, -5, 5); const c = (m * x) / p + b - x / s;
    return { text: `방정식 ${xf(m, p, b)} = ${xf(1, s, c)}을(를) 푸세요.`, answer: xis(x), hints: [`분모를 없애려면 양변에 ${p}과(와) ${s}의 최소공배수를 곱해요.`, `${l}을(를) 모든 항에 곱해요. 분수가 아닌 ${P(b)}에도 곱하는 것을 잊지 마세요.`], solution: `양변의 모든 항에 ${l}을(를) 곱하면\n${eq((m * l) / p, b * l, l / s, c * l)}\n${L((m * l) / p - l / s, 0)} = ${c * l - b * l}\nx = ${x}` };
  }),
  g('solve.scale', 2, (r) => {
    const n = r.int(2, 4); const m = r.int(1, n - 1); const x = r.int(2, 8); const b = r.int(1, 8); const d = (n - m) * x + b;
    return { text: '그림의 양팔저울은 수평입니다. 모양이 같은 주머니의 무게는 모두 같습니다. 주머니 한 개의 무게를 x g이라 하고 방정식을 세워 x의 값을 구하세요. (추에 쓴 수는 무게이고 단위는 g)', fig: T.balance({ left: [...Array(n).fill('x'), b], right: [...Array(m).fill('x'), d] }), alt: `수평인 양팔저울. 왼쪽 접시에는 주머니 ${n}개와 ${b} g 추, 오른쪽 접시에는 주머니 ${m}개와 ${d} g 추`, answer: xis(x), hints: ['왼쪽 접시의 무게와 오른쪽 접시의 무게를 각각 식으로 써 보세요.', '양쪽에서 똑같은 주머니를 덜어 내는 것이 바로 이항이에요.'], solution: `${eq(n, b, m, d)}\n이항하면 ${L(n - m, 0)} = ${d - b}\nx = ${x}` };
  }),
  g('solve.wrong', 2, (r) => {
    const x = r.int(2, 6); const k = r.int(3, 5); const s = r.int(1, 5); const c = r.int(1, k - 2); const d = k * (x - s) - c * x; let i = r.int(0, 3); if (i === 2 && (d + k * s) / (k - c) === d + k * s - (k - c)) i = 3;
    let [a1, b1] = [k, i === 0 ? -s : -k * s]; const l1 = eq(a1, b1, c, d); const rhs = i === 1 ? d + b1 : d - b1; const l2 = `${a1}x-${c === 1 ? '' : c}x = ${d}${i === 1 ? J(b1) : JP(-b1)}`; const co = a1 - c; const v = i === 2 ? rhs - co : q(rhs, co); const l3 = `${L(co, 0)} = ${rhs}, x = ${v}`;
    return { text: `방정식 ${k}(x-${s}) = ${L(c, d)}의 풀이입니다. **처음으로 틀린 곳**은 어디일까요?\n${l1} … ㄱ\n${l2} … ㄴ\n${l3} … ㄷ`, answer: spot(i), hints: ['한 줄씩 살펴봐요. 괄호를 풀 때, 이항할 때, 나눌 때 실수가 잦아요.', '건너간 항만 부호가 바뀌어야 해요. 마지막에는 x의 계수로 나누어요.'],
      solution: `바른 풀이\n${eq(k, -k * s, c, d)}\n${L(k - c, 0)} = ${d + k * s}\nx = ${x}\n${i === 3 ? '풀이에 틀린 곳이 없어요.' : `${SPOT[i]}에서 처음 틀렸어요. ${['괄호 앞의 수를 뒤의 항에 곱하지 않았어요.', '상수항을 이항하면서 부호를 바꾸지 않았어요.', '계수로 나누어야 하는데 빼 버렸어요.'][i]}`}` };
  }),
  g('solve.same', 3, (r) => {
    const { x, a, b, c, d } = linearEq(r, -5, 6); const m = nz(r, -4, 5, [1, -1]); const k = nz(r, -9, 9); const n = m * x + k;
    return { text: `두 방정식 ${eq(a, b, c, d)}과(와) ${m}x+a = ${n}의 해가 서로 같을 때, 수 a의 값을 구하세요.`, answer: num(k, { prefix: 'a =' }), hints: ['a가 없는 방정식부터 풀 수 있어요.', '첫 번째 방정식의 해를 두 번째 방정식의 x에 넣어요.'], solution: `${eq(a, b, c, d)}을(를) 풀면 x = ${x}\n두 번째에 넣으면 ${m}×${P(x)}+a = ${n}\n${m * x}+a = ${n}\na = ${k}` };
  }),
  g('solve.rule', 3, (r) => {
    const p = r.int(2, 5); const s = r.int(2, 5); const x = nz(r, -6, 7); const y = r.int(1, 6); const m = r.next() < 0.5; const n = m ? p * x - s * y : p * y - s * x;
    return { text: `두 수 a, b에 대하여 a◎b = ${p}a-${s}b라고 약속합니다. 예를 들어 1◎2 = ${p}×1-${s}×2입니다. ${m ? `x◎${y}` : `${y}◎x`} = ${n}일 때, x의 값을 구하세요.`, answer: xis(x), hints: ['◎ 앞의 것은 a 자리에, 뒤의 것은 b 자리에 넣어요.', m ? `x◎${y}은(는) ${p}x-${s}×${y}이에요.` : `${y}◎x는 ${p}×${y}-${s}x예요.`], solution: m ? `${p}x-${s * y} = ${n}\n${p}x = ${n + s * y}\nx = ${x}` : `${p * y}-${s}x = ${n}\n-${s}x = ${n - p * y}\nx = ${x}` };
  }),
  g('solve.ratio', 3, (r) => {
    let b; let e; let x; let t; let a; let c; let d; do { [b, e] = r.pick([[2, 3], [3, 2], [3, 4], [4, 3], [2, 5], [5, 3], [3, 5], [5, 2]]); t = r.int(1, 4); x = nz(r, -4, 9); a = b * t - x; c = r.int(1, 3); d = e * t - c * x; } while (!a || !d || e === b * c || Math.abs(d) > 15);
    return { text: `비례식 (x${J(a)}):${b} = (${L(c, d)}):${e}을(를) 만족시키는 x의 값을 구하세요.`, answer: xis(x), hints: ['비례식에서는 바깥쪽 두 항의 곱과 안쪽 두 항의 곱이 같아요.', `${e}(x${J(a)}) = ${b}(${L(c, d)})로 바꿔 보세요.`], solution: `${e}(x${J(a)}) = ${b}(${L(c, d)})\n${eq(e, e * a, b * c, b * d)}\n${L(e - b * c, 0)} = ${b * d - e * a}\nx = ${x}` };
  }),
  g('solve.natural', 3, (r) => {
    const n = r.pick([4, 6, 8, 9, 10, 12, 14, 15, 16, 18, 20]); const b = r.int(1, 9); const ds = Array.from({ length: n }, (_, i) => i + 1).filter((k) => n % k === 0);
    return { text: `x에 대한 방정식 ax-${b} = ${n - b}의 해가 자연수가 되도록 하는 자연수 a의 값을 모두 구하세요.`, answer: { kind: 'set', values: ds }, hints: [`먼저 -${b}을(를) 이항해 ax = (수) 모양으로 만들어요.`, '두 자연수 a와 x를 곱해서 그 수가 되는 경우를 모두 찾아요. 1단원의 약수가 떠오르나요?'], solution: `ax = ${n}\na와 x가 모두 자연수이고 곱이 ${n}이므로 a는 ${n}의 약수예요.\na = ${ds.join(', ')}` };
  }),
  g('solve.mixed', 3, (r) => {
    const [D1, dn, dt] = r.pick([[2, 1, '0.5'], [5, 1, '0.2'], [5, 2, '0.4'], [2, 3, '1.5'], [5, 3, '0.6']]); const p = r.pick([3, 4, 6].filter((k) => lcm(k, D1) <= 30)); const l = lcm(D1, p); const x = l * (r.next() < 0.3 ? -1 : 1); const k = r.int(1, 4); const m = r.pick([1, p - 1]); const c = (dn * x) / D1 - (m * x) / p - (m * k) / p; const cs = q(Math.round(((dn * x) / D1) * p - m * x - m * k), p); const cc = Math.round(c * p); const lead = `${m}/${p}(x+${k})`; const A = (dn * l) / D1; const B = (m * l) / p;
    return { text: `방정식 ${dt}x = ${lead}${cc ? (cc < 0 ? '' : '+') + cs : ''}을(를) 푸세요.`, answer: xis(x), hints: [`소수를 분수로 바꾸면 ${dt} = ${q(dn, D1)}이에요. 이제 분모만 보면 돼요.`, `양변의 모든 항에 ${D1}과(와) ${p}의 최소공배수 ${l}을(를) 곱해 보세요.`], solution: `${dt} = ${q(dn, D1)}\n양변에 ${l}을(를) 곱하면 ${A}x = ${B === 1 ? '' : B}(x+${k})${cc ? J((cc * l) / p) : ''}\n${eq(A, 0, B, B * k + (cc * l) / p)}\n${L(A - B, 0)} = ${B * k + (cc * l) / p}\nx = ${x}` };
  }),
];

const story = [
  g('story.mean', 1, (r) => {
    const n = r.int(10, 30); const [a, b, la, lb, u, y] = r.pick([['돼지', '닭', 4, 2, '마리', '다리의 수'], ['자동차', '오토바이', 4, 2, '대', '바퀴의 수'], ['500원짜리 동전', '100원짜리 동전', 500, 100, '개', '금액의 합'], ['3점 슛', '2점 슛', 3, 2, '개', '점수의 합']]);
    return { text: `${a}과(와) ${b}이(가) 모두 ${n}${u} 있습니다. ${a}을(를) x${u}라고 할 때, 식 ${lb}(${n}-x)이(가) 나타내는 것은 어느 것일까요?`, answer: choice(r, `${b} 전체의 ${y}`, [`${a} 전체의 ${y}`, `${b}의 ${u === '마리' ? '마릿수' : '개수'}`, `${a}과(와) ${b} 전체의 ${y}`]), hints: [`전체 ${n}에서 ${a} x를 빼면 무엇이 남을까요?`, `${n}-x는 남은 쪽의 개수예요. 여기에 ${lb}을(를) 곱했어요.`], solution: `${n}-x는 ${b}의 수예요.\n여기에 하나마다의 값 ${lb}을(를) 곱했으니 ${b} 전체의 ${y}예요.` };
  }),
  g('story.eq', 1, (r) => {
    const n = r.int(8, 15); const a = r.int(7, 12) * 100; const b = r.int(2, 6) * 100; const x = r.int(3, n - 3); const t = a * x + b * (n - x);
    return { text: `한 개에 ${a}원인 빵과 한 개에 ${b}원인 사탕을 합하여 ${n}개 사고 ${t}원을 냈습니다. 빵을 x개 샀다고 할 때, 방정식을 바르게 세운 것은 어느 것일까요?`, answer: choice(r, `${a}x+${b}(${n}-x) = ${t}`, [`${a}x+${b}x = ${t}`, `${a}(${n}-x)+${b}x = ${t}`, `${a}x+${b}(x-${n}) = ${t}`]), hints: ['빵이 x개이면 사탕은 몇 개일까요? 합이 정해져 있어요.', '(빵값)+(사탕값) = (낸 돈)이에요. 빵값과 사탕값을 각각 식으로 써요.'], solution: `빵 x개, 사탕 (${n}-x)개\n빵값 ${a}x원, 사탕값 ${b}(${n}-x)원\n${a}x+${b}(${n}-x) = ${t}` };
  }),
  g('story.number', 1, (r) => {
    const a = r.int(2, 5); const c = a + r.int(1, 3); const x = r.int(2, 12); const b = r.int(1, 15); const k = a * x + b - c * x; const cmp = k === 0 ? '와 같습니다' : k > 0 ? `보다 ${k}만큼 큽니다` : `보다 ${-k}만큼 작습니다`;
    return { text: `어떤 수의 ${a}배에 ${b}을(를) 더한 수는 어떤 수의 ${c}배${cmp}. 어떤 수를 구하세요.`, answer: num(x), hints: ['어떤 수를 x라고 하고, 문장을 앞에서부터 식으로 옮겨요.', `앞부분은 ${L(a, b)}예요. 뒷부분도 x를 사용해 쓰고 =로 이어요.`], solution: `어떤 수를 x라고 하면\n${eq(a, b, c, k)}\n${L(a - c, 0)} = ${k - b}\nx = ${x}\n확인: 앞은 ${a}×${x}+${b} = ${a * x + b}, 뒤도 ${a * x + b}` };
  }),
  g('story.buy', 1, (r) => {
    const n = r.int(3, 6); const x = r.int(5, 14) * 100; const m = r.pick([5000, 10000]); const e = m - n * x; const [th, u] = r.pick([['공책', '권'], ['빵', '개'], ['볼펜', '자루'], ['음료수', '병']]); const N = e > 0 ? n : 3; const E = m - N * x;
    return { text: `${th} ${N}${u}을(를) 사고 ${m}원을 냈더니 거스름돈으로 ${E}원을 받았습니다. ${th} 한 ${u}의 값을 구하세요.`, answer: num(x, { suffix: '원' }), hints: [`${th} 한 ${u}의 값을 x원이라고 하면, ${N}${u}의 값은 얼마일까요?`, '(낸 돈)-(물건값) = (거스름돈)을 식으로 써 보세요.'], solution: `한 ${u}의 값을 x원이라고 하면\n${m}-${N}x = ${E}\n-${N}x = ${E - m}\nx = ${x}\n확인: ${N}×${x}+${E} = ${m}` };
  }),
  g('story.consec', 2, (r) => {
    const t = r.pick(['자연수', '짝수', '홀수']); const s = t === '자연수' ? 1 : 2; let m = r.int(8, 40); if (t === '짝수') m = 2 * Math.ceil(m / 2); if (t === '홀수') m = 2 * Math.floor(m / 2) + 1; const big = r.next() < 0.5; const v = big ? m + s : m - s;
    return { text: `연속하는 세 ${t}의 합이 ${3 * m}입니다. 세 수 중에서 가장 ${big ? '큰' : '작은'} 수를 구하세요.`, answer: num(v), hints: [`연속하는 ${t}은(는) ${s}씩 커져요. 가운데 수를 x라고 해 보세요.`, `가운데 수가 x이면 세 수는 x-${s}, x, x+${s}이에요. 다 구한 뒤 무엇을 묻는지 다시 읽어요.`], solution: `가운데 수를 x라고 하면\n(x-${s})+x+(x+${s}) = ${3 * m}\n3x = ${3 * m}\nx = ${m}\n가장 ${big ? '큰' : '작은'} 수는 ${m}${big ? '+' : '-'}${s} = ${v}\n확인: ${m - s}+${m}+${m + s} = ${3 * m}` };
  }),
  g('story.age', 2, (r) => {
    let d; let k; let x; let M; do { d = r.int(8, 15); k = r.pick([2, 3]); x = r.int(2, 15); M = k * (d + x) - x; } while (M - d < 23 || M > 52); const who = r.pick([['어머니', '딸'], ['아버지', '아들'], ['이모', '조카'], ['선생님', '학생']]);
    return { text: `올해 ${who[0]}의 나이는 ${M}살, ${who[1]}의 나이는 ${d}살입니다. ${who[0]}의 나이가 ${who[1]}의 나이의 ${k}배가 되는 것은 몇 년 후인지 구하세요.`, answer: num(x, { suffix: '년' }), hints: ['x년이 지나면 두 사람이 **모두** x살씩 많아져요.', `x년 후 ${who[1]}의 나이는 (${d}+x)살이에요. ${who[0]}의 나이도 써서 =로 이어 보세요.`], solution: `x년 후라고 하면 ${who[0]} (${M}+x)살, ${who[1]} (${d}+x)살\n${M}+x = ${k}(${d}+x)\n${M}+x = ${k * d}+${k}x\n${L(1 - k, 0)} = ${k * d - M}\nx = ${x}\n확인: ${M + x}살은 ${d + x}살의 ${k}배` };
  }),
  g('story.mix', 2, (r) => {
    const n = r.int(9, 20); const x = r.int(3, n - 3); const [a, b, la, lb, u, y] = r.pick([['돼지', '닭', 4, 2, '마리', '다리'], ['자동차', '오토바이', 4, 2, '대', '바퀴'], ['네발자전거', '세발자전거', 4, 3, '대', '바퀴']]); const t = la * x + lb * (n - x); const f = r.next() < 0.5;
    return { text: `${a}과(와) ${b}이(가) 모두 ${n}${u} 있고, ${y}는 모두 ${t}개입니다. ${f ? a : b}은(는) 몇 ${u}인지 구하세요.`, answer: num(f ? x : n - x, { suffix: u }), hints: [`한쪽을 x${u}라고 하면 다른 쪽은 (${n}-x)${u}예요.`, `${a}이(가) x${u}이면 ${a}의 ${y}는 ${la}x개예요. ${b}의 ${y}도 식으로 써서 더해요.`], solution: `${a}을(를) x${u}라고 하면 ${b}은(는) (${n}-x)${u}\n${la}x+${lb}(${n}-x) = ${t}\n${L(la - lb, lb * n)} = ${t}\nx = ${x}\n${a} ${x}${u}, ${b} ${n - x}${u}\n확인: ${la}×${x}+${lb}×${n - x} = ${t}` };
  }),
  g('story.rect', 2, (r) => {
    const x = r.int(3, 12); const t = r.next() < 0.5; const k = r.int(2, 7); const w = t ? x + k : 2 * x + k; const p = 2 * (x + w); const area = r.next() < 0.4;
    return { text: `가로의 길이가 세로의 길이${t ? '보다' : '의 2배보다'} ${k} cm 더 긴 직사각형이 있습니다. 둘레의 길이가 ${p} cm일 때, 이 직사각형의 ${area ? '넓이' : '가로의 길이'}를 구하세요.`, fig: T.rect(180, 80, '가로', '세로'), alt: '가로가 세로보다 긴 직사각형', answer: num(area ? w * x : w, { suffix: area ? 'cm^2' : 'cm' }), hints: ['짧은 쪽인 세로를 x cm라고 하고, 그림에 가로를 x를 사용해 써 보세요.', `가로는 (${t ? L(1, k) : L(2, k)}) cm예요. 둘레는 가로와 세로를 더한 것의 2배예요.`], solution: `세로를 x cm라고 하면 가로는 (${t ? L(1, k) : L(2, k)}) cm\n2(${t ? L(2, k) : L(3, k)}) = ${p}\n${t ? L(2, k) : L(3, k)} = ${p / 2}\nx = ${x}\n세로 ${x} cm, 가로 ${w} cm${area ? `\n넓이는 ${w}×${x} = ${w * x} (cm^2)` : ''}` };
  }),
  g('story.calendar', 2, (r) => {
    const t = r.next() < 0.5; let x; do x = r.int(1, t ? 16 : 23); while (!t && x % 7 === 0); const off = t ? [0, 7, 14] : [0, 1, 7, 8]; const S = off.length * x + off.reduce((a, b) => a + b, 0); const big = r.next() < 0.5; const v = big ? x + off.at(-1) : x; const demo = off.map((o) => 3 + o);
    const rows = [['일', '월', '화', '수', '목', '금', '토'], ...Array.from({ length: 5 }, (_, i) => Array.from({ length: 7 }, (_, j) => { const n = i * 7 + j + 1; return n <= 31 ? n : ''; }))];
    return { text: `어느 달의 달력에서 색칠한 부분은 ${t ? '세로로 이어진 세 날짜' : '정사각형 모양으로 이어진 네 날짜'}의 예입니다. 같은 모양으로 고른 ${t ? '세' : '네'} 날짜의 합이 ${S}일 때, 가장 ${big ? '큰' : '작은'} 수를 구하세요.`, fig: T.cells(rows, { w: 40, h: 28, cls: (i, j, n) => (!i ? 'soft' : demo.includes(n) ? 'c f' : 'soft') }), alt: `1일이 일요일인 31일까지의 달력(가로 한 줄은 7일). 색칠한 예: ${demo.join(', ')}`, answer: num(v), hints: ['바로 아래 칸은 7일 뒤라서 7이 커요. 바로 오른쪽 칸은 1이 커요.', `가장 작은 수를 x라고 하고 나머지를 x+7처럼 써 보세요.`], solution: `가장 작은 수를 x라고 하면 나머지는 ${off.slice(1).map((o) => `x+${o}`).join(', ')}\n합은 ${L(off.length, off.reduce((a, b) => a + b, 0))} = ${S}\nx = ${x}\n고른 날짜는 ${off.map((o) => x + o).join(', ')}이고 가장 ${big ? '큰' : '작은'} 수는 ${v}` };
  }),
  g('story.share', 3, (r) => {
    const a = r.int(3, 6); const s = r.int(1, 2); const n = r.int(6, 20); const b = r.int(2, s * n - 1 > 12 ? 12 : s * n - 1); const c = s * n - b; const N = a * n + b; const ask = r.next() < 0.5; const th = r.pick(['사탕', '귤', '색종이', '구슬']); const u = th === '색종이' ? '장' : '개';
    return { text: `학생들에게 ${th}${th === '사탕' || th === '귤' || th === '구슬' ? '을' : '를'} 나누어 주려고 합니다. 한 명에게 ${a}${u}씩 주면 ${b}${u}가 남고, ${a + s}${u}씩 주면 ${c}${u}가 모자랍니다. ${ask ? `${th}은(는) 모두 몇 ${u}` : '학생은 모두 몇 명'}인지 구하세요.`, answer: num(ask ? N : n, { suffix: ask ? u : '명' }), hints: ['학생 수를 x명이라고 하고, 나누어 줄 것의 전체 개수를 두 가지 방법으로 나타내 보세요.', `남으면 더하고, 모자라면 빼요. 처음 방법으로는 전체가 (${L(a, b)})${u}예요.`], solution: `학생 수를 x명이라고 하면\n${th}의 수는 ${L(a, b)}이기도 하고 ${L(a + s, -c)}이기도 해요.\n${eq(a, b, a + s, -c)}\n${L(-s, 0)} = ${-c - b}\nx = ${n}\n${th}은(는) ${a}×${n}+${b} = ${N}${u}` };
  }),
  g('story.round', 3, (r) => {
    const [v, w, m] = r.pick([[3, 6, 6], [2, 3, 6], [2, 6, 6], [4, 12, 12], [3, 4, 12], [4, 6, 12], [3, 5, 15], [2, 4, 4]]); const k = r.int(1, 2); const x = m * k; const T0 = x / v + x / w; const [A, B] = r.pick([['집', '공원'], ['학교', '도서관'], ['마을', '산 정상']]);
    return { text: `${A}과(와) ${B} 사이를 왕복하는데, 갈 때는 시속 ${v} km로, 올 때는 같은 길을 시속 ${w} km로 이동하여 모두 ${T0}시간이 걸렸습니다. ${A}에서 ${B}까지의 거리를 구하세요.`, fig: T.road([A, B], { top: { text: `갈 때 시속 ${v} km`, dir: 1 }, bottom: { text: `올 때 시속 ${w} km`, dir: -1 } }), alt: `${A}에서 ${B}까지 갈 때는 시속 ${v} km, 올 때는 시속 ${w} km, 거리는 같음`, answer: num(x, { suffix: 'km' }), hints: ['가는 길과 오는 길의 거리가 같아요. 그 거리를 x km라고 해요. (시간) = (거리)÷(속력)', `갈 때 걸린 시간은 x/${v}시간이에요. 올 때의 시간도 써서 더해 보세요.`], solution: `거리를 x km라고 하면\nx/${v}+x/${w} = ${T0}\n양변에 ${lcm(v, w)}을(를) 곱하면 ${L(lcm(v, w) / v, 0)}+${L(lcm(v, w) / w, 0)} = ${T0 * lcm(v, w)}\n${L(lcm(v, w) / v + lcm(v, w) / w, 0)} = ${T0 * lcm(v, w)}\nx = ${x}\n확인: ${x / v}시간과 ${x / w}시간을 더하면 ${T0}시간` };
  }),
  g('story.meet', 3, (r) => {
    const a = r.int(5, 8) * 10; let b; do b = r.int(4, 9) * 10; while (b === a); const t = r.int(5, 15); const d = (a + b) * t; const line = r.next() < 0.5;
    return line ? { text: `${d} m 떨어진 두 곳에서 두 사람이 마주 보고 동시에 걷기 시작했습니다. 한 사람은 분속 ${a} m, 다른 사람은 분속 ${b} m로 걸을 때, 두 사람은 몇 분 후에 만나는지 구하세요.`, fig: T.road(['가', '나'], { top: { text: `분속 ${a} m`, dir: 1, len: 0.45 }, bottom: { text: `분속 ${b} m`, dir: -1, len: 0.45 }, mid: `${d} m` }), alt: `가에서 나까지 ${d} m. 가에서 분속 ${a} m, 나에서 분속 ${b} m로 서로를 향해 걷는다.`, answer: num(t, { suffix: '분' }), hints: ['만날 때까지 두 사람이 걸은 거리를 더하면 무엇이 될까요?', `x분 동안 한 사람은 ${a}x m를 걸어요. 다른 사람이 걸은 거리도 써서 더해요.`], solution: `x분 후에 만난다고 하면\n${a}x+${b}x = ${d}\n${a + b}x = ${d}\nx = ${t}\n확인: ${a}×${t}+${b}×${t} = ${d}` }
      : { text: `둘레가 ${d} m인 호수의 둘레를 두 사람이 같은 곳에서 동시에 출발하여 서로 반대 방향으로 걷습니다. 한 사람은 분속 ${a} m, 다른 사람은 분속 ${b} m로 걸을 때, 두 사람은 몇 분 후에 처음으로 만나는지 구하세요.`, answer: num(t, { suffix: '분' }), hints: ['처음 만날 때까지 두 사람이 걸은 거리를 합하면 호수 한 바퀴가 돼요.', `x분 동안 한 사람은 ${a}x m를 걸어요. 다른 사람이 걸은 거리도 써서 더해요.`], solution: `x분 후에 만난다고 하면\n${a}x+${b}x = ${d}\n${a + b}x = ${d}\nx = ${t}\n확인: ${a}×${t}+${b}×${t} = ${d}` };
  }),
  g('story.chase', 3, (r) => {
    const [v, w] = r.pick([[60, 80], [50, 75], [60, 90], [50, 100], [60, 180], [40, 60], [60, 100], [70, 210]]); let k; do k = r.int(4, 15); while ((v * k) % (w - v)); const t = (v * k) / (w - v); const ask = r.next() < 0.5;
    return { text: `동생이 집에서 출발하여 분속 ${v} m로 걸어갔습니다. ${k}분 후에 형이 같은 길을 분속 ${w} m로 따라갔습니다. ${ask ? '형은 출발한 지 몇 분 후에 동생을 만나는지' : '두 사람은 집에서 몇 m 떨어진 곳에서 만나는지'} 구하세요.`, answer: ask ? num(t, { suffix: '분' }) : num(w * t, { suffix: 'm' }), hints: ['만나는 순간, 두 사람이 집에서 걸어온 거리는 똑같아요.', `형이 x분 걸었다면 동생은 (x+${k})분 걸었어요. 두 거리를 각각 식으로 써요.`], solution: `형이 출발한 지 x분 후에 만난다고 하면\n동생: ${v}(x+${k}) m, 형: ${w}x m\n${w}x = ${v}(x+${k})\n${w - v}x = ${v * k}\nx = ${t}\n집에서 ${w}×${t} = ${w * t} (m) 떨어진 곳이에요.` };
  }),
  g('story.digit', 3, (r) => {
    let a; let b; do { a = r.int(1, 9); b = r.int(1, 9); } while (a === b); const n = 10 * a + b; const m = 10 * b + a; const d = Math.abs(m - n);
    return { text: `각 자리의 숫자의 합이 ${a + b}인 두 자리 자연수가 있습니다. 십의 자리 숫자와 일의 자리 숫자를 바꾼 수는 처음 수보다 ${d}만큼 ${m > n ? '큽' : '작습'}니다. 처음 수를 구하세요.`, answer: num(n), hints: ['두 자리 수를 x라고 하지 말고, 십의 자리 숫자를 x라고 해 보세요.', `일의 자리 숫자는 ${a + b}-x예요. 처음 수는 10x+(${a + b}-x)이고, 바꾼 수도 같은 방법으로 써요.`], solution: `십의 자리 숫자를 x라고 하면 일의 자리 숫자는 ${a + b}-x\n처음 수: 10x+(${a + b}-x) = ${L(9, a + b)}\n바꾼 수: 10(${a + b}-x)+x = ${poly([[10 * (a + b), ''], [-9, 'x']])}\n${10 * (a + b)}-9x = ${L(9, a + b)}${m > n ? '+' : '-'}${d}\n-18x = ${a + b + m - n - 10 * (a + b)}\nx = ${a}\n처음 수는 ${n}, 바꾼 수는 ${m}` };
  }),
  g('story.sale', 3, (r) => {
    const p = r.pick([20, 25, 30, 40, 50]); let x; do x = r.int(2, 20) * 1000; while ((x * p) % 10000); const up = (x * p) / 100; let d; do d = r.int(1, 9) * 100; while (d >= up); const e = up - d;
    return { text: `어떤 물건의 원가에 ${p}%의 이익을 붙여 정가를 정했습니다. 그런데 잘 팔리지 않아 정가에서 ${d}원을 할인하여 팔았더니, 한 개를 팔 때마다 ${e}원의 이익이 남았습니다. 이 물건의 원가를 구하세요. (원가: 물건을 사 온 값)`, answer: num(x, { suffix: '원' }), hints: ['원가를 x원이라고 하고 정가를 식으로 써 보세요. 이익은 (판 값)-(원가)예요.', `정가는 x에 ${p}%, 곧 ${q(p, 100)}x를 더한 값이에요. 원가를 빼면 이익에는 ${q(p, 100)}x-${d}만 남아요.`], solution: `원가를 x원이라고 하면 정가는 (x+${q(p, 100)}x)원\n판 값에서 원가를 빼면 이익은 ${q(p, 100)}x-${d}\n${q(p, 100)}x-${d} = ${e}\n${q(p, 100)}x = ${up}\nx = ${x}\n확인: ${p}% 이익은 ${up}원, ${d}원을 할인하면 ${e}원` };
  }),
  g('story.salt', 3, (r) => {
    let s; let W; let t; let y; do { s = r.int(6, 20); t = r.int(3, s - 1); W = r.int(1, 5) * 100; y = (W * s) / t - W; } while (!Number.isInteger(y) || y > 400);
    return { text: `농도가 ${s}%인 소금물 ${W} g에 물을 더 넣어 농도가 ${t}%인 소금물을 만들려고 합니다. 물을 몇 g 넣어야 하는지 구하세요. 소금의 양은 (소금물의 양)×(농도)÷100으로 구합니다.`, answer: num(y, { suffix: 'g' }), hints: ['물만 넣었으니 변하지 않는 것이 있어요. 무엇일까요?', `소금의 양은 ${W}×${s}÷100 (g)이에요. 물 x g을 넣으면 소금물은 (${W}+x) g이 돼요.`], solution: `소금의 양은 ${W}×${s}÷100 = ${(W * s) / 100} (g)이고 변하지 않아요.\n물을 x g 넣으면 ${t}/100(${W}+x) = ${(W * s) / 100}\n양변에 100을 곱하면 ${t}(${W}+x) = ${W * s}\n${t}x = ${W * s - W * t}\nx = ${y}` };
  }),
];

const h = (name, topic, make) => ({ id: `u3final.${name}`, topic, level: 3, make: tidy(make) });
const finals = [
  h('sticks', 'letter', (r) => { const side = r.pick([3, 4]); const m = side - 1; const n = r.int(12, 40); const name = side === 3 ? '정삼각형' : '정사각형'; const N = m * n + 1;
    return { text: `그림과 같이 성냥개비로 ${name}을 옆으로 이어 붙입니다. 성냥개비 ${N}개를 남김없이 사용하면 ${name}을 몇 개 만들 수 있는지 구하세요.`, fig: T.sticks(side, 4), alt: `성냥개비로 만든 ${name} 4개가 옆으로 한 변씩 맞붙어 이어진 그림. 맞붙은 변의 성냥개비는 1개를 함께 쓴다.`, answer: num(n, { suffix: '개' }), hints: ['n개를 만들 때 필요한 성냥개비의 수를 n을 사용한 식으로 먼저 나타내세요.', `하나 더 이을 때마다 ${m}개씩 늘어나요. 맨 앞의 1개도 잊지 마세요.`], solution: `n개를 만들 때 필요한 성냥개비는 (${L(m, 1, 'n')})개\n${L(m, 1, 'n')} = ${N}\n${m}n = ${N - 1}\nn = ${n}` }; }),
  h('trip', 'letter', (r) => { const [v, w] = r.pick([[4, 12], [6, 12], [10, 15], [12, 4], [4, 6], [3, 6], [12, 6], [3, 4], [15, 10]]); const m = r.pick([10, 15, 20, 30, 40, 45]); const l = lcm(v, w); const k = l / v + l / w; const val = L(q(k, l), q(m, 60));
    return { text: `x km 떨어진 호수까지 갈 때는 시속 ${v} km로, 같은 길로 돌아올 때는 시속 ${w} km로 움직였습니다. 호수에서 ${m}분 동안 쉬었다면, 출발해서 돌아올 때까지 모두 몇 시간이 걸렸는지 x를 사용한 식으로 나타내세요. (분수를 사용하고 간단히 정리하세요.)`, answer: expr(val, ['x'], { suffix: '시간' }), hints: ['(시간) = (거리)÷(속력)이에요. 쉰 시간의 단위도 시간으로 맞춰야 해요.', `갈 때는 x/${v}시간이에요. ${m}분은 ${m}/60시간이고요. 세 시간을 더해 정리해요.`], solution: `갈 때 x/${v}시간, 올 때 x/${w}시간\n쉰 시간 ${m}분은 ${q(m, 60)}시간\nx의 계수: ${q(1, v)}+${q(1, w)} = ${q(k, l)}\n모두 (${val})시간` }; }),
  h('ratio', 'subst', (r) => { let p; let a; let b; let c; let d; do { p = r.int(2, 4); a = r.int(2, 4); b = r.int(1, 4); c = r.int(1, 3); d = r.int(1, 4); } while (c * p === d || (a * p + b) % (c * p - d) || c * p - d < 1);
    return { text: `x = ${p}y이고 y가 0이 아닐 때, (${poly([[a, 'x'], [b, 'y']])})÷(${poly([[c, 'x'], [-d, 'y']])})의 값을 구하세요.`, answer: num((a * p + b) / (c * p - d)), hints: ['y의 값을 몰라도 괜찮아요. x 자리에 수 대신 식을 넣어 보세요.', `x 자리에 ${p}y를 넣으면 앞 괄호는 ${a * p}y+${b === 1 ? '' : b}y가 돼요.`], solution: `앞 괄호: ${a}×${p}y+${b === 1 ? '' : b}y = ${a * p + b}y\n뒤 괄호: ${c}×${p}y-${d === 1 ? '' : d}y = ${c * p - d === 1 ? '' : c * p - d}y\n${a * p + b}y÷${c * p - d === 1 ? '' : c * p - d}y = ${(a * p + b) / (c * p - d)}` }; }),
  h('machine', 'subst', (r) => { let a; let b; let x; let k; do { a = r.int(2, 5); b = nz(r, -9, 9); x = nz(r, -6, 8); k = r.int(2, 6); } while (k === a || !(k * x - a * (x + b)) || Math.abs(k * x - a * (x + b)) > 20); const c = k * x - a * (x + b);
    return { text: `그림의 수 기계에 어떤 수 x를 넣었더니, 나온 수가 넣은 수의 ${k}배가 되었습니다. 넣은 수 x를 구하세요.`, fig: T.machine('x', [J(b), `×${a}`, J(c)], '?'), alt: `수 기계. 넣은 수 x, 첫 번째 칸 ${J(b)}, 두 번째 칸 ×${a}, 세 번째 칸 ${J(c)}, 나온 수 물음표`, answer: xis(x), hints: ['기계를 지날 때마다 식이 어떻게 바뀌는지 차례로 써 보세요.', `두 번째 칸까지 지나면 ${a}(x${J(b)})예요. 마지막 칸까지 지난 식이 ${L(k, 0)}과(와) 같아요.`], solution: `${a}(x${J(b)})${J(c)} = ${L(k, 0)}\n${L(a, a * b + c)} = ${L(k, 0)}\n${L(a - k, 0)} = ${-(a * b + c)}\nx = ${x}` }; }),
  h('ab', 'linear', (r) => { let A; let B; let m; let n; let k; do { A = [nz(r, -4, 5), nz(r, -6, 6)]; B = [nz(r, -4, 5), nz(r, -6, 6)]; m = r.int(3, 6); k = r.int(2, 4); n = r.int(1, 4); } while (m === k || (m - k) * A[0] + (k * n) * B[0] === 0); const v = L((m - k) * A[0] + k * n * B[0], (m - k) * A[1] + k * n * B[1]); const nb = n === 1 ? 'B' : `${n}B`;
    return { text: `A = ${L(...A)}, B = ${L(...B)}일 때, ${m}A−${k}(A−${nb})을(를) x를 사용한 식으로 간단히 나타내세요.`, answer: expr(v), hints: ['바로 넣지 말고, A와 B를 문자처럼 생각해 먼저 간단히 해 보세요.', `${k}을(를) 괄호 안 두 항에 곱해 풀면 A끼리 모을 수 있어요. 뒤의 부호가 바뀌는 것을 조심해요.`], solution: `${m}A-${k}A+${k * n}B = ${m - k === 1 ? '' : m - k}A+${k * n}B\n= ${m - k === 1 ? '' : m - k}(${L(...A)})+${k * n}(${L(...B)})\n= ${v}` }; }),
  h('magic', 'linear', (r) => { let c; let a; let b; let e; do { c = [nz(r, 1, 3), nz(r, -3, 5)]; a = [r.int(-1, 1), nz(r, -4, 4)]; b = [r.int(1, 2), nz(r, -4, 4)]; const f = (i, j) => [c[0] + i * a[0] + j * b[0], c[1] + i * a[1] + j * b[1]]; e = [[f(0, -1), f(1, 1), f(-1, 0)], [f(-1, 1), f(0, 0), f(1, -1)], [f(1, 0), f(-1, -1), f(0, 1)]]; } while (e.flat().some((p) => !p[0]) || new Set(e.flat().map(String)).size < 9);
    const s = (p) => L(...p); const S = L(3 * c[0], 3 * c[1]); const rows = [[s(e[0][0]), s(e[0][1]), s(e[0][2])], ['', s(e[1][1]), ''], ['', '', '?']];
    return { text: '가로, 세로, 대각선에 있는 세 식의 합이 모두 같도록 표를 채우려고 합니다. 물음표에 알맞은 식을 구하세요.', fig: T.cells(rows, { w: 84, h: 44, cls: (i, j, t) => (t === '?' ? 'c f' : '') }), alt: `가로세로 3칸씩인 표. 첫째 줄: ${rows[0].join(' | ')}. 둘째 줄: 빈칸 | ${rows[1][1]} | 빈칸. 셋째 줄: 빈칸 | 빈칸 | 물음표`, answer: expr(s(e[2][2])), hints: ['완전히 채워진 줄이 하나 있어요. 그 줄로 세 식의 합을 구해요.', '물음표를 지나는 대각선에는 이미 두 식이 있어요. 합에서 두 식을 빼요.'], solution: `첫째 줄의 합: ${S}\n대각선의 두 식의 합: ${L(e[0][0][0] + c[0], e[0][0][1] + c[1])}\n(${S})-(${L(e[0][0][0] + c[0], e[0][0][1] + c[1])}) = ${s(e[2][2])}` }; }),
  h('shade', 'linear', (r) => { const a = r.int(2, 4); const b = r.int(2, 8); const c = r.int(5, 10); const k = r.int(2, c - 2); const m = r.int(1, a); const v = L(a * c - m * k, b * c); const [W, H] = [220, 120];
    return { text: '그림과 같이 큰 직사각형에서 작은 직사각형을 잘라 냈습니다. 색칠한 부분의 넓이를 간단한 식으로 나타내세요.', fig: D.svg(W + 100, H + 48, [D.path(`M16 12H${16 + W}V${12 + H}H16ZM70 40V92H170V40Z`, { cls: 'a f' }), D.text(16 + W / 2, H + 36, `(${L(a, b)}) cm`), D.text(24 + W, 16 + H / 2, `${c} cm`, { anchor: 'start' }), D.text(120, 58, `가로 ${L(m, 0)} cm`, { size: 14 }), D.text(120, 82, `세로 ${k} cm`, { size: 14 })]), alt: `가로 (${L(a, b)}) cm, 세로 ${c} cm인 큰 직사각형에서 가로 ${L(m, 0)} cm, 세로 ${k} cm인 작은 직사각형을 잘라 낸 도형`, answer: expr(v, ['x'], { suffix: 'cm^2' }), hints: ['(큰 직사각형의 넓이)-(작은 직사각형의 넓이)예요.', `큰 직사각형의 넓이는 ${c}(${L(a, b)})예요. 괄호를 풀고 작은 직사각형의 넓이를 빼요.`], solution: `큰 직사각형: ${c}(${L(a, b)}) = ${L(a * c, b * c)}\n작은 직사각형: ${L(m, 0)}×${k} = ${L(m * k, 0)}\n색칠한 부분: ${v} (cm^2)` }; }),
  h('ident', 'equality', (r) => { const a = nz(r, -4, 6, [1, -1]); const b = nz(r, -4, 5); const c = nz(r, -6, 6); const m = nz(r, 2, 5); const x = nz(r, -4, 5); const n = a * m * x + b * x; // ax+3 = ... 두 조건
    return { text: `등식 ax${J(c)} = ${L(a, 0)}+b${J(-b)}이(가) x에 어떤 수를 넣어도 항상 참일 때, 방정식 ax+b = ${a * x + c + b}의 해를 구하세요.`, answer: xis(x), hints: ['첫 번째 등식은 항등식이에요. x의 계수끼리, 상수항끼리 같아야 해요.', `상수항을 비교하면 ${c} = b${J(-b)}이에요. a와 b를 구한 다음 두 번째 방정식에 넣어요.`], solution: `x의 계수가 같으니 a = ${a}\n상수항이 같으니 ${c} = b${J(-b)}, b = ${c + b}\n${L(a, c + b)} = ${a * x + c + b}\n${L(a, 0)} = ${a * x}\nx = ${x}` }; }),
  h('misread', 'equality', (r) => { const { x, a, b, c, d } = linearEq(r, -5, 6); let w; let z; do { z = nz(r, -6, 6, [x]); w = (c - a) * z + d; } while (!w || w === b || Math.abs(w) > 20);
    return { text: `콩이가 방정식 ${eq(a, b, c, d)}을(를) 푸는데, 왼쪽의 상수항 ${b}을(를) 다른 수로 잘못 보고 풀어서 x = ${z}이(가) 나왔습니다. 콩이가 잘못 본 수를 구하세요. (다른 계산은 모두 맞았습니다.)`, answer: num(w), hints: ['잘못 본 수를 a라고 하고 방정식을 다시 써 보세요.', `그 방정식의 해가 ${z}이(라)는 뜻이에요. x 자리에 ${P(z)}을(를) 넣어 보세요.`], solution: `잘못 본 수를 a라고 하면 x = ${z}이(가) 해예요.\n${a}×${P(z)}+a = ${c}×${P(z)}${J(d)}\n${a * z}+a = ${c * z + d}\na = ${w}` }; }),
  h('opposite', 'solve', (r) => { const { x, a, b, c, d } = linearEq(r, -5, 6); const m = r.int(2, 5); const n = nz(r, -8, 8); const k = -m * x + n; // m y + n = k + ... y = -x
    return { text: `방정식 ${eq(a, b, c, d)}의 해와 방정식 ${L(m, n)} = a의 해는 절댓값이 같고 부호가 서로 반대입니다. 수 a의 값을 구하세요.`, answer: num(k, { prefix: 'a =' }), hints: ['a가 없는 방정식부터 풀어요.', '첫 번째 해의 부호를 바꾼 수가 두 번째 방정식의 해예요. 그 수를 넣어 보세요.'], solution: `${eq(a, b, c, d)}을(를) 풀면 x = ${x}\n두 번째 방정식의 해는 x = ${-x}\na = ${m}×${P(-x)}${J(n)} = ${k}` }; }),
  h('natural', 'solve', (r) => { const m = r.pick([2, 3, 4]); const c = r.int(8, 25); const p = r.int(1, 4); const as = []; for (let a = 1; a < c; a++) if ((c - a) % m === 0) as.push(a);
    return { text: `x에 대한 방정식 ${m + p}x+a = ${L(p, c)}의 해가 자연수가 되도록 하는 자연수 a는 모두 몇 개인지 구하세요.`, answer: num(as.length, { suffix: '개' }), hints: ['a를 보통의 수처럼 생각하고 이항해 보세요.', `${m}x = ${c}-a가 돼요. ${c}-a가 어떤 수여야 x가 자연수가 될까요?`], solution: `이항하면 ${m}x = ${c}-a\nx가 자연수이려면 ${c}-a가 ${m}의 배수인 자연수여야 해요.\n가능한 a는 ${as.join(', ')}(으)로 ${as.length}개` }; }),
  h('train', 'story', (r) => { let x; let v; let B; let t; do { x = r.int(4, 12) * 20; v = r.int(4, 10) * 5; B = r.int(4, 20) * 100; t = (B + x) / v; } while (!Number.isInteger(t) || t > 90);
    return { text: `일정한 속력으로 달리는 기차가 길이 ${B} m인 다리를 완전히 지나는 데 ${t}초가 걸렸습니다. 기차의 속력이 초속 ${v} m일 때, 기차의 길이를 구하세요.`, fig: D.svg(350, 112, [D.seg([14, 74], [336, 74], { cls: 'soft' }), D.poly([[104, 74], [262, 74], [262, 84], [104, 84]], { cls: 'b f' }), D.text(183, 104, `다리 ${B} m`, { size: 14 }), D.poly([[26, 50], [102, 50], [102, 72], [26, 72]], { cls: 'a f' }), D.text(64, 66, '기차', { size: 14 }), D.poly([[264, 50], [334, 50], [334, 72], [264, 72]], { cls: 'a dash' }), D.arrow([68, 32], [298, 32], { cls: 'd' }), D.text(183, 22, '들어가서 완전히 빠져나올 때까지', { size: 13 })]), alt: `기차의 앞부분이 다리에 들어가는 순간부터 뒷부분이 다리를 빠져나오는 순간까지. 다리 길이 ${B} m`, answer: num(x, { suffix: 'm' }), hints: ['완전히 지나려면 기차의 맨 뒤까지 다리를 빠져나와야 해요. 기차의 앞부분이 움직인 거리는 얼마일까요?', `기차의 길이를 x m라고 하면 움직인 거리는 (${B}+x) m예요. 속력과 시간으로도 거리를 나타내요.`], solution: `기차의 길이를 x m라고 하면 움직인 거리는 (${B}+x) m\n${t}초 동안 움직인 거리는 ${v}×${t} = ${v * t} (m)\n${B}+x = ${v * t}\nx = ${x}` }; }),
  h('bench', 'story', (r) => { let a; let c; let n; let b; do { a = r.int(3, 5); n = r.int(6, 15); c = r.int(1, a); b = a * 0 + (a + 1) * (n - 2) + c - a * n; } while (b < 1); const N = a * n + b;
    return { text: `학생들이 강당의 긴 의자에 앉으려고 합니다. 한 의자에 ${a}명씩 앉으면 ${b}명이 앉지 못하고, ${a + 1}명씩 앉으면 의자가 하나 남고 마지막 의자에는 ${c}명이 앉습니다. 학생은 모두 몇 명인지 구하세요.`, answer: num(N, { suffix: '명' }), hints: ['의자의 수를 x개라고 하고, 학생 수를 두 가지 방법으로 나타내 보세요.', `두 번째 방법에서 ${a + 1}명씩 꽉 찬 의자는 몇 개일까요? 빈 의자 하나와 마지막 의자를 빼야 해요.`], solution: `의자의 수를 x개라고 하면\n첫 번째 방법: (${L(a, b)})명\n두 번째 방법: 꽉 찬 의자는 (x-2)개이므로 ${a + 1}(x-2)+${c}명\n${L(a, b)} = ${a + 1}(x-2)+${c}\nx = ${n}\n학생은 ${a}×${n}+${b} = ${N}명` }; }),
  h('quiz', 'story', (r) => { const n = r.pick([10, 15, 20, 25]); const p = r.int(4, 6); const m = r.int(1, 3); const x = r.int(Math.ceil(n / 2), n - 2); const s = p * x - m * (n - x);
    return { text: `수학 퀴즈 대회에서 한 문제를 맞히면 ${p}점을 얻고, 틀리면 ${m}점을 잃습니다. ${n}문제를 모두 풀어 ${s}점을 얻었다면 맞힌 문제는 몇 개인지 구하세요. (처음 점수는 0점)`, answer: num(x, { suffix: '개' }), hints: ['맞힌 문제를 x개라고 하면 틀린 문제는 몇 개일까요?', `얻은 점수는 ${p}x점, 잃은 점수는 ${m === 1 ? '' : m}(${n}-x)점이에요. 어떻게 이으면 될까요?`], solution: `맞힌 문제를 x개라고 하면 틀린 문제는 (${n}-x)개\n${p}x-${m === 1 ? '' : m}(${n}-x) = ${s}\n${L(p + m, -m * n)} = ${s}\n${p + m}x = ${s + m * n}\nx = ${x}\n확인: ${p}×${x}-${m}×${n - x} = ${s}` }; }),
  h('fill', 'story', (r) => { const [a, b] = r.pick([[6, 3], [12, 4], [12, 6], [10, 15], [20, 5], [15, 30], [20, 30], [24, 8], [30, 6], [18, 9]]); const x = (a * b) / (a + b);
    return { text: `빈 물통에 물을 가득 채우는 데 A 수도꼭지로는 ${a}분, B 수도꼭지로는 ${b}분이 걸립니다. 두 수도꼭지를 동시에 틀면 가득 채우는 데 몇 분이 걸리는지 구하세요.`, answer: num(x, { suffix: '분' }), hints: ['가득 찬 물의 양을 1이라고 해 보세요. A는 1분에 얼마만큼 채울까요?', `A는 1분에 1/${a}, B는 1분에 1/${b}만큼 채워요. x분 동안 채운 양을 더하면 1이 돼요.`], solution: `x분이 걸린다고 하면\nx/${a}+x/${b} = 1\n양변에 ${lcm(a, b)}을(를) 곱하면 ${L(lcm(a, b) / a, 0)}+${L(lcm(a, b) / b, 0)} = ${lcm(a, b)}\n${L(lcm(a, b) / a + lcm(a, b) / b, 0)} = ${lcm(a, b)}\nx = ${x}` }; }),
];

export default { id: 'u3', title: '문자와 식', topics: [
  { id: 'letter', title: '문자를 사용한 식', ebs: '15강 곱셈과 나눗셈의 생략', gens: letter, concept: { lines: ['아직 모르는 수나 바뀌는 수는 **문자**로 나타내요.', '수와 문자, 문자와 문자의 곱에서는 ×를 생략해요. 수를 맨 앞에 써요: x×3 = 3x', '나눗셈은 분수로 써요: x÷5 = x/5', '1x는 x, (-1)x는 -x로 써요.'], trap: '3x는 3+x나 “삼십몇”이 아니라 3×x예요. 또 a+a+a = 3a이고, a×a×a = a^3이에요.' } },
  { id: 'subst', title: '식의 값', ebs: '16강 식의 값', gens: subst, concept: { lines: ['문자 자리에 수를 넣는 것을 **대입**이라고 해요.', '대입해서 계산한 결과가 **식의 값**이에요.', '생략된 ×를 되살리고 넣어요: x = 2이면 3x = 3×2', '음수는 꼭 괄호째 넣어요: x = -2이면 3x = 3×(-2)'], trap: 'x = -3일 때 x^2은 (-3)^2 = 9이고, -x^2은 -9예요. 괄호를 빠뜨리면 부호가 틀려요.' } },
  { id: 'linear', title: '일차식과 그 계산', ebs: '20강 동류항, 일차식의 덧셈과 뺄셈', gens: linear, concept: { lines: ['3x-5에서 **항**은 3x와 -5, x의 **계수**는 3, **상수항**은 -5예요.', '차수가 1인 다항식이 **일차식**이에요.', '문자와 차수가 같은 **동류항**끼리만 모을 수 있어요: 2x+3x = 5x', '괄호 앞의 수나 부호는 괄호 안의 모든 항에 곱해요.'], trap: '3x+4는 7x가 아니에요. 또 -(2x-5) = -2x+5처럼 괄호 안의 부호가 모두 바뀌어요.' } },
  { id: 'equality', title: '등식과 방정식', ebs: '22강 등식의 성질', gens: equality, concept: { lines: ['등호 =를 사용해 두 양이 같음을 나타낸 식이 **등식**이에요.', 'x의 값에 따라 참이 되기도, 거짓이 되기도 하는 등식이 **방정식**, 참이 되게 하는 x의 값이 **해**예요.', '어떤 x를 넣어도 항상 참인 등식은 **항등식**이에요.', '양변에 같은 수를 더하고, 빼고, 곱하고, 0이 아닌 같은 수로 나누어도 등식은 성립해요.'], trap: '한쪽만 계산하면 저울이 기울어요. 무엇을 하든 **양변에 똑같이** 해요.' } },
  { id: 'solve', title: '일차방정식의 풀이', ebs: '24강 일차방정식의 풀이', gens: solve, concept: { lines: ['**이항**: 등식의 한쪽에 있는 항을 부호를 바꾸어 다른 쪽으로 옮기는 것', 'x항은 왼쪽, 상수항은 오른쪽으로 모아 ax = b로 만들고 양변을 a로 나눠요.', '괄호가 있으면 먼저 풀어요.', '계수가 소수나 분수이면 양변의 **모든 항**에 알맞은 수를 곱해 정수로 바꿔요.'], trap: '이항하면 부호가 바뀌는 까닭은 양변에서 같은 것을 빼거나 더했기 때문이에요. 옮기지 않은 항의 부호는 그대로예요.' } },
  { id: 'story', title: '일차방정식의 활용', ebs: '26강 일차방정식의 활용', gens: story, concept: { lines: ['① 구하는 것을 x로 정해요.', '② 표나 그림에 x를 사용해 다른 양도 써넣어요.', '③ 같은 것 두 가지를 찾아 =로 이어 방정식을 세워요.', '④ 풀고, 답이 문제에 맞는지 확인해요.'], trap: 'x를 구했다고 끝이 아니에요. 문제가 묻는 것이 x인지, x+3 같은 다른 것인지 다시 읽어요.' } },
], finals };
