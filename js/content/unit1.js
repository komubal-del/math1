// 1단원 소인수분해 — 성취기준 [9수01-01], [9수01-02]
// 최대공약수·최소공배수의 활용 문장제는 교육과정에서 다루지 않으므로 넣지 않는다.
import { divisors, factor, fmtFactors, fmtPow, gcd, isPrime, lcm, value } from '../engine/nt.js';

const num = (v, extra) => ({ kind: 'num', value: v, ...extra });
const set = (values) => ({ kind: 'set', values });
const fac = (n) => ({ kind: 'factor', n });
const choice = (r, right, wrongs) => {
  const options = r.shuffle([right, ...wrongs]);
  return { kind: 'choice', options, index: options.indexOf(right) };
};
const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const primes = range(2, 200).filter(isPrime);
const F = (n) => fmtFactors(factor(n));
const nDiv = (fs) => fs.reduce((a, [, e]) => a * (e + 1), 1);
const divSteps = (n) => {
  const s = [];
  for (const [p, e] of factor(n)) for (let i = 0; i < e; i++) { s.push(`${n} ÷ ${p} = ${n / p}`); n /= p; }
  return s.join('\n');
};
const trickyComposites = [9, 15, 21, 25, 27, 33, 35, 39, 49, 51, 57, 63, 65, 69, 77, 81, 85, 87, 91, 93];
const twoPrimes = (r, pool = [2, 3, 5, 7]) => r.shuffle(pool).slice(0, 2).sort((a, b) => a - b);
const pool = (lo, hi, ok) => range(lo, hi).filter(ok);
const small = (n, p) => factor(n).every(([q]) => q <= p);
const mixed = pool(12, 100, (n) => factor(n).length >= 2 && small(n, 13) && factor(n).some(([, e]) => e > 1));
const larger = pool(108, 600, (n) => factor(n).length >= 2 && small(n, 11) && factor(n).reduce((a, [, e]) => a + e, 0) >= 4);
const notSquare = pool(12, 300, (n) => small(n, 11) && factor(n).some(([, e]) => e > 1) && factor(n).some(([, e]) => e % 2));
const oddPart = (n) => factor(n).filter(([, e]) => e % 2).reduce((a, [p]) => a * p, 1);
const pairs = [];
for (const a of range(12, 120)) for (const b of range(a + 1, 120)) {
  const g = gcd(a, b);
  if (g >= 6 && g < a && small(a, 7) && small(b, 7) && lcm(a, b) <= 400) pairs.push([a, b]);
}
const triples = [];
for (const g of [4, 6, 10, 12]) for (const [a, b, c] of [[2, 3, 5], [3, 4, 5], [2, 5, 9], [3, 5, 6], [4, 6, 9]]) triples.push([g * a, g * b, g * c]);

export default {
  id: 'u1', title: '소인수분해',
  topics: [
    {
      id: 'prime', title: '소수와 합성수', ebs: '중1 수학 소수와 합성수',
      concept: {
        lines: ['**소수**는 1보다 큰 자연수 중에서 약수가 1과 자기 자신, 딱 2개인 수예요. 예: 2, 3, 5, 7, 11',
          '**합성수**는 1보다 큰 자연수 중에서 소수가 아닌 수예요. 약수가 3개 이상이에요.',
          '**1은 소수도 합성수도 아니에요.** 약수가 1개뿐이거든요.'],
        example: { q: '51은 소수일까요?', steps: ['2로 나누어떨어지지 않아요.', '3으로 나누면 51 ÷ 3 = 17로 나누어떨어져요.', '약수가 1, 3, 17, 51이므로 합성수예요.'] },
        trap: '짝수가 아니라고 모두 소수는 아니에요. 51, 57, 91은 자주 속는 합성수예요.',
      },
      gens: [
        { id: 'prime.pick', level: 1, make(r) {
          const wantPrime = r.next() < 0.6;
          const ps = r.shuffle(primes.filter((p) => p > 10 && p < 98));
          const cs = r.shuffle(trickyComposites);
          const right = wantPrime ? ps[0] : cs[0];
          const wrongs = wantPrime ? cs.slice(0, 3) : [1, ...ps.slice(0, 2)];
          return { text: `다음 중 ${wantPrime ? '소수' : '합성수'}는 어느 것일까요?`,
            answer: choice(r, `${right}`, wrongs.map(String)),
            hints: ['각 수를 2, 3, 5, 7로 차례로 나누어 보세요.', wantPrime ? '1과 자기 자신 말고 다른 약수가 있으면 소수가 아니에요.' : '1은 약수가 1개뿐이라 소수도 합성수도 아니에요. 나머지 수 중 약수가 3개 이상인 것을 찾아요.'],
            solution: wantPrime ? `${right}의 약수는 1과 ${right}뿐이라 소수예요.\n${wrongs.map((c) => `${c} = ${F(c)}`).join('\n')}` : `${right} = ${F(right)}이므로 합성수예요.\n1은 소수도 합성수도 아니고, 나머지는 소수예요.` };
        } },
        { id: 'prime.divs', level: 1, make(r) {
          const n = r.pick(pool(12, 50, (x) => divisors(x).length >= 4 && divisors(x).length <= 8));
          return { text: `${n}의 약수를 모두 쓰세요.`, answer: set(divisors(n)),
            hints: [`곱해서 ${n}이 되는 두 수를 짝지어 보세요. 1×${n}부터 시작해요.`, `약수는 모두 ${divisors(n).length}개예요.`],
            solution: `${divisors(n).filter((d) => d * d <= n).map((d) => `${d}×${n / d} = ${n}`).join('\n')}\n약수: ${divisors(n).join(', ')}` };
        } },
        { id: 'prime.range', level: 2, make(r) {
          const a = r.pick([10, 20, 30, 40, 50, 60, 70, 80]);
          const ps = range(a, a + 15).filter(isPrime);
          return { text: `${a} 이상 ${a + 15} 이하의 자연수 중에서 소수를 모두 쓰세요.`, answer: set(ps),
            hints: ['짝수와 일의 자리가 5인 수를 먼저 지워 보세요.', '남은 수 중에서 3의 배수와 7의 배수를 지워 보세요.'],
            solution: `2, 3, 5, 7의 배수를 지우면 남는 수는 ${ps.join(', ')}이에요.` };
        } },
        { id: 'prime.true', level: 2, make(r) {
          const right = r.pick(['1은 소수도 합성수도 아니다.', '소수 중에는 짝수가 있다.', '소수의 약수는 항상 2개이다.', '가장 작은 합성수는 4이다.', '합성수의 약수는 3개 이상이다.']);
          const bad = [['모든 소수는 홀수이다.', '2는 짝수인 소수예요.'], ['가장 작은 소수는 1이다.', '가장 작은 소수는 2예요.'], ['모든 자연수는 소수이거나 합성수이다.', '1은 소수도 합성수도 아니에요.'], ['합성수는 모두 짝수이다.', '9는 홀수인 합성수예요.'], ['두 소수의 곱은 소수이다.', '2×3 = 6은 합성수예요.'], ['일의 자리가 3인 수는 모두 소수이다.', '33 = 3×11은 합성수예요.']];
          const w = r.shuffle(bad).slice(0, 3);
          return { text: '다음 중 옳은 것은 어느 것일까요?', answer: choice(r, right, w.map((x) => x[0])),
            hints: ['각 문장이 틀렸다고 말할 수 있는 예를 하나씩 찾아보세요.', '1, 2, 4, 9를 넣어서 확인해 보세요.'],
            solution: `${w.map((x) => `✗ ${x[0]} ${x[1]}`).join('\n')}\n○ ${right}` };
        } },
        { id: 'prime.sum', level: 3, make(r) {
          const p = r.pick(primes.filter((x) => x > 5 && x < 80));
          return { text: `두 소수의 합이 ${p + 2}입니다. 이 두 소수의 곱을 구하세요.`, answer: num(2 * p),
            hints: [`${p + 2}는 홀수예요. 두 수의 합이 홀수이려면 하나는 짝수, 하나는 홀수여야 해요.`, '짝수인 소수는 하나뿐이에요.'],
            solution: `합이 홀수이므로 한 소수는 짝수인 2예요.\n다른 소수는 ${p + 2} - 2 = ${p}\n곱은 2×${p} = ${2 * p}` };
        } },
        { id: 'prime.next', level: 3, make(r) {
          const n = r.pick([24, 32, 48, 54, 62, 74, 84, 90, 102, 114, 132]);
          const p = primes.find((x) => x > n);
          return { text: `${n}보다 큰 자연수 중에서 가장 작은 소수를 구하세요.`, answer: num(p),
            hints: ['바로 다음 홀수부터 하나씩 확인해 보세요.', '3, 5, 7, 11로 나누어떨어지는지 살펴보세요.'],
            solution: `${range(n + 1, p - 1).filter((x) => x % 2).map((x) => `${x} = ${F(x)}`).join('\n')}\n${p}은(는) 소수예요.` };
        } },
      ],
    },
    {
      id: 'power', title: '거듭제곱', ebs: '중1 수학 거듭제곱',
      concept: {
        lines: ['같은 수를 여러 번 곱한 것을 간단히 나타낸 것이 **거듭제곱**이에요. 2×2×2 = 2^3',
          '2^3에서 곱하는 수 2가 **밑**, 곱한 횟수 3이 **지수**예요.', '2^1은 2와 같아요. 지수 1은 보통 쓰지 않아요.'],
        example: { q: '3×3×5×5×5를 거듭제곱으로 나타내세요.', steps: ['3을 2번 곱했으니 3^2', '5를 3번 곱했으니 5^3', '따라서 3^2×5^3'] },
        trap: '2^3은 2×3 = 6이 아니라 2×2×2 = 8이에요.',
      },
      gens: [
        { id: 'power.value', level: 1, make(r) {
          const [b, e] = r.pick([[2, 3], [2, 4], [2, 5], [2, 6], [3, 3], [3, 4], [5, 3], [10, 3], [10, 4], [4, 3], [6, 2], [7, 2]]);
          return { text: `${b}^${e}의 값을 구하세요.`, answer: num(b ** e),
            hints: [`${b}을(를) ${e}번 곱한다는 뜻이에요.`, `${Array(e).fill(b).join('×')}을 앞에서부터 계산해 보세요.`],
            solution: `${b}^${e} = ${Array(e).fill(b).join('×')} = ${b ** e}` };
        } },
        { id: 'power.parts', level: 1, make(r) {
          const b = r.pick([2, 3, 5, 7, 11]); const e = r.pick([3, 4, 6, 8, 9]); const base = r.next() < 0.5;
          return { text: `${b}^${e}에서 ${base ? '밑을' : '지수를'} 쓰세요.`, answer: num(base ? b : e),
            hints: ['밑은 곱하는 수, 지수는 곱한 횟수예요.', '아래에 크게 쓴 수가 밑, 오른쪽 위에 작게 쓴 수가 지수예요.'],
            solution: `${b}^${e}은 ${b}을(를) ${e}번 곱한 것이에요.\n밑은 ${b}, 지수는 ${e}` };
        } },
        { id: 'power.write', level: 2, make(r) {
          const [p, q] = twoPrimes(r); const a = r.int(2, 4); const b = r.int(2, 3);
          return { text: `다음을 거듭제곱을 써서 나타내세요.\n${r.shuffle([...Array(a).fill(p), ...Array(b).fill(q)]).join('×')}`, answer: fac(p ** a * q ** b),
            hints: ['곱하는 순서는 바꿔도 되니까 같은 수끼리 모아 보세요.', `${p}이(가) 몇 번, ${q}이(가) 몇 번 나오는지 세어 보세요.`],
            solution: `${p}이(가) ${a}번, ${q}이(가) ${b}번 → ${p}^${a}×${q}^${b}` };
        } },
        { id: 'power.exp', level: 2, make(r) {
          const [b, e] = r.pick([[2, 4], [2, 5], [2, 6], [2, 7], [3, 3], [3, 4], [3, 5], [5, 3], [5, 4], [7, 3], [10, 6]]);
          return { text: `${b}^□ = ${b ** e}일 때, □에 알맞은 수를 구하세요.`, answer: num(e),
            hints: [`${b ** e}을(를) ${b}(으)로 계속 나누어 보세요.`, '1이 될 때까지 나눈 횟수가 지수예요.'],
            solution: `${b ** e} = ${Array(e).fill(b).join('×')}이므로 □ = ${e}` };
        } },
        { id: 'power.last', level: 3, make(r) {
          const b = r.pick([2, 3, 7, 8]); const n = r.int(10, 50);
          const cyc = [1, 2, 3, 4].map((k) => b ** k % 10); const rest = n % 4;
          return { text: `${b}^${n}의 일의 자리 숫자를 구하세요.`, answer: num(cyc[(n - 1) % 4]),
            hints: [`${b}^1, ${b}^2, ${b}^3, …의 일의 자리 숫자만 차례로 써 보세요.`, '일의 자리 숫자 4개가 반복돼요. 지수를 4로 나눈 나머지를 보세요.'],
            solution: `일의 자리는 ${cyc.join(', ')}이(가) 반복돼요.\n${n} ÷ 4 = ${Math.floor(n / 4)} … ${rest}\n${rest ? `${rest}번째` : '나누어떨어지므로 4번째'} 숫자인 ${cyc[(n - 1) % 4]}` };
        } },
        { id: 'power.split', level: 3, make(r) {
          const m = r.pick([10, 12, 15, 20, 30]); const h = r.int(2, 4); const e = (60 / m) * h;
          return { text: `세포 1개가 ${m}분마다 2개로 나누어집니다. ${h}시간 뒤 세포의 수를 2^□개라고 할 때, □에 알맞은 수를 구하세요.`, answer: num(e),
            hints: [`${m}분 뒤 2개, ${2 * m}분 뒤 2×2개예요. 한 번 나누어질 때마다 2를 한 번 더 곱해요.`, `${h}시간은 ${60 * h}분이에요. ${m}분이 몇 번 들어갈까요?`],
            solution: `${60 * h} ÷ ${m} = ${e}번 나누어지므로 2^${e}개` };
        } },
      ],
    },
    {
      id: 'factorize', title: '소인수분해', ebs: '중1 수학 소인수분해',
      concept: {
        lines: ['약수 중에서 소수인 것을 **소인수**라고 해요. 12의 소인수는 2와 3이에요.',
          '자연수를 소인수들만의 곱으로 나타내는 것이 **소인수분해**예요. 12 = 2^2×3',
          '곱하는 순서를 생각하지 않으면, 소인수분해 결과는 하나뿐이에요.'],
        example: { q: '60을 소인수분해하세요.', steps: ['60 ÷ 2 = 30, 30 ÷ 2 = 15', '15 ÷ 3 = 5 (5는 소수이므로 끝)', '60 = 2×2×3×5 = 2^2×3×5'] },
        trap: '60 = 4×15는 소인수분해가 아니에요. 4와 15는 소수가 아니니까요.',
      },
      gens: [
        { id: 'factorize.small', level: 1, make(r) {
          const n = r.pick(mixed);
          return { text: `${n}을(를) 소인수분해하세요.`, answer: fac(n),
            hints: ['나누어떨어지는 가장 작은 소수부터 나누어 보세요.', `먼저 ${n} ÷ ${factor(n)[0][0]} = ${n / factor(n)[0][0]}. 이어서 계속 나누어 보세요.`],
            solution: `${divSteps(n)}\n${n} = ${F(n)}` };
        } },
        { id: 'factorize.primes', level: 1, make(r) {
          const n = r.pick(mixed);
          return { text: `${n}의 소인수를 모두 쓰세요.`, answer: set(factor(n).map(([p]) => p)),
            hints: ['소인수는 약수이면서 소수인 수예요.', `${n}을(를) 소인수분해한 다음 밑만 살펴보세요.`],
            solution: `${n} = ${F(n)}\n소인수는 ${factor(n).map(([p]) => p).join(', ')}` };
        } },
        { id: 'factorize.big', level: 2, make(r) {
          const n = r.pick(larger);
          return { text: `${n}을(를) 소인수분해하세요.`, answer: fac(n),
            hints: ['2로 더 이상 나누어지지 않을 때까지 나누고, 그다음 3, 5, 7로 넘어가요.', `소인수는 ${factor(n).map(([p]) => p).join(', ')}이에요. 각각 몇 번 나누어지는지 세어 보세요.`],
            solution: `${divSteps(n)}\n${n} = ${F(n)}` };
        } },
        { id: 'factorize.exp', level: 2, make(r) {
          const a = r.int(2, 5); const b = r.int(1, 3); const q = r.pick([3, 5]); const n = 2 ** a * q ** b;
          return { text: `${n} = 2^a×${q}^b일 때, a+b의 값을 구하세요. (a, b는 자연수)`, answer: num(a + b),
            hints: [`${n}을(를) 소인수분해해 보세요.`, 'a는 2를 곱한 횟수예요. 지수 1은 생략되어 있을 수 있어요.'],
            solution: `${n} = ${F(n)}이므로 a = ${a}, b = ${b}\na+b = ${a + b}` };
        } },
        ...[['mul', '에 자연수를 곱하여', '곱할'], ['div', '을(를) 자연수로 나누어', '나눌']].map(([k, how, verb]) => ({ id: `factorize.sq${k}`, level: 3, make(r) {
          const n = r.pick(notSquare); const v = oddPart(n); const op = k === 'mul' ? '×' : '÷'; const m = k === 'mul' ? n * v : n / v;
          return { text: `${n}${how} 어떤 자연수의 제곱이 되게 하려고 합니다. ${verb} 수 있는 가장 작은 자연수를 구하세요.`, answer: num(v),
            hints: ['어떤 자연수의 제곱인 수는 소인수분해했을 때 지수가 모두 짝수예요.', `${n} = ${F(n)}이에요. 지수가 홀수인 소인수를 찾아보세요.`],
            solution: `${n} = ${F(n)}\n지수가 홀수인 소인수는 ${factor(n).filter(([, e]) => e % 2).map(([p]) => p).join(', ')}이므로 답은 ${v}\n확인: ${n}${op}${v} = ${m} = ${Math.sqrt(m)}^2` };
        } })),
      ],
    },
    {
      id: 'divisors', title: '소인수분해로 약수 구하기', ebs: '중1 수학 소인수분해 약수의 개수',
      concept: {
        lines: ['2^2×3의 약수는 (2^2의 약수)와 (3의 약수)를 하나씩 골라 곱한 수예요.',
          '2^2의 약수는 1, 2, 4로 3개, 3의 약수는 1, 3으로 2개니까 약수는 3×2 = 6개예요.',
          '그래서 약수의 개수는 **각 지수에 1을 더해서 모두 곱하면** 돼요.'],
        example: { q: '2^3×5^2의 약수는 몇 개일까요?', steps: ['2의 지수 3 → 3+1 = 4', '5의 지수 2 → 2+1 = 3', '4×3 = 12개'] },
        trap: '지수끼리 그냥 곱하면 안 돼요. 1(하나도 안 곱한 경우)도 세야 해서 1을 더해요.',
      },
      gens: [
        { id: 'divisors.which', level: 1, make(r) {
          const [p, q] = twoPrimes(r); const a = r.int(2, 3); const b = r.int(1, 2);
          const f = (x, y) => fmtFactors([[p, x], [q, y]]);
          const right = f(r.int(1, a), r.int(1, b));
          return { text: `다음 중 ${f(a, b)}의 약수는 어느 것일까요?`, answer: choice(r, right, [f(a + 1, b), f(a, b + 1), f(a + 1, b + 1)]),
            hints: ['약수의 각 소인수 지수는 원래 수의 지수보다 클 수 없어요.', `${p}의 지수는 ${a} 이하, ${q}의 지수는 ${b} 이하여야 해요.`],
            solution: `${p}의 지수가 ${a} 이하이고 ${q}의 지수가 ${b} 이하인 것은 ${right}예요.` };
        } },
        { id: 'divisors.count', level: 1, make(r) {
          const [p, q] = twoPrimes(r); const fs = [[p, r.int(1, 4)], [q, r.int(1, 3)]];
          return { text: `${fmtFactors(fs)}의 약수의 개수를 구하세요.`, answer: num(nDiv(fs)),
            hints: ['각 지수에 1을 더해 보세요. 지수가 안 보이면 1이에요.', `(${fs[0][1]}+1)×(${fs[1][1]}+1)을 계산해 보세요.`],
            solution: `(${fs[0][1]}+1)×(${fs[1][1]}+1) = ${nDiv(fs)}개` };
        } },
        { id: 'divisors.countn', level: 2, make(r) {
          const n = r.pick(pool(36, 400, (x) => factor(x).length >= 2 && small(x, 7) && nDiv(factor(x)) >= 8)); const fs = factor(n);
          return { text: `${n}의 약수의 개수를 구하세요.`, answer: num(nDiv(fs)),
            hints: ['먼저 소인수분해해 보세요.', `${n} = ${F(n)}이에요. 각 지수에 1을 더해서 곱해요.`],
            solution: `${n} = ${F(n)}\n${fs.map(([, e]) => `(${e}+1)`).join('×')} = ${nDiv(fs)}개` };
        } },
        { id: 'divisors.list', level: 2, make(r) {
          const n = r.pick([12, 18, 20, 28, 44, 45, 50, 52, 63, 75, 24, 40, 54, 56]);
          return { text: `소인수분해를 이용하여 ${F(n)}의 약수를 모두 구하세요.`, answer: set(divisors(n)),
            hints: ['한 소인수의 거듭제곱을 가로에, 다른 소인수의 거듭제곱을 세로에 써서 곱셈표를 만들어 보세요. 1도 꼭 넣어요.', `약수는 모두 ${divisors(n).length}개예요.`],
            solution: `${factor(n).map(([p, e]) => `${fmtPow([p, e])}의 약수: ${range(0, e).map((i) => p ** i).join(', ')}`).join('\n')}\n하나씩 골라 곱하면 ${divisors(n).join(', ')}` };
        } },
        { id: 'divisors.unknown', level: 3, make(r) {
          const q = r.pick([3, 5, 7]); const b = r.int(1, 3); const a = r.int(2, 6); const k = (a + 1) * (b + 1);
          return { text: `2^□×${fmtPow([q, b])}의 약수가 ${k}개일 때, □에 알맞은 자연수를 구하세요.`, answer: num(a),
            hints: [`(□+1)×(${b}+1) = ${k}이에요.`, `${k} ÷ ${b + 1}은 얼마일까요? 거기서 1을 빼요.`],
            solution: `(□+1)×${b + 1} = ${k}\n□+1 = ${a + 1}, □ = ${a}` };
        } },
        { id: 'divisors.most', level: 3, make(r) {
          const cand = r.shuffle([[[2, 3], [3, 1]], [[2, 2], [5, 2]], [[2, 5]], [[3, 2], [5, 1]], [[2, 1], [3, 1], [5, 1], [7, 1]], [[2, 4], [7, 1]], [[2, 2], [3, 1], [5, 1]], [[3, 6]]]);
          const best = cand.reduce((m, f) => (nDiv(f) > nDiv(m) ? f : m), cand[0]);
          const rest = cand.filter((f) => nDiv(f) < nDiv(best));
          const others = rest.slice(0, 3); const target = r.next() < 0.5 ? best : [[2, 2], [3, 1], [5, 1]];
          const wr = target === best ? others : rest.filter((f) => nDiv(f) < 12).slice(0, 3);
          const all = [target, ...wr];
          return { text: '다음 중 약수의 개수가 가장 많은 수는 어느 것일까요?', answer: choice(r, fmtFactors(target), wr.map(fmtFactors)),
            hints: ['수가 크다고 약수가 많은 것은 아니에요. 지수를 보세요.', '각각 (지수+1)을 모두 곱해서 비교해 보세요.'],
            solution: all.map((f) => `${fmtFactors(f)} → ${nDiv(f)}개`).join('\n') };
        } },
      ],
    },
    {
      id: 'gcd', title: '최대공약수와 서로소', ebs: '중1 수학 최대공약수',
      concept: {
        lines: ['공통인 약수 중 가장 큰 수가 **최대공약수**예요. 최대공약수가 1인 두 자연수를 **서로소**라고 해요.',
          '소인수분해로 구할 때는 **공통인 소인수만** 고르고, 지수는 **작거나 같은 것**을 택해요.',
          '공약수는 모두 최대공약수의 약수예요.'],
        example: { q: '2^3×3과 2^2×3^2×5의 최대공약수는?', steps: ['공통인 소인수는 2와 3 (5는 한쪽에만 있어요)', '2의 지수는 3과 2 중 작은 2, 3의 지수는 1과 2 중 작은 1', '2^2×3 = 12'] },
        trap: '서로소인 두 수가 꼭 소수일 필요는 없어요. 8과 9는 둘 다 합성수지만 서로소예요.',
      },
      gens: [
        { id: 'gcd.coprime', level: 1, make(r) {
          const good = r.pick([[8, 9], [15, 28], [14, 25], [16, 27], [21, 40], [9, 20], [12, 35], [10, 21]]);
          const bad = r.shuffle([[12, 21], [14, 35], [15, 39], [22, 33], [9, 51], [26, 39], [10, 45], [21, 49], [34, 51], [18, 27]]).slice(0, 3);
          return { text: '다음 중 두 수가 서로소인 것은 어느 것일까요?', answer: choice(r, good.join(', '), bad.map((b) => b.join(', '))),
            hints: ['서로소는 최대공약수가 1인 두 자연수예요.', '두 수를 모두 나눌 수 있는 소수(2, 3, 5, 7, 11, 13, 17)가 있는지 찾아보세요.'],
            solution: `${bad.map((b) => `${b.join(', ')} → 최대공약수 ${gcd(...b)}`).join('\n')}\n${good.join(', ')} → 최대공약수 1이므로 서로소` };
        } },
        { id: 'gcd.forms', level: 1, make(r) {
          const q = r.pick([3, 5]); const A = [[2, r.int(1, 3)], [q, r.int(1, 2)]]; const B = [[2, r.int(1, 3)], [q, r.int(1, 2)], [7, 1]];
          const g = gcd(value(A), value(B));
          return { text: `두 수 ${fmtFactors(A)}과 ${fmtFactors(B)}의 최대공약수를 구하세요.`, answer: num(g, { allowExpr: true }),
            hints: ['두 수에 모두 들어 있는 소인수만 골라 보세요.', '공통인 소인수의 지수는 작거나 같은 쪽을 골라요.'],
            solution: `공통인 소인수 2, ${q}에서 작거나 같은 지수를 고르면\n${F(g)}${factor(g).length > 1 || factor(g)[0][1] > 1 ? ` = ${g}` : ''}` };
        } },
        { id: 'gcd.nums', level: 2, make(r) {
          const [a, b] = r.pick(pairs); const g = gcd(a, b);
          return { text: `${a}, ${b}의 최대공약수를 구하세요.`, answer: num(g, { allowExpr: true }),
            hints: ['두 수를 각각 소인수분해해 보세요.', `${a} = ${F(a)}, ${b} = ${F(b)}이에요. 공통인 소인수를 찾아요.`],
            solution: `${a} = ${F(a)}\n${b} = ${F(b)}\n최대공약수: ${F(g)} = ${g}` };
        } },
        { id: 'gcd.common', level: 2, make(r) {
          const [a, b] = r.pick(pairs); const g = gcd(a, b);
          return { text: `${a}, ${b}의 공약수는 모두 몇 개인지 구하세요.`, answer: num(divisors(g).length),
            hints: ['공약수는 최대공약수의 약수예요. 최대공약수부터 구해 보세요.', `최대공약수는 ${g}이에요. ${g}의 약수는 몇 개일까요?`],
            solution: `최대공약수는 ${g} = ${F(g)}\n${g}의 약수는 ${divisors(g).join(', ')}로 ${divisors(g).length}개` };
        } },
        { id: 'gcd.three', level: 3, make(r) {
          const t = r.pick(triples); const g = t.reduce(gcd);
          return { text: `세 수 ${t.join(', ')}의 최대공약수를 구하세요.`, answer: num(g, { allowExpr: true }),
            hints: ['세 수를 각각 소인수분해해 보세요.', '세 수 모두에 들어 있는 소인수만 골라야 해요. 두 수에만 있는 것은 안 돼요.'],
            solution: `${t.map((x) => `${x} = ${F(x)}`).join('\n')}\n최대공약수: ${g}` };
        } },
        { id: 'gcd.phi', level: 3, make(r) {
          const n = r.pick([10, 12, 14, 15, 18, 20, 21, 24]); const s = range(1, n).filter((x) => gcd(x, n) === 1);
          return { text: `${n} 이하의 자연수 중에서 ${n}과(와) 서로소인 수는 모두 몇 개인지 구하세요.`, answer: num(s.length),
            hints: [`${n}의 소인수는 ${factor(n).map(([p]) => p).join(', ')}이에요. 이 수들의 배수를 지워 보세요.`, '1은 모든 자연수와 서로소예요. 빠뜨리지 마세요.'],
            solution: `${factor(n).map(([p]) => `${p}의 배수`).join('와 ')}를 지우면\n${s.join(', ')}로 ${s.length}개` };
        } },
      ],
    },
    {
      id: 'lcm', title: '최소공배수', ebs: '중1 수학 최소공배수',
      concept: {
        lines: ['공통인 배수 중 가장 작은 수가 **최소공배수**예요. 공배수는 모두 최소공배수의 배수예요.',
          '소인수분해로 구할 때는 **나오는 소인수를 모두** 고르고, 지수는 **크거나 같은 것**을 택해요.',
          '최대공약수는 "공통만, 작은 지수", 최소공배수는 "전부, 큰 지수"로 비교해 두세요.'],
        example: { q: '2^3×3과 2^2×3^2×5의 최소공배수는?', steps: ['나오는 소인수는 2, 3, 5', '2의 지수는 큰 3, 3의 지수는 큰 2, 5는 한쪽에만 있어도 넣기', '2^3×3^2×5 = 360'] },
        trap: '한쪽에만 있는 소인수를 빠뜨리기 쉬워요.',
      },
      gens: [
        { id: 'lcm.forms', level: 1, make(r) {
          const q = r.pick([3, 5]); const A = [[2, r.int(1, 3)], [q, r.int(1, 2)]]; const B = [[2, r.int(1, 3)], [q, r.int(1, 2)], [7, 1]];
          const l = lcm(value(A), value(B));
          return { text: `두 수 ${fmtFactors(A)}과 ${fmtFactors(B)}의 최소공배수를 소인수의 곱으로 나타내세요.`, answer: fac(l),
            hints: ['어느 한쪽에라도 나오는 소인수는 모두 써요.', '같은 소인수의 지수는 크거나 같은 쪽을 골라요.'],
            solution: `소인수 2, ${q}, 7을 모두 쓰고 크거나 같은 지수를 고르면\n${F(l)}` };
        } },
        { id: 'lcm.multiple', level: 1, make(r) {
          const l = r.pick([12, 15, 18, 20, 24, 28, 30, 36]); const k = r.int(3, 6);
          return { text: `어떤 두 자연수의 최소공배수가 ${l}입니다. 이 두 수의 공배수를 작은 것부터 쓸 때 ${k}번째 수를 구하세요.`, answer: num(l * k),
            hints: ['공배수는 최소공배수의 배수예요.', `${l}, ${l * 2}, …로 이어져요.`],
            solution: `공배수는 ${l}의 배수이므로 ${k}번째 수는 ${l}×${k} = ${l * k}` };
        } },
        { id: 'lcm.nums', level: 2, make(r) {
          const [a, b] = r.pick(pairs); const l = lcm(a, b);
          return { text: `${a}, ${b}의 최소공배수를 구하세요.`, answer: num(l, { allowExpr: true }),
            hints: ['두 수를 각각 소인수분해해 보세요.', `${a} = ${F(a)}, ${b} = ${F(b)}이에요. 소인수마다 큰 지수를 골라요.`],
            solution: `${a} = ${F(a)}\n${b} = ${F(b)}\n최소공배수: ${F(l)} = ${l}` };
        } },
        { id: 'lcm.exps', level: 2, make(r) {
          const q = r.pick([3, 5, 7]); const big = r.int(3, 5); const a = r.int(2, big - 1); const lo = r.int(2, 3); const b = r.int(lo + 1, 5);
          return { text: `두 수 2^a×${q}^${lo}과 2^${big}×${q}^b의 최대공약수가 2^${a}×${q}^${lo}, 최소공배수가 2^${big}×${q}^${b}일 때, a+b의 값을 구하세요. (a, b는 자연수)`, answer: num(a + b),
            hints: ['최대공약수에는 작은 지수, 최소공배수에는 큰 지수가 와요.', `2의 지수는 a와 ${big}, ${q}의 지수는 ${lo}와 b예요. 하나씩 비교해 보세요.`],
            solution: `최대공약수에서 2의 지수: 작은 쪽이 ${a}이므로 a = ${a}\n최소공배수에서 ${q}의 지수: 큰 쪽이 ${b}이므로 b = ${b}\na+b = ${a + b}` };
        } },
        { id: 'lcm.three', level: 3, make(r) {
          const t = r.pick([[12, 18, 30], [8, 12, 20], [10, 12, 15], [9, 12, 18], [6, 14, 21], [12, 15, 20], [16, 24, 36], [10, 14, 35], [18, 24, 27], [15, 18, 20]]); const l = t.reduce(lcm);
          return { text: `세 수 ${t.join(', ')}의 최소공배수를 구하세요.`, answer: num(l, { allowExpr: true }),
            hints: ['세 수를 각각 소인수분해해 보세요.', '한 수에만 나오는 소인수도 넣고, 지수는 가장 큰 것을 골라요.'],
            solution: `${t.map((x) => `${x} = ${F(x)}`).join('\n')}\n최소공배수: ${F(l)} = ${l}` };
        } },
        { id: 'lcm.product', level: 3, make(r) {
          const [a, b] = r.pick(pairs); const g = gcd(a, b); const l = lcm(a, b);
          return { text: `두 자연수의 최대공약수가 ${g}, 최소공배수가 ${l}입니다. 한 수가 ${a}일 때, 다른 수를 구하세요.`, answer: num(b),
            hints: [`두 수를 ${g}×m, ${g}×n (m, n은 서로소)으로 놓으면 최소공배수는 ${g}×m×n이에요.`, `${a} = ${g}×${a / g}, ${l} = ${g}×${l / g}이에요. n은 얼마일까요?`],
            solution: `${a} = ${g}×${a / g}\n${l} = ${g}×${a / g}×n이므로 n = ${b / g}\n다른 수는 ${g}×${b / g} = ${b}` };
        } },
      ],
    },
  ],
};
export { num, set, fac, choice, range, primes, F, nDiv, small, pool, pairs };
