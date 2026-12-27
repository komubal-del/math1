// 1단원 추가 유형과 단원 심화. 실생활 활용 문장제(최대공약수·최소공배수)는 교육과정에 따라 넣지 않는다.
import { divisors, factor, fmtFactors, gcd, isPrime, lcm, value } from '../engine/nt.js';
import { num, set, fac, choice, range, primes, F, nDiv, small, pool, pairs } from './unit1.js';
const g = (id, level, make) => ({ id, level, make });
const ps = (n) => factor(n).map(([p]) => p);
const isSq = (n) => Number.isInteger(Math.sqrt(n));
const sum = (a) => a.reduce((x, y) => x + y, 0);
const rep = (v, n) => Array(n).fill(v).join('×');
const truth = (r, good, bad) => { const right = r.pick(good); const w = r.shuffle(bad).slice(0, 3); return { answer: choice(r, right, w.map((x) => x[0])), solution: `${w.map((x) => `✗ ${x[0]} ${x[1]}`).join('\n')}\n○ ${right}` }; };

export const more = {
  prime: [
    g('prime.count', 1, (r) => {
      const l = r.shuffle([...r.shuffle(primes.filter((p) => p < 60)).slice(0, r.int(2, 4)), ...r.shuffle([1, 9, 15, 21, 27, 33, 39, 49, 51, 57]).slice(0, 3)]); const a = l.filter(isPrime);
      return { text: `다음 수 중에서 소수는 모두 몇 개인지 구하세요.\n${l.join(', ')}`, answer: num(a.length), hints: ['1은 소수가 아니에요. 먼저 지워요.', '3과 7로 나누어떨어지는 수가 있는지 확인해 보세요.'], solution: `소수는 ${a.join(', ')}로 ${a.length}개예요.\n${l.filter((x) => x > 1 && !isPrime(x)).map((x) => `${x} = ${F(x)}`).join('\n')}` };
    }),
    g('prime.not2', 2, (r) => {
      const c = r.pick([39, 49, 51, 57, 69, 87, 91, 93, 77]); const w = r.shuffle(primes.filter((p) => p > 30 && p < 100)).slice(0, 3);
      return { text: '다음 중 약수의 개수가 나머지 셋과 다른 수는 어느 것일까요?', answer: choice(r, `${c}`, w.map(String)), hints: ['소수는 약수가 모두 2개예요. 소수가 아닌 수를 찾아보세요.', '각 수를 3과 7로 나누어 보세요.'], solution: `${c} = ${F(c)}라서 약수가 ${divisors(c).length}개예요.\n나머지는 소수라서 약수가 2개예요.` };
    }),
    g('prime.rect', 2, (r) => {
      const n = r.pick(pool(12, 60, (x) => divisors(x).length >= 4)); const d = divisors(n).filter((x) => x * x <= n);
      return { text: `똑같은 정사각형 타일 ${n}개를 빈틈없이 이어 붙여 직사각형을 만들려고 합니다. 만들 수 있는 모양은 모두 몇 가지인지 구하세요. (정사각형도 직사각형이고, 돌려서 같은 것은 한 가지로 세요.)`, answer: num(d.length), hints: [`가로와 세로를 곱하면 ${n}이 되어야 해요.`, `1×${n}부터 곱셈식을 차례로 써 보세요.`], solution: `${d.map((x) => `${x}×${n / x}`).join(', ')}\n모두 ${d.length}가지` };
    }),
    g('prime.twin', 3, (r) => {
      const p = r.pick([5, 11, 17, 29, 41, 59, 71, 101, 107]);
      return { text: `차가 2인 두 소수의 합이 ${2 * p + 2}입니다. 두 소수 중 작은 수를 구하세요.`, answer: num(p), hints: ['작은 수에 2를 더하면 큰 수예요. 두 수는 합의 절반 근처에 있어요.', `${2 * p + 2}의 절반은 ${p + 1}이에요. 바로 앞과 뒤의 수를 확인해 보세요.`], solution: `${2 * p + 2} ÷ 2 = ${p + 1}\n차가 2이므로 두 수는 ${p + 1}보다 1 작은 수와 1 큰 수예요.\n${p}, ${p + 2}는 모두 소수이고 작은 수는 ${p}` };
    }),
    g('prime.cards', 3, (r) => {
      const d = r.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 3).sort(); const all = d.flatMap((a) => d.filter((b) => b !== a).map((b) => 10 * a + b)); const a = all.filter(isPrime);
      return { text: `숫자 카드 ${d.join(', ')}이(가) 한 장씩 있습니다. 이 중 2장을 골라 만들 수 있는 두 자리 자연수 중에서 소수는 모두 몇 개인지 구하세요.`, answer: num(a.length), hints: ['만들 수 있는 두 자리 수는 6개예요. 모두 써 보세요.', '짝수, 일의 자리가 5인 수, 3의 배수와 7의 배수를 지워요.'], solution: `만들 수 있는 수: ${all.join(', ')}\n소수: ${a.join(', ') || '없음'}\n모두 ${a.length}개` };
    }),
  ],
  power: [
    g('power.same', 1, (r) => {
      const [a, e] = r.pick([[3, 4], [5, 3], [2, 5], [7, 3], [3, 5], [2, 6], [5, 4], [4, 3], [6, 3], [3, 6], [7, 4], [10, 3], [11, 3]]);
      return { text: `${rep(a, e)}을(를) 바르게 나타낸 것은 어느 것일까요?`, answer: choice(r, `${a}^${e}`, [`${a}×${e}`, `${e}^${a}`, `${a}+${e}`]), hints: [`${a}을(를) 몇 번 곱했는지 세어 보세요.`, '곱하는 수가 밑, 곱한 횟수가 지수예요.'], solution: `${a}을(를) ${e}번 곱했으므로 ${a}^${e}` };
    }),
    g('power.max', 2, (r) => {
      const l = r.shuffle([[2, 5], [3, 3], [5, 2], [6, 2], [2, 6], [3, 4], [4, 3], [7, 2], [2, 4], [10, 2]]).filter(([b, e], i, x) => x.findIndex(([c, f]) => c ** f === b ** e) === i).slice(0, 4).sort((x, y) => y[0] ** y[1] - x[0] ** x[1]); const t = l.map(([b, e]) => `${b}^${e}`);
      return { text: '다음 중 값이 가장 큰 것은 어느 것일까요?', answer: choice(r, t[0], t.slice(1)), hints: ['밑이나 지수만 보고는 알 수 없어요. 값을 계산해 보세요.', '거듭제곱을 곱셈식으로 풀어 쓰고 하나씩 곱해요.'], solution: l.map(([b, e]) => `${b}^${e} = ${b ** e}`).join('\n') };
    }),
    g('power.calc', 2, (r) => {
      const [a, b] = r.pick([[2, 5], [3, 4], [5, 3], [2, 6], [4, 3], [10, 2]]); const [c, d] = r.pick([[2, 3], [3, 2], [5, 2], [2, 4], [3, 3]]); const plus = r.next() < 0.5; const v = plus ? a ** b + c ** d : a ** b - c ** d;
      return { text: `${a}^${b} ${plus ? '+' : '-'} ${c}^${d}의 값을 구하세요.`, answer: num(v), hints: ['거듭제곱을 먼저 계산해요.', `${a}^${b} = ${a ** b}이에요. ${c}^${d}의 값도 구해 보세요.`], solution: `${a}^${b} = ${a ** b}, ${c}^${d} = ${c ** d}\n${a ** b} ${plus ? '+' : '-'} ${c ** d} = ${v}` };
    }),
    g('power.zeros', 3, (r) => {
      const a = r.int(3, 8); let b = r.int(2, 7); if (a === b) b -= 1; const m = Math.min(a, b);
      return { text: `2^${a}×5^${b}을 계산하면 끝에 0이 연속해서 몇 개 나오는지 구하세요.`, answer: num(m), hints: ['2×5 = 10이에요. 10을 한 번 곱할 때마다 끝에 0이 하나 생겨요.', '2와 5를 짝지으면 몇 쌍이 나올까요?'], solution: `2는 ${a}개, 5는 ${b}개라서 2×5를 ${m}쌍 만들 수 있어요.\n따라서 0은 ${m}개` };
    }),
    g('power.two', 3, (r) => {
      const a = r.int(3, 7); const b = r.pick([2, 3, 4, 5, 6]);
      return { text: `2^a = ${2 ** a}, b^3 = ${b ** 3}일 때, 자연수 a, b에 대하여 a+b의 값을 구하세요.`, answer: num(a + b), hints: ['a는 2를 곱한 횟수, b는 세 번 곱한 수예요.', `${2 ** a}을(를) 2로 계속 나누고, 세 번 곱해 ${b ** 3}이 되는 수를 찾아보세요.`], solution: `${2 ** a} = 2^${a}이므로 a = ${a}\n${b ** 3} = ${b}^3이므로 b = ${b}\na+b = ${a + b}` };
    }),
  ],
  factorize: [
    g('factorize.valid', 1, (r) => {
      const [n, ...w] = r.pick([[72, '8×9', '2^2×3^2', '2×6^2'], [60, '4×15', '2×3×5', '2^2×15'], [48, '3×16', '2^3×3', '2^3×6'], [90, '9×10', '2×3×5', '2×5×9'], [84, '4×21', '2×3×7', '2^2×21'], [100, '10^2', '4×25', '2×5^2'], [54, '6×9', '2×3^2', '2×27'], [120, '8×15', '2^2×3×5', '2×3×20'], [126, '9×14', '2×3×7', '2×7×9']]);
      return { text: `${n}을(를) 바르게 소인수분해한 것은 어느 것일까요?`, answer: choice(r, F(n), w), hints: ['밑이 모두 소수인지 먼저 확인해요.', `밑이 모두 소수인 것 중에서 곱이 ${n}인 것을 찾아요.`], solution: `${n} = ${F(n)}\n나머지는 밑에 소수가 아닌 수가 있거나 곱이 ${n}이 아니에요.` };
    }),
    g('factorize.sum', 2, (r) => {
      const n = r.pick(pool(30, 400, (x) => factor(x).length >= 2 && factor(x).length <= 3 && small(x, 13)));
      return { text: `${n}의 서로 다른 소인수를 모두 더한 값을 구하세요.`, answer: num(sum(ps(n))), hints: ['먼저 소인수분해해 보세요.', '같은 소인수가 여러 번 나와도 한 번만 더해요.'], solution: `${n} = ${F(n)}\n소인수의 합: ${ps(n).join('+')} = ${sum(ps(n))}` };
    }),
    g('factorize.prod', 2, (r) => {
      const [a, b] = r.shuffle([12, 14, 15, 18, 20, 21, 24, 28, 30, 35, 36]).slice(0, 2);
      return { text: `${a}×${b}을(를) 소인수분해하세요.`, answer: fac(a * b), hints: ['먼저 곱해서 큰 수를 만들 필요가 없어요. 각각 소인수분해해 보세요.', `${a} = ${F(a)}, ${b} = ${F(b)}이에요. 같은 소인수끼리 모아요.`], solution: `${a} = ${F(a)}\n${b} = ${F(b)}\n모으면 ${F(a * b)}` };
    }),
    g('factorize.odd', 2, (r) => {
      const [same, diff] = r.pick([[[12, 18, 24, 36, 48, 54, 72, 96], [30, 42, 20, 28, 45, 50]], [[20, 40, 50, 80, 100], [30, 60, 45, 28, 75]], [[15, 45, 75, 135], [30, 60, 63, 35]], [[14, 28, 56, 98], [42, 70, 84, 63]]]); const d = r.pick(diff); const w = r.shuffle(same).slice(0, 3);
      return { text: '다음 중 소인수가 나머지 셋과 다른 수는 어느 것일까요?', answer: choice(r, `${d}`, w.map(String)), hints: ['네 수를 각각 소인수분해해 보세요.', '지수는 신경 쓰지 말고 밑만 비교해요.'], solution: [d, ...w].map((x) => `${x} = ${F(x)}`).join('\n') };
    }),
    g('factorize.cube', 3, (r) => {
      const n = r.pick(pool(12, 200, (x) => small(x, 5) && factor(x).length >= 2 && factor(x).some(([, e]) => e % 3))); const k = value(factor(n).map(([p, e]) => [p, (3 - (e % 3)) % 3])); const m = Math.round(Math.cbrt(n * k));
      return { text: `${n}에 자연수를 곱하여 어떤 자연수의 세제곱이 되게 하려고 합니다. 곱할 수 있는 가장 작은 자연수를 구하세요.`, answer: num(k), hints: ['제곱은 두 개씩 짝을 맞췄죠? 세제곱은 세 개씩 맞춰야 해요.', `${n} = ${F(n)}이에요. 지수가 3의 배수가 되려면 무엇이 몇 개 더 필요할까요?`], solution: `${n} = ${F(n)}\n지수를 3의 배수로 만들려면 ${F(k)}이(가) 더 필요해요. 답은 ${k}\n확인: ${n}×${k} = ${m}^3` };
    }),
    g('factorize.fact', 3, (r) => {
      const n = r.int(6, 14); const p = r.pick([2, 3]); const c = range(1, n).map((x) => [x, factor(x).find(([q]) => q === p)?.[1] || 0]).filter(([, e]) => e); const v = sum(c.map(([, e]) => e));
      return { text: `1부터 ${n}까지의 자연수를 모두 곱한 수를 소인수분해했을 때, 소인수 ${p}의 지수를 구하세요.`, answer: num(v), hints: [`모두 곱하지 말고, ${p}의 배수만 골라 보세요.`, `${p ** 2}처럼 ${p}이(가) 두 번 이상 들어 있는 수를 조심해요.`], solution: `${c.map(([x, e]) => `${x}에는 ${p}이(가) ${e}개`).join('\n')}\n모두 더하면 ${v}` };
    }),
  ],
  divisors: [
    g('divisors.missing', 1, (r) => {
      const n = r.pick([12, 18, 20, 28, 32, 45, 50, 63, 75]); const d = divisors(n); const i = r.int(1, d.length - 2);
      return { text: `${F(n)}의 약수를 작은 수부터 모두 썼습니다. □에 알맞은 수를 구하세요.\n${d.map((x, k) => (k === i ? '□' : x)).join(', ')}`, answer: num(d[i]), hints: [`${F(n)} = ${n}이에요. 곱해서 ${n}이 되는 두 수를 짝지어 보세요.`, '맨 앞과 맨 뒤, 두 번째와 뒤에서 두 번째처럼 짝지으면 돼요.'], solution: `${d.filter((x) => x * x <= n).map((x) => `${x}×${n / x} = ${n}`).join('\n')}\n빠진 수는 ${d[i]}` };
    }),
    g('divisors.has', 2, (r) => {
      const l = r.shuffle([[[2, 3], [3, 1]], [[2, 2], [5, 2]], [[2, 5]], [[3, 1], [7, 1]], [[2, 4], [7, 1]], [[2, 3], [3, 2]], [[3, 4]], [[2, 1], [3, 1], [5, 1], [7, 1]]]).filter((f, i, x) => x.findIndex((h) => nDiv(h) === nDiv(f)) === i).slice(0, 4);
      return { text: `다음 중 약수가 ${nDiv(l[0])}개인 수는 어느 것일까요?`, answer: choice(r, fmtFactors(l[0]), l.slice(1).map(fmtFactors)), hints: ['보이지 않는 지수는 1이에요.', '각 지수에 1을 더해 곱해 보세요.'], solution: l.map((f) => `${fmtFactors(f)} → ${nDiv(f)}개`).join('\n') };
    }),
    g('divisors.oddn', 2, (r) => {
      const n = r.pick([24, 36, 40, 48, 60, 72, 80, 90, 100, 108, 120, 150]); const d = divisors(n).filter((x) => x % 2);
      return { text: `${n}의 약수 중에서 홀수는 모두 몇 개인지 구하세요.`, answer: num(d.length), hints: ['홀수인 약수는 2를 하나도 고르지 않은 약수예요.', `${n} = ${F(n)}에서 2의 거듭제곱을 빼고 생각해요.`], solution: `${n} = ${F(n)}\n2를 고르지 않은 약수는 ${d.join(', ')}로 ${d.length}개` };
    }),
    g('divisors.three', 3, (r) => {
      const n = r.pick(range(2, 20).map((x) => x * 10)); const a = range(2, n).filter((x) => divisors(x).length === 3);
      return { text: `${n} 이하의 자연수 중에서 약수가 3개인 수를 모두 쓰세요.`, answer: set(a), hints: ['3 = 2+1이에요. 소인수가 하나이고 지수가 2인 수를 찾아요.', '2^2, 3^2, 5^2, …처럼 소수의 제곱을 차례로 써 보세요.'], solution: `약수가 3개이면 (소수)^2 모양이에요.\n${a.map((x) => `${Math.sqrt(x)}^2 = ${x}`).join(', ')}` };
    }),
    g('divisors.mult', 3, (r) => {
      const [n, m] = r.pick([[72, 6], [60, 4], [90, 6], [120, 10], [108, 12], [144, 9], [80, 8], [100, 5], [84, 6], [150, 15]]); const d = divisors(n).filter((x) => x % m === 0);
      return { text: `${n}의 약수 중에서 ${m}의 배수는 모두 몇 개인지 구하세요.`, answer: num(d.length), hints: [`${m}의 배수인 약수는 ${m}×(어떤 수) 모양이에요.`, `${n} = ${m}×${n / m}이에요. ${n / m}의 약수를 생각해 보세요.`], solution: `${m}의 배수인 약수는 ${m}에 ${n / m}의 약수를 곱한 수예요.\n${d.join(', ')}로 ${d.length}개` };
    }),
    g('divisors.sq', 3, (r) => {
      const n = r.pick([36, 48, 72, 80, 100, 108, 144, 180, 200]); const d = divisors(n).filter(isSq);
      return { text: `${n}의 약수 중에서 어떤 자연수의 제곱인 수를 모두 쓰세요.`, answer: set(d), hints: ['1도 1^2이에요. 빠뜨리지 마세요.', `${n} = ${F(n)}이에요. 지수를 짝수 개씩만 골라 곱해 보세요.`], solution: `${n} = ${F(n)}\n제곱인 약수는 ${d.map((x) => `${x} = ${Math.sqrt(x)}^2`).join(', ')}` };
    }),
  ],
  gcd: [
    g('gcd.list', 1, (r) => {
      const n = r.pick([6, 8, 10, 12, 15, 16, 18, 20, 21, 24]);
      return { text: `어떤 두 자연수의 최대공약수가 ${n}입니다. 이 두 수의 공약수를 모두 쓰세요.`, answer: set(divisors(n)), hints: ['공약수는 최대공약수의 약수예요.', `${n}의 약수를 모두 찾아보세요.`], solution: `공약수는 ${n}의 약수와 같아요.\n${divisors(n).join(', ')}` };
    }),
    g('gcd.notcommon', 2, (r) => {
      const [A, B] = r.pick([[[[2, 3], [3, 2]], [[2, 2], [3, 3]]], [[[2, 2], [3, 1], [5, 1]], [[2, 3], [3, 2]]], [[[2, 3], [5, 2]], [[2, 2], [5, 1], [7, 1]]], [[[3, 2], [5, 2]], [[3, 3], [5, 1]]]]); const c = gcd(value(A), value(B)); const bad = r.pick(divisors(value(A)).filter((x) => c % x)); const ok = r.shuffle(divisors(c).filter((x) => x > 1)).slice(0, 3);
      return { text: `다음 중 두 수 ${fmtFactors(A)}과 ${fmtFactors(B)}의 공약수가 아닌 것은 어느 것일까요?`, answer: choice(r, F(bad), ok.map(F)), hints: ['최대공약수를 먼저 구해 보세요.', `최대공약수는 ${F(c)}이에요. 이 수의 약수가 아닌 것을 찾아요.`], solution: `최대공약수는 ${F(c)} = ${c}\n${F(bad)} = ${bad}은(는) ${c}의 약수가 아니에요.` };
    }),
    g('gcd.exps', 2, (r) => {
      const q = r.pick([3, 5, 7]); const a = r.int(1, 3); const b = r.int(1, 2); const hi = r.int(a + 1, 5); const k = r.int(b + 1, 4);
      return { text: `두 수 2^a×${q}^${k}과 2^${hi}×${q}^b의 최대공약수가 ${2 ** a * q ** b}일 때, a+b의 값을 구하세요. (a, b는 자연수)`, answer: num(a + b), hints: [`${2 ** a * q ** b}을(를) 소인수분해해 보세요.`, '최대공약수의 지수는 두 지수 중 작거나 같은 쪽이에요.'], solution: `${2 ** a * q ** b} = ${F(2 ** a * q ** b)}\n${hi}은(는) 2의 지수 ${a}보다 크므로 a = ${a}\n${k}은(는) ${q}의 지수 ${b}보다 크므로 b = ${b}\na+b = ${a + b}` };
    }),
    g('gcd.true', 2, (r) => ({ text: '다음 중 옳은 것은 어느 것일까요?', hints: ['틀린 문장은 예를 하나만 찾아도 알 수 있어요.', '4와 9, 2와 4, 1과 6을 넣어서 확인해 보세요.'],
      ...truth(r, ['서로 다른 두 소수는 항상 서로소이다.', '1은 모든 자연수와 서로소이다.', '두 합성수도 서로소일 수 있다.', '공약수는 모두 최대공약수의 약수이다.'],
        [['서로소인 두 수는 모두 소수이다.', '4와 9는 소수가 아니지만 서로소예요.'], ['두 짝수는 서로소일 수 있다.', '두 짝수는 항상 2를 공약수로 가져요.'], ['서로소인 두 수는 공약수가 없다.', '공약수 1이 있어요.'], ['소수와 합성수는 항상 서로소이다.', '2와 4의 최대공약수는 2예요.'], ['홀수와 짝수는 항상 서로소이다.', '3과 6의 최대공약수는 3이에요.']]) })),
    g('gcd.which', 3, (r) => {
      const [n, k] = r.pick([[36, 12], [48, 12], [60, 15], [72, 18], [40, 8], [54, 18], [90, 30], [84, 14]]); const m = range(2, 9).map((x) => x * k); const ok = r.pick(m.filter((x) => gcd(x, n) === k && x !== n)); const w = r.shuffle([...m.filter((x) => gcd(x, n) !== k), k + 1, k + 5, 2 * k + 1].filter((x) => gcd(x, n) !== k)).slice(0, 3);
      return { text: `${n}과(와) 어떤 자연수의 최대공약수가 ${k}입니다. 다음 중 어떤 자연수가 될 수 있는 것은 어느 것일까요?`, answer: choice(r, `${ok}`, w.map(String)), hints: [`먼저 ${k}의 배수가 아닌 수를 지워요.`, `남은 수와 ${n}의 최대공약수가 정말 ${k}인지 확인해요. 더 클 수도 있어요.`], solution: [ok, ...w].map((x) => `${n}, ${x} → 최대공약수 ${gcd(n, x)}`).join('\n') };
    }),
    g('gcd.countg', 3, (r) => {
      const [n, k] = r.pick([[12, 4], [12, 3], [18, 6], [20, 5], [24, 8], [30, 10], [16, 4], [20, 4], [30, 6]]); const N = r.pick([40, 50, 60]); const a = range(1, N).filter((x) => gcd(x, n) === k);
      return { text: `${N} 이하의 자연수 중에서 ${n}과(와)의 최대공약수가 ${k}인 수는 모두 몇 개인지 구하세요.`, answer: num(a.length), hints: [`${k}의 배수만 확인하면 돼요.`, `${n} = ${k}×${n / k}이에요. ${k}×□에서 □와 ${n / k}이(가) 서로소여야 해요.`], solution: `${k}의 배수 중 조건에 맞는 수는\n${a.join(', ')}로 ${a.length}개` };
    }),
  ],
  lcm: [
    g('lcm.not', 1, (r) => {
      const [a, b] = r.pick([[4, 6], [6, 8], [6, 9], [8, 12], [10, 15], [9, 12], [4, 10], [12, 18]]); const l = lcm(a, b); const bad = r.pick(range(2, 12).map((x) => x * b).filter((x) => x % l)); const w = r.shuffle([1, 2, 3, 4, 5]).slice(0, 3).map((x) => x * l);
      return { text: `다음 중 ${a}과(와) ${b}의 공배수가 아닌 것은 어느 것일까요?`, answer: choice(r, `${bad}`, w.map(String)), hints: ['공배수는 최소공배수의 배수예요.', `최소공배수는 ${l}이에요. ${l}로 나누어떨어지지 않는 수를 찾아요.`], solution: `최소공배수는 ${l}\n${bad}은(는) ${l}로 나누어떨어지지 않아요.` };
    }),
    g('lcm.both', 2, (r) => {
      const [a, b] = r.pick(pairs); const c = gcd(a, b); const l = lcm(a, b);
      return { text: `${a}, ${b}의 최대공약수와 최소공배수의 합을 구하세요.`, answer: num(c + l), hints: ['두 수를 소인수분해하고, 두 가지를 따로 구해요.', '최대공약수는 공통인 것의 작은 지수, 최소공배수는 모두의 큰 지수예요.'], solution: `${a} = ${F(a)}, ${b} = ${F(b)}\n최대공약수 ${c}, 최소공배수 ${l}\n${c}+${l} = ${c + l}` };
    }),
    g('lcm.within', 2, (r) => {
      const [a, b] = r.pick([[4, 6], [6, 8], [6, 9], [8, 12], [10, 15], [9, 12], [12, 18], [5, 8]]); const N = r.pick([100, 150, 200]); const l = lcm(a, b); const k = Math.floor(N / l);
      return { text: `${N} 이하의 자연수 중에서 ${a}의 배수이면서 ${b}의 배수인 수는 모두 몇 개인지 구하세요.`, answer: num(k), hints: ['두 수의 배수이면 공배수예요. 최소공배수부터 구해 보세요.', `${l}의 배수가 ${N} 이하에 몇 개 있는지 세어요.`], solution: `최소공배수는 ${l}\n${range(1, k).map((x) => x * l).join(', ')}로 ${k}개` };
    }),
    g('lcm.pair', 2, (r) => {
      const [l, good, ...w] = r.pick([[60, [15, 20], [15, 30], [8, 15]], [60, [12, 20], [15, 30], [8, 15]], [48, [16, 24], [6, 16], [8, 12], [12, 24]], [30, [6, 10], [5, 10], [3, 15]], [42, [6, 14], [7, 14]], [80, [16, 20], [8, 20]], [120, [24, 30], [20, 30], [12, 30]], [36, [9, 12], [6, 18], [8, 12]], [90, [10, 18], [15, 30], [6, 15]], [36, [12, 18], [9, 18], [8, 9]], [24, [6, 8], [4, 12], [12, 16]], [90, [18, 30], [10, 15], [20, 45]], [72, [18, 24], [12, 18], [16, 18]]]);
      const all = [...w, [4, 14], [6, 10], [5, 7]].filter(([a, b]) => lcm(a, b) !== l).slice(0, 3); const t = (x) => x.join(', ');
      return { text: `다음 중 최소공배수가 ${l}인 두 수는 어느 것일까요?`, answer: choice(r, t(good), all.map(t)), hints: [`${l} = ${F(l)}이에요. 두 수가 모두 ${l}의 약수인지 먼저 확인해요.`, '각 쌍의 최소공배수를 구해 비교해요.'], solution: [good, ...all].map((x) => `${t(x)} → ${lcm(...x)}`).join('\n') };
    }),
    g('lcm.near', 3, (r) => {
      const [a, b] = r.pick([[12, 18], [8, 12], [10, 15], [14, 21], [9, 12], [15, 20], [16, 24]]); const l = lcm(a, b); const N = r.pick([200, 250, 300, 400, 500].filter((x) => x % l && (x % l) * 2 !== l)); const lo = Math.floor(N / l) * l; const v = (N % l) * 2 < l ? lo : lo + l;
      return { text: `${a}, ${b}의 공배수 중에서 ${N}에 가장 가까운 수를 구하세요.`, answer: num(v), hints: [`공배수는 최소공배수 ${l}의 배수예요.`, `${N} ÷ ${l}을 해서 ${N}보다 작은 배수와 큰 배수를 하나씩 찾아 비교해요.`], solution: `최소공배수는 ${l}\n${N} 근처의 배수는 ${lo}, ${lo + l}\n더 가까운 수는 ${v}` };
    }),
    g('lcm.x', 3, (r) => {
      const t = r.pick([[2, 3, 4], [3, 4, 6], [2, 5, 6], [4, 6, 9], [3, 5, 6], [2, 4, 7]]); const x = r.int(2, 9); const m = t.reduce(lcm);
      return { text: `세 자연수 ${t.map((k) => `${k}×a`).join(', ')}의 최소공배수가 ${m * x}일 때, 자연수 a의 값을 구하세요.`, answer: num(x), hints: ['a는 세 수에 모두 들어 있으니 한 번만 곱해요.', `${t.join(', ')}의 최소공배수는 ${m}이에요. 세 수의 최소공배수는 ${m}×a예요.`], solution: `${m}×a = ${m * x}\na = ${x}` };
    }),
  ],
};

// 단원 심화: 여러 주제를 함께 써야 풀리는 문제
const h = (id, topic, make) => ({ id: `u1final.${id}`, topic, level: 3, make });
export const finals = [
  h('odd', 'divisors', (r) => { const n = r.pick([30, 50, 80, 100, 120, 150, 200]); const a = range(1, n).filter(isSq);
    return { text: `${n} 이하의 자연수 중에서 약수의 개수가 홀수인 수는 모두 몇 개인지 구하세요.`, answer: num(a.length), hints: ['약수의 개수는 (지수+1)을 모두 곱한 값이에요. 곱이 홀수이려면 각각이 홀수여야 해요.', '지수가 모두 짝수인 수는 어떤 자연수의 제곱이에요. 1도 넣어요.'], solution: `약수의 개수가 홀수이면 어떤 자연수의 제곱이에요.\n${a.join(', ')}로 ${a.length}개` }; }),
  h('sumcount', 'factorize', (r) => { const n = r.pick(pool(60, 500, (x) => factor(x).length === 3 && small(x, 11))); const a = sum(ps(n)); const b = nDiv(factor(n));
    return { text: `${n}의 서로 다른 소인수의 합을 a, 약수의 개수를 b라고 할 때, a+b의 값을 구하세요.`, answer: num(a + b), hints: ['소인수분해 하나로 a와 b를 모두 구할 수 있어요.', `${n} = ${F(n)}이에요. a는 밑의 합, b는 (지수+1)의 곱이에요.`], solution: `${n} = ${F(n)}\na = ${ps(n).join('+')} = ${a}\nb = ${b}\na+b = ${a + b}` }; }),
  h('exps', 'lcm', (r) => { const a = r.int(1, 2); const b = r.int(3, 4); const q = r.pick([5, 7]); const G = 2 ** a * 9; const L = 8 * 3 ** b * q;
    return { text: `두 수 2^a×3^2과 2^3×3^b×${q}의 최대공약수가 ${G}, 최소공배수가 ${L}일 때, a×b의 값을 구하세요. (a, b는 자연수)`, answer: num(a * b), hints: [`${G}과(와) ${L}을(를) 각각 소인수분해해 보세요.`, `${G} = ${F(G)}, ${L} = ${F(L)}이에요. 작은 지수와 큰 지수를 비교해요.`], solution: `${G} = ${F(G)}이므로 a = ${a}\n${L} = ${F(L)}이므로 b = ${b}\na×b = ${a * b}` }; }),
  h('allsq', 'factorize', (r) => { const n = r.pick([12, 18, 20, 32, 48, 50, 54, 72, 80, 108, 180]); const a = divisors(n).filter((x) => isSq(n / x));
    return { text: `${n}을(를) 자연수로 나누어 어떤 자연수의 제곱이 되게 하려고 합니다. 나눌 수 있는 자연수를 모두 쓰세요.`, answer: set(a), hints: [`${n} = ${F(n)}이에요. 나눈 뒤 남은 지수가 모두 짝수여야 해요.`, `${n} 자신으로 나누면 1 = 1^2이 돼요. 이것도 넣어요.`], solution: `${n} = ${F(n)}\n${a.map((x) => `${n} ÷ ${x} = ${n / x} = ${Math.sqrt(n / x)}^2`).join('\n')}` }; }),
  h('least', 'divisors', (r) => { const k = r.pick([4, 5, 6, 8, 9, 10, 12]); let n = 1; while (divisors(n).length !== k) n++;
    return { text: `약수가 ${k}개인 자연수 중에서 가장 작은 수를 구하세요.`, answer: num(n), hints: [`(지수+1)의 곱이 ${k}이(가) 되는 경우를 모두 생각해 보세요.`, '큰 지수를 작은 소수에 붙여야 수가 작아져요. 경우마다 가장 작은 수를 구해 비교해요.'], solution: `가장 작은 수는 ${n} = ${F(n)}\n약수의 개수: ${factor(n).map(([, e]) => `(${e}+1)`).join('×')} = ${k}` }; }),
  h('two', 'lcm', (r) => { const c = r.pick([4, 6, 8, 9, 10, 12]); const [p, q] = r.pick([[2, 3], [2, 5], [3, 5], [2, 7], [3, 7]]);
    return { text: `최대공약수가 ${c}, 최소공배수가 ${c * p * q}인 두 자연수가 있습니다. 두 수가 모두 ${c}보다 클 때, 두 수의 합을 구하세요.`, answer: num(c * (p + q)), hints: [`두 수를 ${c}×m, ${c}×n이라고 하면 m과 n은 서로소이고, 최소공배수는 ${c}×m×n이에요.`, `m×n = ${p * q}이에요. 두 수가 모두 ${c}보다 크니까 m과 n은 1이 아니에요.`], solution: `m×n = ${c * p * q} ÷ ${c} = ${p * q}\nm, n은 ${p}, ${q}이므로 두 수는 ${c * p}, ${c * q}\n합은 ${c * (p + q)}` }; }),
  h('last2', 'power', (r) => { const a = r.int(9, 40); const b = r.int(9, 40); const x = 3 ** ((a - 1) % 4 + 1) % 10; const y = 7 ** ((b - 1) % 4 + 1) % 10;
    return { text: `3^${a}의 일의 자리 숫자와 7^${b}의 일의 자리 숫자의 합을 구하세요.`, answer: num(x + y), hints: ['3과 7의 거듭제곱의 일의 자리 숫자를 각각 네 개씩 써 보세요.', '3은 3, 9, 7, 1이 반복되고 7은 7, 9, 3, 1이 반복돼요. 지수를 4로 나눈 나머지를 봐요.'], solution: `3^${a}의 일의 자리: ${a} ÷ 4의 나머지가 ${a % 4}이므로 ${x}\n7^${b}의 일의 자리: ${b} ÷ 4의 나머지가 ${b % 4}이므로 ${y}\n합은 ${x + y}` }; }),
  h('factzero', 'factorize', (r) => { const n = r.pick([10, 12, 15, 18, 20, 24, 25, 28, 30]); const f = range(1, n).filter((x) => x % 5 === 0); const v = sum(f.map((x) => (x % 25 ? 1 : 2)));
    return { text: `1부터 ${n}까지의 자연수를 모두 곱하면 끝에 0이 연속해서 몇 개 나오는지 구하세요.`, answer: num(v), hints: ['끝의 0은 2×5 = 10에서 생겨요. 2는 충분히 많으니 5의 개수를 세요.', '5의 배수를 모두 찾아요. 25에는 5가 두 개 있어요.'], solution: `5의 배수: ${f.join(', ')}\n들어 있는 5는 모두 ${v}개이므로 0도 ${v}개` }; }),
  h('three3', 'lcm', (r) => { const t = r.pick([[4, 6, 9], [6, 8, 12], [4, 5, 6], [6, 9, 15], [8, 10, 20], [3, 4, 7], [5, 6, 10], [6, 8, 9]]); const l = t.reduce(lcm); const v = Math.ceil(100 / l) * l;
    return { text: `세 수 ${t.join(', ')}의 공배수 중에서 가장 작은 세 자리 자연수를 구하세요.`, answer: num(v), hints: ['세 수의 최소공배수를 먼저 구해 보세요.', `최소공배수는 ${l}이에요. 100 이상이 될 때까지 배수를 써 보세요.`], solution: `최소공배수는 ${l}\n${l}의 배수 중 100 이상인 가장 작은 수는 ${v}` }; }),
  h('box', 'divisors', (r) => { const ok = r.shuffle([3, 5, 7, 11, 16]).slice(0, 3); const bad = r.pick([4, 6, 9, 10, 25]);
    return { text: '2^3×□의 약수가 8개일 때, 다음 중 □에 들어갈 수 없는 수는 어느 것일까요?', answer: choice(r, `${bad}`, ok.map(String)), hints: ['2^3의 약수는 4개예요. □에 새로운 소수가 하나 들어가면 4×2 = 8개가 돼요.', '□에도 2가 들어 있으면 지수를 합쳐서 생각해야 해요.'], solution: [bad, ...ok].map((x) => `□ = ${x} → ${F(8 * x)}, 약수 ${divisors(8 * x).length}개`).join('\n') }; }),
  h('swap', 'prime', (r) => { const [a, b] = r.pick([[10, 19], [30, 39], [70, 79], [10, 39], [30, 79]]); const s = range(a, b).filter((x) => isPrime(x) && isPrime(10 * (x % 10) + Math.floor(x / 10)));
    return { text: `${a} 이상 ${b} 이하의 소수 중에서, 십의 자리 숫자와 일의 자리 숫자를 서로 바꾸어도 소수인 수를 모두 쓰세요.`, answer: set(s), hints: [`먼저 ${a}부터 ${b}까지의 소수를 모두 찾아요.`, '하나씩 숫자를 바꿔서 소수인지 확인해요. 11은 바꾸어도 11이에요.'], solution: `소수: ${range(a, b).filter(isPrime).join(', ')}\n바꾸어도 소수인 수: ${s.join(', ')}` }; }),
  h('coboth', 'gcd', (r) => { const [a, b] = r.pick([[4, 9], [6, 25], [8, 15], [10, 21], [9, 10], [12, 35], [14, 15]]); const n = r.pick([20, 30, 40]); const s = range(1, n).filter((x) => gcd(x, a) === 1 && gcd(x, b) === 1); const q = [...new Set([...ps(a), ...ps(b)])].sort((x, y) => x - y);
    return { text: `${n} 이하의 자연수 중에서 ${a}과(와)도 서로소이고 ${b}과(와)도 서로소인 수는 모두 몇 개인지 구하세요.`, answer: num(s.length), hints: [`두 수의 소인수를 모두 모으면 ${q.join(', ')}이에요.`, '이 소인수들의 배수를 모두 지우고 남은 수를 세요. 1도 넣어요.'], solution: `${q.join(', ')}의 배수를 모두 지우면\n${s.join(', ')}로 ${s.length}개` }; }),
  h('merge', 'power', (r) => { const e = r.shuffle([1, 2, 3, 4, 5]).slice(0, 3); const v = sum(e);
    return { text: `${e.map((x) => 2 ** x).join('×')} = 2^□일 때, □에 알맞은 수를 구하세요.`, answer: num(v), hints: ['각 수를 2의 거듭제곱으로 바꾸어 보세요. 4 = 2^2, 8 = 2^3이에요.', '2가 모두 몇 번 곱해졌는지 세어요.'], solution: `${e.map((x) => `${2 ** x}에는 2가 ${x}개`).join('\n')}\n모두 ${v}개이므로 □ = ${v}` }; }),
  h('truth', 'factorize', (r) => ({ text: '1단원에서 배운 내용으로 옳은 것은 어느 것일까요?', hints: ['틀린 문장은 예를 하나만 찾으면 돼요.', '작은 수 2, 4, 6, 9를 넣어 확인해 보세요.'],
    ...truth(r, ['두 수가 서로소이면 최소공배수는 두 수의 곱과 같다.', '어떤 자연수의 제곱인 수는 약수의 개수가 홀수이다.', '한 수가 다른 수의 배수이면 최대공약수는 작은 수이다.', '두 수의 최소공배수는 최대공약수의 배수이다.'],
      [['수가 클수록 약수의 개수가 많다.', '6의 약수는 4개, 7의 약수는 2개예요.'], ['두 수의 최소공배수는 항상 두 수의 곱이다.', '4와 6의 최소공배수는 12예요.'], ['소인수분해한 식의 지수가 모두 홀수이면 제곱수이다.', '6 = 2×3은 제곱수가 아니에요.'], ['두 소수의 합은 항상 짝수이다.', '2+3 = 5예요.'], ['약수가 4개인 수는 모두 두 소수의 곱이다.', '8 = 2^3도 약수가 4개예요.']]) })),
  h('g3', 'gcd', (r) => { const [n, k] = r.pick([[72, 24], [60, 12], [90, 18], [84, 21], [96, 16], [54, 9], [80, 20]]); let v = 100; while (gcd(v, n) !== k) v++;
    return { text: `${n}과(와)의 최대공약수가 ${k}인 자연수 중에서 가장 작은 세 자리 수를 구하세요.`, answer: num(v), hints: [`100보다 크거나 같은 ${k}의 배수를 작은 것부터 써 보세요.`, `${n} = ${k}×${n / k}이에요. ${k}×□에서 □와 ${n / k}이(가) 서로소인지 확인해요.`], solution: `${range(1, 20).map((x) => x * k).filter((x) => x >= 100 && x <= v).map((x) => `${x} → ${n}과(와)의 최대공약수 ${gcd(x, n)}`).join('\n')}\n답은 ${v}` }; }),
];
