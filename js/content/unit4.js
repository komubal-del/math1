// 4단원 좌표평면과 그래프 — 성취기준 [9수02-05], [9수02-06], [9수02-07]
// '함수', '기울기', '대칭이동'이라는 말은 아직 배우지 않으므로 쓰지 않는다.
import * as D from './draw.js';
import { poly } from '../engine/poly.js';
import { josa } from '../engine/josa.js';

const num = (v, extra) => ({ kind: 'num', value: v, ...extra });
const set = (values) => ({ kind: 'set', values });
const pt = (a, b) => ({ kind: 'point', value: [a, b] });
const choice = (r, right, wrongs) => { const options = r.shuffle([right, ...wrongs]); return { kind: 'choice', options, index: options.indexOf(right) }; };
const range = (a, b) => Array.from({ length: Math.max(0, b - a + 1) }, (_, i) => a + i);
const sum = (l) => l.reduce((a, b) => a + b, 0);
const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
const frac = (n, d = 1) => { const k = (gcd(n, d) || 1) * (d < 0 ? -1 : 1); return d / k === 1 ? `${n / k + 0}` : `${n / k}/${d / k}`; }; // 기약분수 글자
const par = (v) => (String(v).startsWith('-') ? `(${v})` : `${v}`); // 음수는 괄호
const P = (a, b) => `(${a}, ${b})`;
const ax = (a) => poly([[a, 'x']]); // 정비례 식의 오른쪽
const inv = (a) => `${a}/x`; // 반비례 식의 오른쪽
const Y = (value) => ({ kind: 'expr', prefix: 'y =', value, vars: ['x'] });
const cross = (...ls) => ls.reduce((a, l) => a.flatMap((x) => l.map((y) => [...x, y])), [[]]);
const g = (id, level, make) => ({ id, level, make });
const until = (f, ok) => { for (;;) { const v = f(); if (ok(v)) return v; } };
const quad = (a, b) => (a > 0 ? (b > 0 ? 1 : 4) : b > 0 ? 2 : 3);
const Q4 = ['제1사분면', '제2사분면', '제3사분면', '제4사분면'];
const GA = ['가', '나', '다', '라'];
const nz = (r, m) => r.pick(range(-m, m).filter((x) => x));
const move = (a, b) => [a && `${a < 0 ? '왼쪽' : '오른쪽'}으로 ${Math.abs(a)}칸`, b && `${b < 0 ? '아래' : '위'}로 ${Math.abs(b)}칸`].filter(Boolean).join(', ');
const signText = { 1: '(+, +)', 2: '(-, +)', 3: '(-, -)', 4: '(+, -)' };

// ---------- 그림 ----------
const lab = (a, b) => (b === 0 ? { dx: 0, dy: -10 } : a === 0 ? { dx: 13, dy: 5 } : { dx: a < 0 ? -10 : 10, dy: b < 0 ? 18 : -8 });
const plane = (alt, { points = [], ...o } = {}) => ({ fig: D.plane({ ...o, points: points.map(([a, b, n, p]) => [a, b, n, { ...lab(a, b), ...p }]) }), alt: josa(alt) });
const lineIn = (X, Yy, a, [x0, x1], [y0, y1], o) => { // y = ax를 네모 칸 안에만 그리기
  const hi = Math.min(x1, a > 0 ? y1 / a : y0 / a); const lo = Math.max(x0, a > 0 ? y0 / a : y1 / a); return D.seg([X(lo), Yy(a * lo)], [X(hi), Yy(a * hi)], { cls: 'a', ...o });
};
const hyper = (X, Yy, k, m, o, both = true) => { const c = Math.abs(k) / m; const f = (x) => k / x; return [D.curve(D.trace(X, Yy, f, c, m), { cls: 'a', ...o }), both && D.curve(D.trace(X, Yy, f, -m, -c), { cls: 'a', ...o })]; };
const ptsText = (l) => l.map(([a, b]) => P(a, b)).join(', ');
const graph = (name, x, y, lines, extra = '') => ({ fig: D.graph({ x, y, lines }), alt: josa(`${name}. 가로축은 ${x[2]}, 세로축은 ${y[2]}. ${lines.map(([l, o = {}]) => `${o.name ? `${o.name}: ` : ''}점 ${ptsText(l)}을(를) 차례로 곧은 선으로 이었어요.`).join(' ')}${extra}`) });
const nameAt = (x, y, t, cls) => (X, Yy) => D.text(X(x), Yy(y), t, { size: 15, cls });
// 작은 그래프 모양들 (0~1 칸)
const S = {
  up: [[[0, 0], [1, 0.9]], '곧은 선으로 계속 올라가요'],
  flat: [[[0, 0.6], [1, 0.6]], '처음부터 끝까지 평평해요'],
  down: [[[0, 0.9], [0.9, 0]], '곧은 선으로 계속 내려와서 0이 돼요'],
  upFlat: [[[0, 0], [0.5, 0.8], [1, 0.8]], '올라가다가 평평해져요'],
  downFlat: [[[0, 0.9], [0.5, 0.35], [1, 0.35]], '내려가다가 평평해져요'],
  upFlatDown: [[[0, 0], [0.3, 0.8], [0.65, 0.8], [0.95, 0]], '올라가다가 평평해졌다가 0까지 내려와요'],
  upFlatUp: [[[0, 0], [0.35, 0.42], [0.65, 0.42], [1, 0.9]], '올라가다가 평평해졌다가 다시 올라가요'],
  downFlatUp: [[[0, 0.85], [0.3, 0.42], [0.65, 0.42], [1, 0.85]], '내려가다가 평평해졌다가 다시 올라가요'],
  slowFast: [[[0, 0], [0.6, 0.3], [1, 0.9]], '천천히 올라가다가 한 번 꺾여서 가파르게 올라가요'],
  fastSlow: [[[0, 0], [0.4, 0.6], [1, 0.9]], '가파르게 올라가다가 한 번 꺾여서 천천히 올라가요'],
  wave: [range(0, 48).map((i) => [i / 48, 0.45 - 0.35 * Math.cos((i / 48) * Math.PI * 6)]), '올라갔다 내려오기를 똑같이 되풀이해요'],
  bendDown: [range(0, 24).map((i) => [i / 24, 0.9 * Math.sqrt(i / 24)]), '처음에 빠르게, 갈수록 천천히 올라가는 굽은 선이에요'],
  bendUp: [range(0, 24).map((i) => [i / 24, 0.9 * (i / 24) ** 2]), '처음에 천천히, 갈수록 빠르게 올라가는 굽은 선이에요'],
  hyper: [range(0, 24).map((i) => { const x = 0.12 + 0.86 * (i / 24); return [x, 0.108 / x]; }), '오른쪽으로 갈수록 내려가지만 가로축에 닿지 않는 굽은 선이에요'],
  highUp: [[[0, 0.3], [1, 0.9]], '0보다 높은 곳에서 시작해 곧은 선으로 올라가요'],
};
const mini = (x0, y0, w, h, key, name, xl, yl) => [D.arrow([x0, y0 + h], [x0 + w, y0 + h]), D.arrow([x0, y0 + h], [x0, y0]), D.curve(S[key][0].map(([a, b]) => [x0 + a * (w - 16), y0 + h - b * (h - 12)]), { cls: 'a' }), name && D.text(x0 - 14, y0 + 12, name, { size: 16, cls: 'c' }), D.text(x0 + w, y0 + h + 15, xl, { size: 12, anchor: 'end' }), D.text(x0 + 8, y0 + 4, yl, { size: 12, anchor: 'start' })];
const four = (keys, xl, yl) => ({ fig: D.svg(350, 262, keys.map((k, i) => mini(26 + (i % 2) * 172, 14 + (i >> 1) * 128, 138, 90, k, GA[i], xl, yl))), alt: `네 그래프의 가로축은 ${xl}, 세로축은 ${yl}. ${keys.map((k, i) => `${GA[i]}: ${S[k][1]}.`).join(' ')}` });
const pick4 = (r, key, others) => r.shuffle([key, ...r.shuffle(others.filter((k) => k !== key)).slice(0, 3)]);
const ga = (keys, key) => ({ kind: 'choice', options: [...GA], index: keys.indexOf(key) });
// ㄱ, ㄴ, ㄷ: [문장, 참인지, 이유]
const abc = (r, items) => { const n = ['ㄱ', 'ㄴ', 'ㄷ']; const right = n.filter((_, i) => items[i][1]).join(', '); const all = ['ㄱ', 'ㄴ', 'ㄷ', 'ㄱ, ㄴ', 'ㄱ, ㄷ', 'ㄴ, ㄷ', 'ㄱ, ㄴ, ㄷ'];
  return { list: items.map(([t], i) => `${n[i]}. ${t}`).join('\n'), answer: choice(r, right, r.shuffle(all.filter((x) => x !== right)).slice(0, 3)), solution: items.map(([, ok, why], i) => `${n[i]} ${ok ? '○' : '✗'}: ${why}`).join('\n') }; };

// ---------- 1. 순서쌍과 좌표 ----------
const coord = [
  g('coord.line', 1, (r) => {
    const d = r.pick([2, 2, 3, 4]); const m = { 2: 4, 3: 2, 4: 2 }[d] * d; const v = until(() => [0, 1, 2].map(() => r.int(-m, m)), (l) => l.every((x) => x && x % d) && Math.min(Math.abs(l[0] - l[1]), Math.abs(l[1] - l[2]), Math.abs(l[0] - l[2])) >= 2); const i = r.int(0, 2); const k = v[i]; const N = 'ABC';
    return { text: `수직선에서 점 ${N[i]}의 좌표를 구하세요.`, answer: num(frac(k, d)), fig: D.numline({ min: -m / d, max: m / d, step: 1 / d, points: v.map((x, j) => [x / d, N[j]]) }), alt: josa(`0에서 1까지를 똑같이 ${d}칸으로 나눈 수직선. ${v.map((x, j) => `점 ${N[j]}은(는) 0에서 ${x < 0 ? '왼쪽' : '오른쪽'}으로 ${Math.abs(x)}칸`).join(', ')}.`),
      hints: ['0에서 1까지가 몇 칸으로 나뉘어 있는지 먼저 세어요. 한 칸의 크기를 알 수 있어요.', `한 칸은 1/${d}이에요. 0의 ${k < 0 ? '왼쪽이니 음수' : '오른쪽이니 양수'}예요. 0에서 몇 칸 떨어져 있나요?`], solution: `0에서 1까지 ${d}칸이므로 한 칸은 1/${d}\n점 ${N[i]}은(는) 0에서 ${k < 0 ? '왼쪽' : '오른쪽'}으로 ${Math.abs(k)}칸\n점 ${N[i]}의 좌표는 ${frac(k, d)}` };
  }),
  g('coord.read', 1, (r) => {
    const s = r.shuffle([[1, 1], [-1, 1], [-1, -1], [1, -1]]); const p = s.map(([a, b]) => [a * r.int(1, 4), b * r.int(1, 4)]); const i = r.int(0, 3); const N = 'ABCD'; const [a, b] = p[i];
    return { text: `좌표평면에서 점 ${N[i]}의 좌표를 순서쌍으로 쓰세요.`, answer: pt(a, b), ...plane(p.map((q, j) => `점 ${N[j]}은(는) 원점에서 ${move(...q)}.`).join(' '), { points: p.map((q, j) => [...q, N[j]]) }),
      hints: ['점에서 x축과 y축으로 각각 똑바로 선을 그어 보세요.', '먼저 왼쪽·오른쪽으로 몇 칸인지(x좌표), 다음에 위·아래로 몇 칸인지(y좌표) 써요. 왼쪽과 아래는 음수예요.'], solution: `점 ${N[i]}은(는) 원점에서 ${move(a, b)}\nx좌표는 ${a}, y좌표는 ${b}\n점 ${N[i]}의 좌표는 ${P(a, b)}` };
  }),
  g('coord.quad', 1, (r) => {
    const [a, b] = [nz(r, 9), nz(r, 9)]; const q = quad(a, b);
    return { text: `점 ${P(a, b)}은(는) 제몇 사분면 위의 점일까요?`, answer: choice(r, Q4[q - 1], Q4.filter((_, i) => i !== q - 1)), hints: ['x좌표의 부호로 왼쪽인지 오른쪽인지, y좌표의 부호로 위인지 아래인지 정해요.', '오른쪽 위에서 시작해 시계 반대 방향으로 1, 2, 3, 4번이에요.'], solution: `x좌표 ${a}은(는) ${a > 0 ? '양수 → 오른쪽' : '음수 → 왼쪽'}\ny좌표 ${b}은(는) ${b > 0 ? '양수 → 위쪽' : '음수 → 아래쪽'}\n부호가 ${signText[q]}이므로 ${Q4[q - 1]}` };
  }),
  g('coord.find', 1, (r) => {
    const [a, b] = until(() => [nz(r, 4), nz(r, 4)], ([x, y]) => Math.abs(x) !== Math.abs(y)); const l = r.shuffle([[a, b], [b, a], [-a, b], [a, -b]]); const N = 'ABCD'; const i = l.findIndex(([x, y]) => x === a && y === b); const o = [...N].map((c) => `점 ${c}`);
    return { text: `네 점 중에서 좌표가 ${P(a, b)}인 점은 어느 것일까요?`, answer: { kind: 'choice', options: o, index: i }, ...plane(l.map((q, j) => `점 ${N[j]}은(는) 원점에서 ${move(...q)}.`).join(' '), { points: l.map((q, j) => [...q, N[j]]) }),
      hints: ['순서쌍의 앞의 수는 왼쪽·오른쪽, 뒤의 수는 위·아래를 알려 줘요.', `원점에서 출발해 먼저 ${move(a, 0)} 가 보세요. 그다음에 위나 아래로 움직여요.`], solution: `앞의 수 ${a} → ${move(a, 0)}\n뒤의 수 ${b} → ${move(0, b)}\n도착한 곳은 점 ${N[i]}` };
  }),
  g('coord.axis', 2, (r) => {
    const v = nz(r, 9); const x = r.int(0, 1);
    return { text: x ? `x축 위에 있고 x좌표가 ${v}인 점의 좌표를 순서쌍으로 쓰세요.` : `y축 위에 있고 y좌표가 ${v}인 점의 좌표를 순서쌍으로 쓰세요.`, answer: x ? pt(v, 0) : pt(0, v), hints: [`원점에서 ${x ? 'x' : 'y'}축을 따라 걷는다고 생각해 보세요. ${x ? '위나 아래' : '왼쪽이나 오른쪽'}로 움직일까요?`.replace('오른쪽로', '오른쪽으로'), `${x ? 'x' : 'y'}축 위의 점은 모두 ${x ? 'y' : 'x'}좌표가 같아요. 그 수가 무엇인지 떠올려 보세요.`], solution: `${x ? 'x축 위의 점은 위아래로 움직이지 않아서 y좌표가 0' : 'y축 위의 점은 옆으로 움직이지 않아서 x좌표가 0'}\n답은 ${x ? P(v, 0) : P(0, v)}` };
  }),
  g('coord.path', 2, (r) => {
    const [a, b] = [r.int(-4, 4), r.int(-4, 4)]; const [m, n] = [nz(r, 6), nz(r, 6)];
    return { text: `드론이 어떤 점에서 출발해 ${move(m, n)} 움직였더니 점 ${P(a + m, b + n)}에 도착했습니다. 드론이 출발한 점의 좌표를 순서쌍으로 쓰세요.`, answer: pt(a, b), hints: ['도착한 점에서 거꾸로 되돌아가면 출발한 점이에요.', `되돌아가려면 ${move(-m, -n)} 움직여야 해요.`], solution: `거꾸로 ${move(-m, -n)} 움직여요.\nx좌표: ${a + m}${m < 0 ? '+' : '-'}${Math.abs(m)} = ${a}\ny좌표: ${b + n}${n < 0 ? '+' : '-'}${Math.abs(n)} = ${b}\n출발한 점은 ${P(a, b)}` };
  }),
  g('coord.rect', 2, (r) => {
    const x1 = r.int(-5, 0); const x2 = r.int(x1 + 2, 5); const y1 = r.int(-5, 0); const y2 = r.int(y1 + 2, 5); const v = [[x1, y2], [x1, y1], [x2, y1], [x2, y2]]; const i = r.int(0, 3); const N = 'ABCD'; const o = [0, 1, 2, 3].filter((j) => j !== i);
    return { text: `직사각형 ABCD의 네 변은 x축 또는 y축과 나란합니다. 세 꼭짓점이 ${o.map((j) => `${N[j]}${P(...v[j])}`).join(', ')}일 때, 꼭짓점 ${N[i]}의 좌표를 순서쌍으로 쓰세요.`, answer: pt(...v[i]), hints: ['모눈종이에 세 점을 찍고 직사각형을 완성해 보세요.', 'x좌표도 두 종류, y좌표도 두 종류만 나와요. 세 점에서 한 번씩만 나온 수를 찾아보세요.'], solution: `직사각형의 꼭짓점에는 같은 x좌표가 두 번, 같은 y좌표가 두 번 나와요.\nx좌표 ${v[i][0]}이(가) 한 번뿐이고, y좌표 ${v[i][1]}이(가) 한 번뿐이에요.\n${N[i]}${P(...v[i])}` };
  }),
  g('coord.mistake', 2, (r) => {
    const [a, b] = until(() => [nz(r, 6), nz(r, 6)], ([x, y]) => Math.abs(x) !== Math.abs(y)); const q = quad(a, b);
    const bad = r.pick([[`x축까지의 거리는 ${Math.abs(a)}이다.`, `x축까지는 위아래로 재니까 거리가 ${Math.abs(b)}이에요.`], [`y축까지의 거리는 ${Math.abs(b)}이다.`, `y축까지는 옆으로 재니까 거리가 ${Math.abs(a)}이에요.`], [`${Q4[q === 2 ? 3 : q === 4 ? 1 : q === 1 ? 2 : 0]} 위의 점이다.`, `부호가 ${signText[q]}이므로 ${Q4[q - 1]} 위의 점이에요.`], [`점 ${P(b, a)}과(와) 같은 점이다.`, '순서쌍은 두 수의 순서가 바뀌면 다른 점이에요.'], [`y좌표는 ${a}이다.`, `뒤에 쓴 수 ${b}이(가) y좌표예요.`]]);
    const good = r.shuffle([`x좌표는 ${a}이다.`, `${Q4[q - 1]} 위의 점이다.`, `원점에서 ${move(a, b)} 움직인 점이다.`, `x축까지의 거리는 ${Math.abs(b)}이다.`, `y축까지의 거리는 ${Math.abs(a)}이다.`]).slice(0, 3);
    return { text: `점 P${P(a, b)}에 대한 설명으로 옳지 않은 것은 어느 것일까요?`, answer: choice(r, bad[0], good), hints: ['모눈종이에 점 P를 찍고 설명을 하나씩 확인해 보세요.', 'x축은 가로로 누운 선이에요. x축까지의 거리는 위아래로 몇 칸인지 세는 거예요.'], solution: `옳지 않은 것: ${bad[0]}\n${bad[1]}` };
  }),
  g('coord.area', 2, (r) => {
    const v = r.int(0, 1); const p = until(() => { const s = r.int(-4, 1); const e = s + r.int(3, 6); const y = r.int(-4, 4); const h = nz(r, 7); return [s, e, y, r.int(-3, 3), y + h]; }, ([s, e, y, c, d]) => e <= 4 && Math.abs(d) <= 4 && Math.abs(d - y) >= 3 && ((e - s) * (d - y)) % 2 === 0); const [s, e, y, c, d] = p; const f = (a, b) => (v ? [b, a] : [a, b]); const T = [f(s, y), f(e, y), f(c, d)]; const w = e - s; const h = Math.abs(d - y);
    return { text: `세 점 ${T.map((q, i) => `${'ABC'[i]}${P(...q)}`).join(', ')}을(를) 꼭짓점으로 하는 삼각형 ABC의 넓이를 구하세요. (모눈 한 칸의 길이는 1)`, answer: num((w * h) / 2), ...plane(`좌표평면 위의 삼각형 ABC. ${T.map((q, i) => `${'ABC'[i]}${P(...q)}`).join(', ')}.`, { points: T.map((q, i) => [...q, 'ABC'[i]]), draw: (X, Yy) => D.poly(T.map(([a, b]) => [X(a), Yy(b)]), { cls: 'a' }) }),
      hints: [`변 AB는 ${v ? 'y축' : 'x축'}과 나란해요. 이 변을 밑변으로 하면 길이를 칸으로 셀 수 있어요.`, `밑변 AB는 ${w}칸이에요. 점 C에서 변 AB가 있는 줄까지 몇 칸인지 세면 높이예요.`], solution: `밑변 AB의 길이는 ${w}\n높이는 점 C에서 그 줄까지 ${h}\n넓이: 1/2×${w}×${h} = ${(w * h) / 2}` };
  }),
  g('coord.dist', 2, (r) => {
    const [a, b] = [nz(r, 9), nz(r, 9)]; const q = quad(a, b);
    return { text: `점 P는 ${Q4[q - 1]} 위의 점이고, x축까지의 거리가 ${Math.abs(b)}, y축까지의 거리가 ${Math.abs(a)}입니다. 점 P의 좌표를 순서쌍으로 쓰세요.`, answer: pt(a, b), hints: ['x축까지의 거리는 위아래로 잰 거리예요. x좌표와 y좌표 중 어느 것과 관계있을까요?', `${Q4[q - 1]}에서는 두 좌표의 부호가 ${signText[q]}예요. 거리에 부호를 붙여 보세요.`], solution: `x축까지의 거리 ${Math.abs(b)} → y좌표의 절댓값이 ${Math.abs(b)}\ny축까지의 거리 ${Math.abs(a)} → x좌표의 절댓값이 ${Math.abs(a)}\n${Q4[q - 1]}의 부호는 ${signText[q]}이므로 P${P(a, b)}` };
  }),
  g('coord.sign', 3, (r) => {
    const q = r.int(1, 4); const [a, b] = { 1: [1, 1], 2: [-1, 1], 3: [-1, -1], 4: [1, -1] }[q]; const same = a === b;
    const E = [['-a', -a], ['b', b], ['-b', -b], ['a', a], ['ab', a * b], ['-ab', -a * b], same ? ['a+b', a] : ['a-b', a]]; const [u, v] = until(() => r.shuffle(E).slice(0, 2), (l) => l.some(([s]) => s.length > 1) && l.some(([s]) => /ab|[+]|a-/.test(s))); const t = quad(u[1], v[1]); const word = (s) => (s > 0 ? '양수' : '음수');
    return { text: `점 (a, b)가 ${Q4[q - 1]} 위의 점일 때, 점 (${u[0]}, ${v[0]})은(는) 제몇 사분면 위의 점일까요?`, answer: choice(r, Q4[t - 1], Q4.filter((_, i) => i !== t - 1)), hints: [`먼저 a와 b가 각각 양수인지 음수인지 정해요. ${Q4[q - 1]}의 부호를 떠올려 보세요.`, `a는 ${word(a)}, b는 ${word(b)}예요. a와 b 자리에 알맞은 수를 하나씩 넣어 부호를 확인해 보세요.`], solution: `점 (a, b)가 ${Q4[q - 1]} 위에 있으므로 a는 ${word(a)}, b는 ${word(b)}\n${u[0]}은(는) ${word(u[1])}\n${v[0]}은(는) ${word(v[1])}\n부호가 ${signText[t]}이므로 ${Q4[t - 1]}` };
  }),
  g('coord.param', 3, (r) => {
    const x = r.int(0, 1); const a = nz(r, 5); const p = r.pick([1, 2, 3, -2]); const m = r.pick([1, 2, 3]); const n = until(() => nz(r, 7), (k) => m * a + k !== 0); const z = poly([[p, 'a'], [-p * a, '']]); const o = poly([[m, 'a'], [n, '']]); const v = m * a + n;
    return { text: `점 (${x ? `${o}, ${z}` : `${z}, ${o}`})이 ${x ? 'x' : 'y'}축 위에 있습니다. 이 점의 좌표를 순서쌍으로 쓰세요.`, answer: x ? pt(v, 0) : pt(0, v), hints: [`${x ? 'x축 위의 점은 y좌표' : 'y축 위의 점은 x좌표'}가 0이에요.`, `${z} = 0이라는 방정식을 풀어 a를 구한 다음, 나머지 좌표에 넣어요.`], solution: `${x ? 'x축 위의 점은 y좌표' : 'y축 위의 점은 x좌표'}가 0이므로 ${z} = 0\na = ${a}\n나머지 좌표: ${o}에 a = ${a}을(를) 넣으면 ${v}\n답은 ${x ? P(v, 0) : P(0, v)}` };
  }),
  g('coord.move', 3, (r) => {
    const [p, q, s, t] = until(() => [r.int(1, 5), r.int(1, 5), r.int(1, 5), r.int(1, 5)], ([a, b, c, d]) => a !== c && b !== d); const n = r.int(4, 10); const [a, b] = [p - s, q - t];
    return { text: `로봇이 원점에서 출발해 “오른쪽 ${p}칸 → 위 ${q}칸 → 왼쪽 ${s}칸 → 아래 ${t}칸”을 한 묶음으로 되풀이하며 움직입니다. ${n}묶음을 모두 움직인 뒤 로봇이 있는 점의 좌표를 순서쌍으로 쓰세요.`, answer: pt(n * a, n * b), hints: ['한 묶음을 움직이고 나면 처음보다 어디에 있을까요? 직접 그려 보세요.', `한 묶음을 하면 x좌표가 ${p}-${s}만큼, y좌표가 ${q}-${t}만큼 변해요. 이것이 ${n}번 되풀이돼요.`], solution: `한 묶음의 x좌표 변화: ${p}-${s} = ${a}\n한 묶음의 y좌표 변화: ${q}-${t} = ${b}\n${n}묶음이면 x좌표 ${par(a)}×${n} = ${n * a}, y좌표 ${par(b)}×${n} = ${n * b}\n답은 ${P(n * a, n * b)}` };
  }),
  g('coord.tri', 3, (r) => {
    const [W, H, b, c, x0, y0] = until(() => { const w = r.int(4, 8); const h = r.int(4, 8); return [w, h, r.int(1, h - 1), r.int(1, w - 1), r.int(-4, 4 - w), r.int(-4, 4 - h)]; }, ([w, h, bb, cc]) => (w * h - bb * cc) % 2 === 0 && w * h - bb * cc >= 8); const fx = r.int(0, 1); const fy = r.int(0, 1); const f = (x, y) => [x0 + (fx ? W - x : x), y0 + (fy ? H - y : y)]; const T = [f(0, 0), f(W, b), f(c, H)]; const v = [(W * b) / 2, (c * H) / 2, ((W - c) * (H - b)) / 2];
    return { text: `세 점 ${T.map((q, i) => `${'ABC'[i]}${P(...q)}`).join(', ')}을(를) 꼭짓점으로 하는 삼각형 ABC의 넓이를 구하세요. (모눈 한 칸의 길이는 1)`, answer: num((W * H - b * c) / 2), ...plane(`좌표평면 위의 삼각형 ABC. ${T.map((q, i) => `${'ABC'[i]}${P(...q)}`).join(', ')}.`, { points: T.map((q, i) => [...q, 'ABC'[i]]), draw: (X, Yy) => D.poly(T.map(([p, q]) => [X(p), Yy(q)]), { cls: 'a' }) }),
      hints: ['비스듬한 변은 길이를 세기 어려워요. 삼각형을 꼭 맞게 둘러싸는 직사각형을 그려 보세요.', `가로 ${W}, 세로 ${H}인 직사각형이 돼요. 여기서 바깥에 남는 직각삼각형 3개를 빼 보세요.`], solution: `둘러싼 직사각형의 넓이: ${W}×${H} = ${W * H}\n바깥 직각삼각형 3개의 넓이: ${v.join(', ')}\n${W * H}-${v.join('-')} = ${(W * H - b * c) / 2}` };
  }),
  g('coord.count', 3, (r) => {
    const a = r.int(2, 6); const b = r.int(2, 6); const q = r.int(1, 4); const nx = q === 1 || q === 4 ? b : a; const ny = q < 3 ? b : a;
    return { text: `x좌표와 y좌표가 모두 ${-a} 이상 ${b} 이하인 정수인 점 중에서, ${Q4[q - 1]} 위에 있는 점은 모두 몇 개인지 구하세요.`, answer: num(nx * ny, { suffix: '개' }), hints: [`${Q4[q - 1]} 위의 점은 두 좌표의 부호가 ${signText[q]}예요. x축과 y축 위의 점은 넣지 않아요.`, `x좌표가 될 수 있는 수는 ${nx}개예요. 그 하나하나에 y좌표를 몇 가지씩 짝지을 수 있나요?`], solution: `x좌표가 될 수 있는 수: ${(q === 1 || q === 4 ? range(1, b) : range(-a, -1)).join(', ')} → ${nx}개\ny좌표가 될 수 있는 수: ${(q < 3 ? range(1, b) : range(-a, -1)).join(', ')} → ${ny}개\n${nx}×${ny} = ${nx * ny}(개)` };
  }),
];

// ---------- 2. 그래프와 그 해석 ----------
const onGrid = (...v) => v.every((x) => x % (Math.max(...v) > 60 ? 20 : 10) === 0); // 꺾이는 점이 눈금에 딱 맞는지
const oneWay = cross([5, 10, 15], [40, 60, 80], [5, 10, 15], [5, 10, 15], [40, 80, 120]).map(([a, v, s, b, w]) => ({ a, v, s, b, w, t: [0, a, a + s, a + s + b], d: [0, a * v, a * v, a * v + b * w] })).filter((x) => x.v !== x.w && x.d[1] % 200 === 0 && x.d[3] % 200 === 0 && x.d[3] <= 1600);
const oneFig = (x, name) => graph(name, [x.t[3], 5, '시간(분)'], [x.d[3], 200, '거리(m)'], [[x.t.map((t, i) => [t, x.d[i]])]]);
const back = cross([10, 15, 20], [10, 15, 20], [5, 10, 15, 20], [600, 800, 1000, 1200]).filter(([a, , c, d]) => a !== c && d % a === 0 && d % c === 0);
const temps = cross([2, 4, 6], [8, 10, 12, 14], [2, 4]);
const lineFig = (name, x, y, ls) => ({ fig: D.graph({ x, y, lines: ls.map(([l, o]) => [l, o]), draw: (X, Yy) => ls.map(([l, o]) => { const [a, b] = l.at(-1); return D.text(X(a) + (o.nx ?? -12), Yy(b) + (o.ny ?? -8), o.name, { size: 14, cls: o.cls }); }) }), alt: josa(`${name}. 가로축은 ${x[2]}, 세로축은 ${y[2]}. ${ls.map(([l, o]) => `${o.name}: 점 ${ptsText(l)}을(를) 차례로 곧은 선으로 이었어요.`).join(' ')}`) });
const scenes = [
  ['자동차가 출발해 점점 빨라지다가, 일정한 속력으로 달리다가, 점점 느려져 멈추었습니다.', '속력', 'upFlatDown', '빨라지면 올라가고, 속력이 일정하면 평평하고, 느려져 멈추면 0까지 내려와요.'],
  ['집에서 출발해 걷다가, 벤치에 앉아 쉰 다음, 같은 방향으로 계속 걸어갔습니다.', '집에서 거리', 'upFlatUp', '멀어지면 올라가고, 쉬는 동안은 평평하고, 다시 걸으면 또 올라가요.'],
  ['집에서 공원까지 걸어가, 공원에서 놀다가, 같은 길로 집에 돌아왔습니다.', '집에서 거리', 'upFlatDown', '공원에서 노는 동안은 평평하고, 돌아오면 집에서의 거리가 0이 돼요.'],
  ['그네를 타고 앞뒤로 계속 왔다 갔다 합니다.', '그네의 높이', 'wave', '높아졌다 낮아지기를 되풀이해요.'],
  ['양초에 불을 붙여 조금 태우다가 불을 껐습니다.', '양초의 길이', 'downFlat', '타는 동안 짧아지고, 불을 끄면 길이가 그대로예요.'],
  ['물통의 물을 일부 쓰고, 한참 그대로 두었다가, 다시 물을 채웠습니다.', '물의 양', 'downFlatUp', '쓰면 줄고, 그대로 두면 평평하고, 채우면 다시 늘어나요.'],
  ['빈 욕조에 물을 일정하게 받다가 물을 잠갔습니다.', '물의 높이', 'upFlat', '물을 받는 동안 높아지고, 잠그면 높이가 그대로예요.'],
  ['집에서 천천히 걸어가다가, 늦을 것 같아 같은 방향으로 뛰어갔습니다.', '집에서 거리', 'slowFast', '걸을 때는 천천히 멀어지고, 뛰면 빠르게 멀어지니 더 가팔라져요.'],
  ['집에서 뛰어가다가, 숨이 차서 같은 방향으로 천천히 걸어갔습니다.', '집에서 거리', 'fastSlow', '뛸 때는 가파르고, 걸으면 덜 가팔라져요.'],
];
const vessels = {
  up: ['위아래 굵기가 같은 통', [[0.25, 0], [0.25, 1], [0.75, 1], [0.75, 0]]], fastSlow: ['아래는 좁고 위는 넓게 두 층으로 된 통', [[0.05, 0], [0.05, 0.5], [0.32, 0.5], [0.32, 1], [0.68, 1], [0.68, 0.5], [0.95, 0.5], [0.95, 0]]],
  slowFast: ['아래는 넓고 위는 좁게 두 층으로 된 통', [[0.32, 0], [0.32, 0.5], [0.05, 0.5], [0.05, 1], [0.95, 1], [0.95, 0.5], [0.68, 0.5], [0.68, 0]]],
  bendDown: ['위로 갈수록 점점 넓어지는 통', [[0.02, 0], [0.36, 1], [0.64, 1], [0.98, 0]]], bendUp: ['위로 갈수록 점점 좁아지는 통', [[0.36, 0], [0.02, 1], [0.98, 1], [0.64, 0]]],
};
const whyV = { up: '굵기가 같으면 물 높이가 일정하게 올라가요.', fastSlow: '좁은 곳은 빨리 차고 넓은 곳은 천천히 차요. 좁은 아래층 다음에 넓은 위층이에요.', slowFast: '넓은 아래층에서 천천히, 좁은 위층에서 빠르게 차요.', bendDown: '갈수록 넓어지면 물 높이가 점점 천천히 올라가요.', bendUp: '갈수록 좁아지면 물 높이가 점점 빠르게 올라가요.' };
const wheel = (r) => { const T = r.pick([4, 6, 8, 10, 12, 16, 20]); const u = r.pick([5, 10]); const lo = u; const hi = u * r.int(4, 6); const H = hi + u; const f = (x) => (hi + lo) / 2 - ((hi - lo) / 2) * Math.cos((2 * Math.PI * x) / T);
  return { T, lo, hi, fig: D.graph({ x: [2.5 * T, T / 2, '시간(분)'], y: [H, u, '높이(m)'], lines: [[range(0, 100).map((i) => [(i / 40) * T, f((i / 40) * T)])]] }), alt: `대관람차에 탄 뒤 시간에 따른 높이 그래프. 가로축은 시간(분), 세로축은 높이(m). 높이가 오르내리기를 되풀이해요. 가장 낮은 때는 0분, ${T}분, ${2 * T}분이고 높이는 ${lo}m, 가장 높은 때는 ${T / 2}분, ${1.5 * T}분, ${2.5 * T}분이고 높이는 ${hi}m.` }; };
const chase = cross([40, 60, 80], [100, 120, 160, 200, 240], [5, 10, 15, 20]).map(([v, w, s]) => ({ v, w, s, t: (w * s) / (w - v) })).filter((x) => x.t % 5 === 0 && x.t <= 30 && (x.v * x.t) % 200 === 0 && x.t > x.s && (x.v * (x.t + 10)) % x.w === 0).map((x) => ({ ...x, D: x.v * (x.t + 10) })).filter((x) => x.D % 200 === 0 && x.D <= 2400 && x.D / x.w + x.s > x.t);
const readgraph = [
  g('readgraph.value', 1, (r) => {
    const [x, t, d] = r.pick(oneWay.flatMap((o) => range(1, o.t[3] / 5 - 1).map((k) => k * 5).filter((k) => !o.t.includes(k) && (k < o.t[1] || k > o.t[2])).map((k) => [o, k, k < o.t[1] ? k * o.v : o.d[2] + (k - o.t[2]) * o.w])).filter(([, , y]) => y % 200 === 0));
    return { text: `지우가 집에서 출발해 서점까지 간 시간과 집에서 떨어진 거리를 나타낸 그래프입니다. 출발한 지 ${t}분 뒤에 지우는 집에서 몇 m 떨어져 있나요?`, answer: num(d, { suffix: 'm' }), ...oneFig(x, '지우가 이동한 시간과 집에서 떨어진 거리 그래프'), hints: [`가로축에서 ${t}분을 찾고, 거기서 위로 똑바로 올라가 그래프와 만나는 곳을 찾아요.`, '그래프와 만난 곳에서 왼쪽으로 똑바로 가서 세로축의 눈금을 읽어요.'], solution: `가로축 ${t}분에서 위로 올라가 그래프와 만나는 점을 찾아요.\n그 점에서 왼쪽 세로축을 읽으면 ${d}\n답은 ${d}m` };
  }),
  g('readgraph.stop', 1, (r) => {
    const x = r.pick(oneWay);
    return { text: '민호가 집에서 출발해 도서관까지 가는 동안 편의점에 한 번 들렀습니다. 시간과 집에서 떨어진 거리를 나타낸 그래프를 보고, 편의점에 머문 시간은 몇 분인지 구하세요.', answer: num(x.s, { suffix: '분' }), ...oneFig(x, '민호가 이동한 시간과 집에서 떨어진 거리 그래프'), hints: ['편의점에 머무는 동안 집에서 떨어진 거리는 변할까요, 그대로일까요?', '그래프가 평평한 부분을 찾아요. 시작한 때와 끝난 때의 차이가 머문 시간이에요.'], solution: `머무는 동안은 거리가 변하지 않아 그래프가 평평해요.\n평평한 부분은 ${x.t[1]}분부터 ${x.t[2]}분까지\n${x.t[2]}-${x.t[1]} = ${x.s}(분)` };
  }),
  g('readgraph.when', 1, (r) => {
    const [v, a, w, b] = r.pick(cross([2, 4, 6], [2, 4, 5], [1, 2, 3], [4, 5, 6]).filter(([p, s, q, t]) => p !== q && (p * s + q * t <= 24 || (p * s % 4 === 0 && (p * s + q * t) % 4 === 0 && (p % 4 === 0 || q * 2 % 4 === 0))))); const h1 = v * a; const H = h1 + w * b; const [t, h] = r.pick([...range(1, a - 1).map((k) => [k, k * v]), ...range(1, b - 1).map((k) => [a + k, h1 + k * w])].filter(([, y]) => y % (H > 24 ? 4 : 2) === 0));
    return { text: `빈 어항에 물을 넣기 시작한 뒤 시간에 따른 물의 높이를 나타낸 그래프입니다. 물의 높이가 ${h}cm가 되는 때는 물을 넣기 시작한 지 몇 분 뒤인가요?`, answer: num(t, { suffix: '분' }), ...graph('어항에 물을 넣은 시간과 물의 높이 그래프', [a + b, 1, '시간(분)'], [H > 24 ? H + 4 : H + (H % 2) + 2, H > 24 ? 4 : 2, '높이(cm)'], [[[[0, 0], [a, h1], [a + b, H]]]]), hints: [`이번에는 세로축에서 먼저 ${h}cm를 찾아요.`, '거기서 오른쪽으로 똑바로 가서 그래프와 만나면, 아래로 내려가 가로축을 읽어요.'], solution: `세로축 ${h}에서 오른쪽으로 가 그래프와 만나는 점을 찾아요.\n그 점에서 아래로 내려가면 ${t}\n답은 ${t}분` };
  }),
  g('readgraph.temp', 1, (r) => {
    const [lo, up, d] = r.pick(temps); const hi = lo + up; const l = [[0, lo + d], [6, lo], [15, hi], [24, lo + 2 * d > hi ? hi - 2 : lo + d]];
    return { text: '어느 날 하루의 시각과 기온을 나타낸 그래프입니다. 가장 높은 기온과 가장 낮은 기온의 차는 몇 °C인가요?', answer: num(up, { suffix: '°C' }), ...graph('하루의 시각과 기온 그래프', [24, 3, '시각(시)'], [hi + 2, 2, '기온(°C)'], [[l]]), hints: ['그래프에서 가장 높은 곳과 가장 낮은 곳을 찾아요.', '두 곳에서 각각 왼쪽 세로축의 눈금을 읽고, 큰 수에서 작은 수를 빼요.'], solution: `가장 높은 기온은 15시의 ${hi}°C\n가장 낮은 기온은 6시의 ${lo}°C\n${hi}-${lo} = ${up}(°C)` };
  }),
  g('readgraph.shape', 2, (r) => {
    const [t, y, key, why] = r.pick(scenes); const keys = pick4(r, key, ['upFlatDown', 'upFlatUp', 'wave', 'downFlat', 'downFlatUp', 'upFlat', 'slowFast', 'fastSlow', 'up']);
    return { text: `${t} 시간에 따른 ${y}의 변화를 나타낸 그래프로 알맞은 것은 어느 것일까요?`.replace('거리의', '떨어진 거리의'), answer: ga(keys, key), ...four(keys, '시간', y), hints: [`상황을 토막으로 나누어, 토막마다 ${y === '집에서 거리' ? '집에서 떨어진 거리' : y}이(가) 늘어나는지, 줄어드는지, 그대로인지 말해 보세요.`, '늘어나면 올라가고, 줄어들면 내려가고, 그대로이면 평평해요. 빠르게 변할수록 가팔라요.'], solution: `${why}\n알맞은 그래프는 ${GA[keys.indexOf(key)]}` };
  }),
  g('readgraph.vessel', 2, (r) => {
    const all = Object.keys(vessels); const key = r.pick(all); const keys = pick4(r, key, all);
    return { text: '빈 통에 물을 일정하게 넣을 때, 시간에 따른 물의 높이가 위의 그래프와 같았습니다. 어떤 통일까요?', answer: ga(keys, key), fig: D.svg(350, 252, [mini(110, 12, 140, 96, key, '', '시간', '높이'), keys.map((k, i) => { const x = 14 + i * 84; return [D.curve(vessels[k][1].map(([a, b]) => [x + a * 70, 148 + b * 70]), { cls: 'd' }), D.text(x + 35, 240, GA[i], { size: 16, cls: 'c' })]; })]), alt: `위의 그래프(가로축 시간, 세로축 높이): ${S[key][1]}. 아래의 네 통. ${keys.map((k, i) => `${GA[i]}: ${vessels[k][0]}.`).join(' ')}`,
      hints: ['넓은 곳에 물을 부으면 높이가 천천히, 좁은 곳에 부으면 빠르게 올라가요.', '그래프가 가파른 때는 통의 좁은 부분, 완만한 때는 넓은 부분을 채우는 때예요. 딱 꺾이는지, 부드럽게 휘는지도 보세요.'], solution: `그래프: ${S[key][1]}.\n${whyV[key]}\n알맞은 통은 ${GA[keys.indexOf(key)]}` };
  }),
  g('readgraph.fast', 2, (r) => {
    const v = until(() => r.shuffle([0, 40, 80, 120]), (l) => l[0]); const w = until(() => v.map(() => r.pick([5, 10, 15])), (l) => sum(l) <= 40 && sum(l.map((a, i) => a * v[i])) <= 2400 && Math.max(...l) !== l[v.indexOf(120)]); let t = 0; let d = 0; const l = [[0, 0]]; v.forEach((k, i) => { t += w[i]; d += w[i] * k; l.push([t, d]); }); const o = v.map((_, i) => `${l[i][0]}분부터 ${l[i + 1][0]}분까지`); const i = v.indexOf(120);
    return { text: '하준이가 할머니 댁에 가는 동안의 시간과 집에서 떨어진 거리를 나타낸 그래프입니다. 하준이가 가장 빠르게 움직인 때는 언제일까요?', answer: { kind: 'choice', options: o, index: i }, ...graph('하준이가 이동한 시간과 집에서 떨어진 거리 그래프', [t, 5, '시간(분)'], [Math.ceil(d / 400) * 400, 400, '거리(m)'], [[l]]), hints: ['오래 움직인 때가 아니라, 같은 시간에 가장 많이 멀어진 때를 찾아야 해요.', '빠를수록 그래프가 가팔라요. 5분 동안 몇 m씩 올라가는지 구간마다 비교해 보세요.'], solution: `${v.map((k, j) => `${o[j]}: ${w[j]}분 동안 ${w[j] * k}m → 1분에 ${k}m`).join('\n')}\n가장 빠른 때는 ${o[i]}` };
  }),
  g('readgraph.period', 2, (r) => {
    const w = wheel(r); const k = r.int(3, 6);
    return { text: `대관람차에 탄 뒤 시간에 따른 높이를 나타낸 그래프입니다. 대관람차가 같은 빠르기로 ${k}바퀴를 도는 데 걸리는 시간은 몇 분인가요?`, answer: num(k * w.T, { suffix: '분' }), fig: w.fig, alt: w.alt, hints: ['한 바퀴를 돌면 그래프의 모양이 처음부터 다시 되풀이돼요.', `가장 낮은 곳에서 출발해 다시 가장 낮은 곳으로 올 때까지의 시간이 한 바퀴예요. 그 시간을 ${k}배 해 보세요.`], solution: `가장 낮은 때는 0분, 그다음은 ${w.T}분이므로 한 바퀴에 ${w.T}분\n${k}바퀴: ${w.T}×${k} = ${w.T * k}(분)` };
  }),
  g('readgraph.true', 2, (r) => {
    const [a, b, c, d] = r.pick(back); const E = a + b + c;
    const bad = r.pick([[`도서관에 머문 시간은 ${a + b}분이다.`, `평평한 부분은 ${a}분부터 ${a + b}분까지니까 머문 시간은 ${b}분이에요.`], [`집에 돌아온 때는 출발한 지 ${a + b}분 뒤이다.`, `거리가 다시 0이 되는 때는 ${E}분이에요.`], [`집에서 도서관까지 갔다가 돌아온 거리는 모두 ${d}m이다.`, `가는 데 ${d}m, 오는 데 ${d}m이니 모두 ${2 * d}m예요.`], ['갈 때와 돌아올 때 걸린 시간은 같다.', `갈 때는 ${a}분, 돌아올 때는 ${c}분 걸렸어요.`]]);
    const good = r.shuffle([`집에서 도서관까지의 거리는 ${d}m이다.`, `도서관에 머문 시간은 ${b}분이다.`, `돌아올 때 걸린 시간은 ${c}분이다.`, `${a > c ? '돌아올 때' : '갈 때'} 더 빠르게 움직였다.`, `집에서 나갔다가 돌아올 때까지 ${E}분 걸렸다.`].filter((s) => !(bad[0].startsWith('도서관에') && s.startsWith('도서관에')))).slice(0, 3);
    return { text: '서연이가 집에서 도서관에 갔다가 같은 길로 돌아왔습니다. 시간과 집에서 떨어진 거리를 나타낸 그래프에 대한 설명으로 옳지 않은 것은 어느 것일까요?', answer: choice(r, bad[0], good), ...graph('서연이가 이동한 시간과 집에서 떨어진 거리 그래프', [E, 5, '시간(분)'], [d + 200, 200, '거리(m)'], [[[[0, 0], [a, d], [a + b, d], [E, 0]]]]), hints: ['올라가는 부분, 평평한 부분, 내려가는 부분이 각각 무슨 일을 하는 때인지 먼저 써 보세요.', '세로축은 “움직인 거리”가 아니라 “집에서 떨어진 거리”예요. 집에 돌아오면 0이 돼요.'], solution: `옳지 않은 것: ${bad[0]}\n${bad[1]}` };
  }),
  g('readgraph.catch', 2, (r) => {
    const x = r.pick(chase); const z = x.t + 10; const tb = x.s + x.D / x.w; const T = Math.ceil(z / 5) * 5; const ask = tb % 5 === 0 ? r.int(0, 1) : 0;
    return { text: `동생이 걸어서 공원으로 출발한 뒤, 형이 자전거를 타고 같은 길로 따라갔습니다. 동생이 출발한 뒤의 시간과 집에서 떨어진 거리를 나타낸 그래프입니다. ${ask ? '형은 공원에 동생보다 몇 분 먼저 도착했나요?' : '형이 동생을 따라잡은 때는 동생이 출발한 지 몇 분 뒤인가요?'}`, answer: num(ask ? z - tb : x.t, { suffix: '분' }), ...lineFig('동생과 형의 시간과 집에서 떨어진 거리 그래프', [T, 5, '시간(분)'], [Math.ceil(x.D / 400) * 400, 400, '거리(m)'], [[[[0, 0], [z, x.D]], { name: '동생', cls: 'a', nx: 8, ny: -8 }], [[[x.s, 0], [tb, x.D]], { name: '형', cls: 'c', nx: -10, ny: -8 }]]),
      hints: [ask ? '두 사람이 공원에 도착한 때는 각 그래프의 오른쪽 끝이에요.' : '따라잡았다는 것은 같은 때에 같은 곳에 있다는 뜻이에요.', ask ? '두 그래프의 끝에서 각각 아래로 내려가 가로축의 시간을 읽고, 차를 구해요.' : '두 그래프가 만나는 점을 찾아 아래로 내려가 시간을 읽어요.'], solution: ask ? `동생이 도착한 때: ${z}분\n형이 도착한 때: ${tb}분\n${z}-${tb} = ${z - tb}(분)` : `두 그래프는 ${x.t}분에서 만나요.\n그때 두 사람 모두 집에서 ${x.v * x.t}m 떨어진 곳에 있어요.\n답은 ${x.t}분` };
  }),
  g('readgraph.total', 3, (r) => {
    const [a, b, c] = r.pick(cross([400, 600, 800], [0, 200, 400], [800, 1000, 1200, 1400]).filter(([p, q, s]) => q < p && p < s)); const t = r.shuffle([5, 10, 15]); const l = [[0, 0], [t[0], a], [t[0] + t[1], b], [30, c]]; const v = a + (a - b) + (c - b);
    return { text: `윤아가 학교에 가다가 ${b ? '떨어뜨린 필통을 찾으러 조금 되돌아갔다가' : '준비물을 가지러 집에 되돌아갔다가'} 다시 학교로 갔습니다. 시간과 집에서 떨어진 거리를 나타낸 그래프를 보고, 윤아가 움직인 거리는 모두 몇 m인지 구하세요.`, answer: num(v, { suffix: 'm' }), ...graph('윤아가 이동한 시간과 집에서 떨어진 거리 그래프', [30, 5, '시간(분)'], [c, 200, '거리(m)'], [[l]]), hints: ['그래프의 끝에 있는 거리만 읽으면 안 돼요. 되돌아간 거리도 윤아가 움직인 거리예요.', '올라간 부분, 내려간 부분, 다시 올라간 부분에서 세로로 변한 만큼을 각각 구해 모두 더해요.'], solution: `처음 간 거리: ${a}m\n되돌아온 거리: ${a}-${b} = ${a - b}(m)\n다시 간 거리: ${c}-${b} = ${c - b}(m)\n${a}+${a - b}+${c - b} = ${v}(m)` };
  }),
  g('readgraph.gap', 3, (r) => {
    const [v, w] = r.pick([[40, 60], [40, 80], [60, 80], [60, 100], [40, 100], [80, 100]]); const t = r.pick([25, 30, 35, 40, 45, 50, 60]); const T = 20;
    return { text: `수아와 도윤이가 집에서 동시에 출발해 같은 길을 일정한 빠르기로 걸었습니다. 처음 ${T}분 동안의 시간과 거리를 나타낸 그래프입니다. 두 사람이 이 빠르기로 계속 걷는다면, 출발한 지 ${t}분 뒤에 두 사람은 몇 m 떨어져 있나요?`, answer: num((w - v) * t, { suffix: 'm' }), ...lineFig('수아와 도윤이의 시간과 거리 그래프', [T, 5, '시간(분)'], [Math.ceil((w * T) / 400) * 400, w * T > 1600 ? 400 : 200, '거리(m)'], [[[[0, 0], [T, w * T]], { name: '수아', cls: 'c', nx: 10 }], [[[0, 0], [T, v * T]], { name: '도윤', cls: 'a', nx: 10 }]]), hints: [`그래프에 ${t}분은 없어요. 그래프에서 각자 1분에 몇 m씩 가는지 먼저 구해 보세요.`, `수아는 20분에 ${w * T}m, 도윤이는 20분에 ${v * T}m를 가요. 1분마다 두 사람 사이가 몇 m씩 벌어질까요?`], solution: `수아: ${w * T} ÷ 20 = ${w} → 1분에 ${w}m\n도윤: ${v * T} ÷ 20 = ${v} → 1분에 ${v}m\n1분마다 ${w}-${v} = ${w - v}(m)씩 벌어져요.\n${t}분 뒤: ${w - v}×${t} = ${(w - v) * t}(m)` };
  }),
  g('readgraph.tap', 3, (r) => {
    const [p, q, a, b] = r.pick(cross([2, 4, 5, 6], [2, 3, 4, 5, 8], [5, 10], [5, 10]).filter(([x, y, s, t]) => x * s + (x + y) * t <= 100 && (x * s) % 5 === 0 && ((x + y) * t) % 5 === 0 && onGrid(x * s, x * s + (x + y) * t))); const h = p * a; const H = h + (p + q) * b;
    return { text: `빈 물탱크에 A 수도만 틀어 물을 넣다가, ${a}분 뒤부터는 B 수도도 함께 틀었습니다. 시간과 물의 양을 나타낸 그래프를 보고, B 수도에서 1분에 나오는 물은 몇 L인지 구하세요. (각 수도에서 나오는 물의 양은 일정합니다.)`, answer: num(q, { suffix: 'L' }), ...graph('물탱크에 물을 넣은 시간과 물의 양 그래프', [a + b, a + b > 12 ? 5 : a + b > 10 ? 3 : 1, '시간(분)'], [H, H > 60 ? 20 : 10, '물의 양(L)'], [[[[0, 0], [a, h], [a + b, H]]]]), hints: [`처음 ${a}분은 A 혼자, 그 뒤는 A와 B가 함께 넣은 거예요.`, '두 구간에서 각각 1분에 몇 L씩 늘어나는지 구한 다음, 두 값을 비교해 보세요.'], solution: `A만 틀 때: ${h} ÷ ${a} = ${p} → 1분에 ${p}L\n함께 틀 때: ${H}-${h} = ${H - h}, ${H - h} ÷ ${b} = ${p + q} → 1분에 ${p + q}L\nB: ${p + q}-${p} = ${q}(L)` };
  }),
  g('readgraph.cycle', 3, (r) => {
    const T = r.pick([20, 40]); const D0 = r.pick([4, 8, 12]); const q = r.int(0, 3); const n = r.int(3, 6); const t = n * T + (q * T) / 4; const v = [0, D0 / 2, D0, D0 / 2][q];
    return { text: `셔틀버스가 학교와 역 사이를 쉬지 않고 같은 빠르기로 왔다 갔다 합니다. 시간과 학교에서 떨어진 거리를 나타낸 그래프입니다. 이 움직임이 계속 되풀이될 때, 출발한 지 ${t}분 뒤에 버스는 학교에서 몇 km 떨어져 있나요?`, answer: num(v, { suffix: 'km' }), ...graph('셔틀버스의 시간과 학교에서 떨어진 거리 그래프', [2 * T, T / 4, '시간(분)'], [D0, D0 / 4, '거리(km)'], [[[[0, 0], [T / 2, D0], [T, 0], [1.5 * T, D0], [2 * T, 0]]]], ' 그 뒤로도 같은 모양이 되풀이돼요.'), hints: ['그래프의 같은 모양이 몇 분마다 되풀이되는지 먼저 찾아요.', `${T}분마다 처음으로 돌아와요. ${t}분에서 ${T}분씩 빼고 남은 시간의 거리를 그래프에서 읽어요.`], solution: `${T}분마다 같은 모양이 되풀이돼요.\n${q ? `${t} = ${T}×${n}+${(q * T) / 4}이므로 ${(q * T) / 4}분일 때와 같아요.\n그래프에서 ${(q * T) / 4}분일 때의 거리는 ${v}km` : `${t} = ${T}×${n}이므로 꼭 ${n}번 왕복했어요. 출발할 때와 같은 곳이에요.\n답은 0km`}` };
  }),
  g('readgraph.nostop', 3, (r) => {
    const x = r.pick(oneWay.filter((o) => o.d[3] % o.v === 0 && o.t[3] - o.d[3] / o.v > 0)); const T = x.t[3]; const n = x.d[3] / x.v;
    return { text: '은우가 집에서 할머니 댁까지 가다가 한 번 쉬고, 다시 다른 빠르기로 갔습니다. 시간과 집에서 떨어진 거리를 나타낸 그래프입니다. 은우가 쉬지 않고 처음 빠르기 그대로 갔다면 몇 분 더 빨리 도착했을까요?', answer: num(T - n, { suffix: '분' }), ...oneFig(x, '은우가 이동한 시간과 집에서 떨어진 거리 그래프'), hints: ['평평해지기 전까지의 그래프에서 1분에 몇 m를 갔는지 구해 보세요.', `처음에는 1분에 ${x.v}m씩 갔어요. 전체 ${x.d[3]}m를 이 빠르기로 가면 몇 분이 걸릴까요?`], solution: `처음 빠르기: ${x.d[1]} ÷ ${x.a} = ${x.v} → 1분에 ${x.v}m\n쉬지 않고 가면: ${x.d[3]} ÷ ${x.v} = ${n}(분)\n실제로 걸린 시간은 ${T}분\n${T}-${n} = ${T - n}(분)` };
  }),
  g('readgraph.abc', 3, (r) => {
    const [a, b, c] = [r.pick([5, 10]), r.pick([10, 15, 20]), r.pick([5, 10, 15])]; const V = r.pick([8, 10, 12, 16, 20]); const e = a + b; const E = e + c;
    const it = until(() => [r.pick([[`${a}초부터 ${e}초까지 같은 속력으로 달렸다.`, true, '속력이 변하지 않아 평평해요. 멈춘 것이 아니에요.'], [`${a}초부터 ${e}초까지 멈추어 있었다.`, false, `평평한 동안 속력은 0이 아니라 초속 ${V}m예요. 계속 달리고 있어요.`]]), r.pick([[`${e}초부터 ${E}초까지 속력이 점점 줄어들었다.`, true, '내려가는 부분은 속력이 줄어드는 때예요.'], [`${e}초부터 ${E}초까지 출발한 곳으로 되돌아왔다.`, false, '세로축은 거리가 아니라 속력이에요. 느려진 것이지 되돌아온 것이 아니에요.']]), r.pick([[`같은 속력으로 달린 거리는 ${V * b}m이다.`, true, `초속 ${V}m로 ${b}초 동안이므로 ${V}×${b} = ${V * b}(m)예요.`], [`같은 속력으로 달린 거리는 ${V * e}m이다.`, false, `같은 속력으로 달린 시간은 ${b}초이므로 ${V}×${b} = ${V * b}(m)예요.`]])], (l) => l.some((x) => x[1])); const q = abc(r, it);
    return { text: `자동차가 달린 시간과 속력을 나타낸 그래프입니다. 옳은 것을 모두 고른 것은 어느 것일까요?\n${q.list}`, answer: q.answer, ...graph('자동차가 달린 시간과 속력 그래프', [E, 5, '시간(초)'], [V + V / 4, V / 4, '속력(초속 m)'], [[[[0, 0], [a, V], [e, V], [E, 0]]]]), hints: ['세로축이 무엇인지 먼저 확인해요. 거리가 아니라 속력이에요.', '속력 그래프가 평평하면 “같은 빠르기로 가는 중”이라는 뜻이에요. 속력이 0일 때만 멈춘 거예요.'], solution: q.solution };
  }),
];

// ---------- 3. 정비례 관계 ----------
const acts = {
  d: ['한 권에 800원인 공책 x권의 값 y원', '한 변의 길이가 x cm인 정사각형의 둘레 y cm', '시속 60km로 x시간 동안 달린 거리 y km', '1분에 5L씩 나오는 수도를 x분 동안 틀었을 때 나온 물 y L', '한 개에 20g인 구슬 x개의 무게 y g', '밑변이 8cm인 삼각형의 높이 x cm와 넓이 y cm^2'],
  i: ['넓이가 36cm^2인 직사각형의 가로 x cm와 세로 y cm', '60km 거리를 시속 x km로 갈 때 걸리는 시간 y시간', '주스 2L를 x명이 똑같이 나눌 때 한 명이 마시는 양 y L', '연필 48자루를 x명에게 똑같이 나누어 줄 때 한 명이 받는 y자루', '100쪽인 책을 매일 x쪽씩 읽을 때 다 읽는 데 걸리는 y일', '20L 물통을 1분에 x L씩 채울 때 가득 찰 때까지 걸리는 y분'],
  n: ['동생의 나이 x살과 동생보다 3살 많은 나의 나이 y살', '한 변의 길이가 x cm인 정사각형의 넓이 y cm^2', '200쪽인 책을 x쪽 읽고 남은 y쪽', '길이가 30cm인 양초가 x cm 타고 남은 길이 y cm', '하루 24시간 중 낮의 길이 x시간과 밤의 길이 y시간'],
};
const whyS = (s) => (acts.d.includes(s) ? 'x가 2배가 되면 y도 2배가 돼요' : acts.i.includes(s) ? 'x가 2배가 되면 y는 1/2배가 돼요(x×y가 일정)' : 'x가 2배가 되어도 y가 2배나 1/2배가 되지 않아요');
const slopes = [[1, 1], [2, 1], [3, 1], [4, 1], [1, 2], [3, 2], [5, 2], [1, 3], [2, 3], [4, 3], [3, 4], [5, 4]].flatMap(([n, d]) => [[n, d], [-n, d]]);
const FA = ([n, d]) => frac(n, d);
const onLine = slopes.filter(([n, d]) => Math.max(Math.abs(n), d) <= 5);
const truth = (r, T, F) => { const t = r.pick(T); const f = r.shuffle(F).slice(0, 3); return { answer: choice(r, t, f.map((x) => x[0])), solution: `옳은 것: ${t}\n${f.map(([s, why]) => `✗ ${s} ${why}`).join('\n')}` }; };
const LN = ['첫째 줄', '둘째 줄', '셋째 줄', '넷째 줄'];
const mistake = (r, dir, [x, y, a, X, val]) => { // 네 줄 풀이에서 처음으로 틀린 줄
  const k = r.int(0, 3); const good = dir ? ['y = ax로 놓는다.', `x = ${x}, y = ${y}을(를) 넣으면 ${y} = a×${par(x)}이다.`, `a = ${a}이다.`, `x = ${X}일 때 y = ${par(a)}×${par(X)} = ${val}이다.`] : ['y = a/x로 놓는다.', `x = ${x}, y = ${y}을(를) 넣으면 a = ${par(x)}×${par(y)}이다.`, `a = ${a}이다.`, `x = ${X}일 때 y = ${par(a)} ÷ ${par(X)} = ${val}이다.`];
  const bad = dir ? [`y = a/x로 놓는다.`, `x = ${x}, y = ${y}을(를) 넣으면 ${x} = a×${par(y)}이다.`, `a = ${frac(x, y)}이다.`, `x = ${X}일 때 y = ${par(a)}+${par(X)} = ${Number(a) + X}이다.`] : ['y = ax로 놓는다.', `x = ${x}, y = ${y}을(를) 넣으면 a = ${par(y)} ÷ ${par(x)}이다.`, `a = ${-Number(a)}이다.`, `x = ${X}일 때 y = ${par(a)}×${par(X)} = ${Number(a) * X}이다.`];
  return { k, lines: good.map((s, i) => (i === k ? bad[i] : s)), good };
};
const direct = [
  g('direct.table', 1, (r) => {
    const a = r.pick([2, 3, 4, 5, 6, 7, 8, 9, -2, -3, -4, -5]); const i = r.int(2, 4);
    return { text: `y가 x에 정비례할 때, □에 알맞은 수를 구하세요.\nx: 1, 2, 3, 4, 5\ny: ${range(1, 5).map((k) => (k === i + 1 ? '□' : a * k)).join(', ')}`, answer: num(a * (i + 1)), hints: ['x가 1에서 2로 2배가 될 때 y는 몇 배가 되었나요?', `x가 1일 때 y가 ${a}이에요. x가 ${i + 1}배가 되면 y도 똑같이 ${i + 1}배가 돼요.`], solution: `y는 언제나 x의 ${a}배예요.\nx = ${i + 1}일 때 ${par(a)}×${i + 1} = ${a * (i + 1)}` };
  }),
  g('direct.scene', 1, (r) => {
    const [t, a] = r.pick([...[500, 700, 900, 1200].map((n) => [`한 개에 ${n}원인 빵 x개의 값을 y원이라고 할 때`, n]), ...[3, 5, 8, 12].map((n) => [`물이 1분에 ${n}L씩 나오는 수도를 x분 동안 틀었을 때 나온 물의 양을 y L라고 할 때`, n]), ...[4, 50, 60, 80].map((n) => [`시속 ${n}km로 x시간 동안 간 거리를 y km라고 할 때`, n]), ...[3, 5, 6, 8].map((n) => [`한 변의 길이가 x cm인 정${{ 3: '삼', 5: '오', 6: '육', 8: '팔' }[n]}각형의 둘레를 y cm라고 할 때`, n])]);
    return { text: `${t}, y를 x에 대한 식으로 나타내세요.`, answer: Y(`${a}x`), hints: ['x가 1이면 y는 얼마인가요? 2이면요? 표를 만들어 보세요.', `x가 1 늘어날 때마다 y는 ${a}씩 늘어나요. y는 언제나 x의 몇 배일까요?`], solution: `x = 1이면 y = ${a}, x = 2이면 y = ${2 * a}\ny는 언제나 x의 ${a}배\ny = ${a}x` };
  }),
  g('direct.which', 1, (r) => {
    const [a, b, c] = [r.int(2, 9), r.int(2, 9), r.int(1, 9)]; const right = r.pick([ax(a), ax(-a), ax(`1/${a}`), ax(`-1/${a}`)]);
    const w = r.shuffle([`${b}/x`, `-${b}/x`, `x+${c}`, `${b}x-${c}`, `${c}-x`]).slice(0, 3);
    return { text: '다음 중 y가 x에 정비례하는 것은 어느 것일까요?', answer: choice(r, `y = ${right}`, w.map((s) => `y = ${s}`)), hints: ['정비례하는 식은 y = (0이 아닌 수)×x 모양이에요.', 'x에 1과 2를 넣어 보세요. y도 2배가 되는 식을 찾아요. 더하거나 빼는 수가 있으면 어떻게 될까요?'], solution: `y = ax 모양은 y = ${right}뿐이에요.\n나머지는 x를 나누는 수로 쓰거나, 더하고 빼는 수가 있어서 x가 2배가 되어도 y가 2배가 되지 않아요.` };
  }),
  g('direct.value', 1, (r) => {
    const [n, d] = r.pick(slopes); const x = d * nz(r, 4); const y = (n * x) / d;
    return { text: `y = ${ax(frac(n, d))}에서 x = ${x}일 때, y의 값을 구하세요.`, answer: num(y, { prefix: 'y =' }), hints: [`x 자리에 ${x}을(를) 넣어 보세요. 음수는 괄호로 묶어요.`, `${par(frac(n, d))}×${par(x)}을(를) 계산해요. 부호를 먼저 정하면 쉬워요.`], solution: `x 자리에 ${x}을(를) 넣어요.\ny = ${par(frac(n, d))}×${par(x)} = ${y}` };
  }),
  g('direct.expr', 2, (r) => {
    const [n, d] = r.pick(slopes); const k = r.pick([1, 2, 3, -1, -2, -3]); const x = d * k; const y = n * k; const a = frac(n, d);
    return { text: `y가 x에 정비례하고, x = ${x}일 때 y = ${y}입니다. y를 x에 대한 식으로 나타내세요.`, answer: Y(ax(a)), hints: ['정비례하면 y = ax로 놓을 수 있어요. a만 찾으면 돼요.', `x에 ${x}, y에 ${y}을(를) 넣으면 ${y} = a×${par(x)}이에요.`], solution: `y = ax로 놓고 x = ${x}, y = ${y}을(를) 넣으면\n${y} = a×${par(x)}\na = ${y} ÷ ${par(x)} = ${a}\ny = ${ax(a)}` };
  }),
  g('direct.pass', 2, (r) => {
    const [n, d] = r.pick(slopes); const k = nz(r, 4); const x = d * k; const y = n * k; const a = frac(n, d); const back = frac(d, n);
    return { text: `점 (k, ${y})이 y = ${ax(a)}의 그래프 위에 있을 때, k의 값을 구하세요.`, answer: num(x, { prefix: 'k =' }), hints: ['점이 그래프 위에 있으면, 그 점의 좌표를 식에 넣었을 때 등식이 맞아요.', `앞의 수는 x, 뒤의 수는 y예요. x 자리에 k, y 자리에 ${y}을(를) 넣어 방정식을 만들어요.`], solution: `x = k, y = ${y}을(를) 넣으면 ${y} = ${poly([[a, 'k']])}\nk = ${y}×${par(back)} = ${x}` };
  }),
  g('direct.graph', 2, (r) => {
    const [n, d] = r.pick(onLine.filter(([a, b]) => Math.abs(a) <= 5 && !(Math.abs(a) === 1 && b === 1))); const s = r.pick([1, -1]); const [p, q] = [d * s, n * s]; const a = frac(n, d);
    return { text: '그림은 원점과 점 A를 지나는 직선 모양의 정비례 관계 그래프입니다. y를 x에 대한 식으로 나타내세요.', answer: Y(ax(a)), ...plane(`원점과 점 A를 지나는 직선. 점 A는 원점에서 ${move(p, q)}.`, { points: [[p, q, 'A', { dx: 14, dy: n * d > 0 ? 14 : -4 }]], draw: (X, Yy) => lineIn(X, Yy, n / d, [-5, 5], [-5, 5]) }), hints: ['원점을 지나는 직선이니 y = ax로 놓을 수 있어요. 점 A의 좌표를 읽어 보세요.', `점 A의 좌표는 ${P(p, q)}이에요. x와 y 자리에 넣어 a를 구해요.`], solution: `점 A의 좌표는 ${P(p, q)}\ny = ax에 넣으면 ${q} = a×${par(p)}\na = ${a}\ny = ${ax(a)}` };
  }),
  g('direct.true', 2, (r) => {
    const a = r.pick([2, 3, 4, 5]); const pos = r.int(0, 1); const c = pos ? a : -a; const q = truth(r, ['원점을 지나는 직선이다.', pos ? '제1사분면과 제3사분면을 지난다.' : '제2사분면과 제4사분면을 지난다.', pos ? 'x의 값이 커지면 y의 값도 커진다.' : 'x의 값이 커지면 y의 값은 작아진다.', `점 ${P(2, 2 * c)}을(를) 지난다.`], [[pos ? '제2사분면과 제4사분면을 지난다.' : '제1사분면과 제3사분면을 지난다.', `x가 1이면 y는 ${c}이에요.`], [pos ? 'x의 값이 커지면 y의 값은 작아진다.' : 'x의 값이 커지면 y의 값도 커진다.', `x가 1, 2일 때 y는 ${c}, ${2 * c}이에요.`], [`점 ${P(c, 1)}을(를) 지난다.`, `x = ${c}일 때 y = ${c * c}이에요.`], ['두 축과 만나지 않는 곡선이다.', '원점을 지나는 직선이에요.'], [`점 ${P(0, c)}을(를) 지난다.`, 'x = 0이면 y = 0이에요.']]);
    return { text: `y = ${ax(c)}의 그래프에 대한 설명으로 옳은 것은 어느 것일까요?`, answer: q.answer, hints: ['x에 0, 1, 2를 넣어 점 세 개를 찍고, 그래프를 직접 그려 보세요.', '점의 좌표가 나오면 앞의 수를 x에 넣어 뒤의 수가 나오는지 확인해요.'], solution: q.solution };
  }),
  g('direct.not', 2, (r) => {
    const [n, d] = r.pick(slopes.filter(([a, b]) => Math.abs(a) !== b)); const ks = r.shuffle([-3, -2, -1, 1, 2, 3]).slice(0, 4); const ok = ks.slice(0, 3).map((k) => [d * k, n * k]); const [x, y] = [d * ks[3], n * ks[3]]; const bad = r.pick([[y, x], [x, -y]]); const a = frac(n, d); const v = (p) => (n * p) / d;
    return { text: `다음 중 y = ${ax(a)}의 그래프 위의 점이 아닌 것은 어느 것일까요?`, answer: choice(r, P(...bad), ok.map((p) => P(...p))), hints: ['순서쌍의 앞의 수를 x에 넣어 보세요. 뒤의 수가 나오면 그래프 위의 점이에요.', `예를 들어 ${P(...ok[0])}은(는) ${par(a)}×${par(ok[0][0])} = ${ok[0][1]}이므로 그래프 위의 점이에요. 부호와 순서를 잘 봐요.`], solution: `x = ${bad[0]}일 때 y = ${frac(n * bad[0], d)}이에요.\n그런데 점의 y좌표는 ${bad[1]}이므로 ${P(...bad)}은(는) 그래프 위의 점이 아니에요.` };
  }),
  g('direct.sit', 2, (r) => {
    const t = r.pick(acts.d); const w = r.shuffle([...r.shuffle(acts.i).slice(0, 2), ...r.shuffle(acts.n).slice(0, 2)]).slice(0, 3);
    return { text: '다음 중 y가 x에 정비례하는 것은 어느 것일까요?', answer: choice(r, t, w), hints: ['x가 1에서 2로 2배가 될 때 y도 2배가 되는지 하나씩 살펴보세요.', '“똑같이 나눈다”와 “남은 것”은 정비례가 아니에요. x에 1, 2를 넣어 y를 직접 구해 보세요.'], solution: [t, ...w].map((s) => `${s === t ? '○' : '✗'} ${s}: ${whyS(s)}.`).join('\n') };
  }),
  g('direct.steep', 3, (r) => {
    const l = r.shuffle([r.pick([[2, 1], [3, 1], [4, 1]]), r.pick([[1, 2], [2, 3], [1, 3]]), r.pick([[-1, 2], [-2, 3], [-1, 3]]), r.pick([[-2, 1], [-3, 1], [-4, 1]])]); const v = l.map(([n, d]) => n / d); const m = r.int(0, 3); const i = m === 0 ? v.indexOf(Math.max(...v)) : m === 1 ? v.indexOf(Math.min(...v)) : r.int(0, 3);
    return { text: `원점을 지나는 네 직선은 모두 y = ax의 그래프입니다. ${m === 0 ? 'a의 값이 가장 큰 그래프는' : m === 1 ? 'a의 값이 가장 작은 그래프는' : `y = ${ax(FA(l[i]))}의 그래프는`} 어느 것일까요?`, answer: { kind: 'choice', options: [...GA], index: i }, ...plane(l.map(([n, d], j) => `직선 ${GA[j]}은(는) 원점과 점 ${P(d, n)}을(를) 지나요.`).join(' '), { draw: (X, Yy) => l.map(([n, d], j) => { const a = n / d; const h = Math.min(5, 5 / Math.abs(a)); const z = Math.hypot(1, a); return [lineIn(X, Yy, a, [-5, 5], [-5, 5], { cls: 'abcd'[j] }), D.text(X(h) + 13 / z, Yy(a * h) - (13 * a) / z + 5, GA[j], { size: 15, cls: 'abcd'[j] })]; }) }),
      hints: ['오른쪽 위로 올라가면 a가 양수, 오른쪽 아래로 내려가면 a가 음수예요.', m === 1 ? 'a가 음수일 때는 y축에 가까울수록 a의 값이 작아요(절댓값은 커요).' : m === 0 ? 'a가 양수일 때는 y축에 가까울수록 a의 값이 커요.' : `x에 ${l[i][1]}을(를) 넣으면 y가 얼마인지 구해, 그 점을 지나는 직선을 찾아요.`], solution: `${l.map((s, j) => `${GA[j]}: 점 ${P(s[1], s[0])}을(를) 지나므로 a = ${FA(s)}`).join('\n')}\n답은 ${GA[i]}` };
  }),
  g('direct.two', 3, (r) => {
    const [n, d] = r.pick(slopes.filter(([, b]) => b <= 3)); const [k, l, m] = r.shuffle([-3, -2, -1, 1, 2, 3, 4]).slice(0, 3); const a = frac(n, d); const A = n * l; const B = d * m;
    return { text: `정비례 관계 y = ax의 그래프가 세 점 ${P(d * k, n * k)}, (${d * l}, p), (q, ${n * m})을(를) 모두 지납니다. p+q의 값을 구하세요.`, answer: num(A + B), hints: ['좌표를 모두 아는 점이 하나 있어요. 그 점으로 식부터 완성해요.', `y = ${ax(a)}이에요. x = ${d * l}을(를) 넣으면 p, y = ${n * m}을(를) 넣으면 q가 나와요.`.replace('x이에요', 'x예요')], solution: `점 ${P(d * k, n * k)}을(를) 넣으면 a = ${a}, 식은 y = ${ax(a)}\np = ${par(a)}×${par(d * l)} = ${A}\n${n * m} = ${poly([[a, 'q']])}이므로 q = ${B}\np+q = ${A + B}` };
  }),
  g('direct.area', 3, (r) => {
    const [p, a] = r.pick(cross([4, 6, 8], [[1, 1], [2, 1], [3, 1], [1, 2], [3, 2], [5, 2], [1, 4], [3, 4], [5, 4], [2, 3], [4, 3]]).filter(([x, [n, d]]) => (n * x) % d === 0 && (n * x) / d <= 9 && (n * x) / d >= 2)); const h = (a[0] * p) / a[1]; const s = (p * h) / 2;
    return { text: `점 A는 y = ax의 그래프 위의 점이고, 점 B${P(p, 0)}은(는) 점 A에서 x축에 수직으로 내려 그은 선이 x축과 만나는 점입니다. 직각삼각형 OAB의 넓이가 ${s}일 때, a의 값을 구하세요.`, answer: num(FA(a), { prefix: 'a =' }), ...plane(`y = ax의 그래프 위의 점 A와 x축 위의 점 B${P(p, 0)}, 원점 O를 이은 직각삼각형. 직각은 B에 있고, 점 A는 B의 바로 위에 있어요. 삼각형의 넓이는 ${s}. (모양을 보여 주는 그림이라 세로 눈금은 없어요.)`, { x: [0, 9], y: [0, 9], grid: false, every: 20, draw: (X, Yy) => { const t = p * 0.85; return [D.poly([[X(0), Yy(0)], [X(p), Yy(0)], [X(p), Yy(t)]], { cls: 'b f' }), D.seg([X(0), Yy(0)], [X(p + 1), Yy((p + 1) * 0.85)], { cls: 'a' }), D.right([X(p), Yy(0)], [X(0), Yy(0)], [X(p), Yy(t)], { r: 10 }), D.dot(X(p), Yy(t), 'A', { dx: -8, dy: -10, cls: 'c' }), D.dot(X(p), Yy(0), 'B', { dx: 12, dy: -7, cls: 'c' }), D.text(X(p), Yy(0) + 16, p, { size: 13 })]; } }),
      hints: [`밑변 OB의 길이는 ${p}이에요. 넓이를 알면 높이 AB를 구할 수 있어요.`, `1/2×${p}×(높이) = ${s}이에요. 높이가 점 A의 y좌표예요. A의 좌표를 y = ax에 넣어요.`], solution: `1/2×${p}×(높이) = ${s}이므로 높이는 ${h}\n점 A의 좌표는 ${P(p, h)}\ny = ax에 넣으면 ${h} = a×${p}\na = ${FA(a)}` };
  }),
  g('direct.mistake', 3, (r) => {
    const a = r.pick([2, 3, 4, 5, -2, -3, -4]); const x = r.pick([2, 3, 4, -2, -3]); const X = r.pick([5, 6, 7, 8, 10]); const m = mistake(r, true, [x, a * x, `${a}`, X, a * X]);
    return { text: `다음은 “y가 x에 정비례하고 x = ${x}일 때 y = ${a * x}이다. x = ${X}일 때 y의 값은?”을 콩이가 푼 것입니다. 처음으로 틀린 줄은 어느 것일까요?\n${m.lines.map((s, i) => `${i + 1}. ${s}`).join('\n')}`, answer: { kind: 'choice', options: [...LN], index: m.k }, hints: ['먼저 혼자 풀어 본 다음, 콩이의 풀이와 한 줄씩 비교해 보세요.', '정비례 식의 모양, 넣는 자리, 나눗셈, 마지막 곱셈을 차례로 확인해요. 가장 먼저 틀린 줄을 골라요.'], solution: `${LN[m.k]}이 처음으로 틀렸어요.\n바르게 쓰면: ${m.good[m.k]}\n올바른 답은 y = ${a * X}` };
  }),
  g('direct.lattice', 3, (r) => {
    const [n, d] = r.pick([[1, 2], [3, 2], [5, 2], [1, 3], [2, 3], [4, 3], [3, 4], [5, 4], [2, 5], [3, 5]]); const N = r.pick([20, 25, 30, 40, 50]); const k = Math.floor(N / d); const a = frac(n, d);
    return { text: `y = ${ax(a)}의 그래프 위의 점 중에서, x좌표와 y좌표가 모두 자연수이고 x좌표가 ${N} 이하인 점은 모두 몇 개인지 구하세요.`, answer: num(k, { suffix: '개' }), hints: ['x에 1, 2, 3, …을 차례로 넣어 보세요. y가 자연수가 되는 때는 언제인가요?', `분모 ${d}이(가) 약분되어 없어져야 해요. x가 어떤 수의 배수여야 할까요?`], solution: `y가 자연수가 되려면 x가 ${d}의 배수여야 해요.\n${N} 이하의 ${d}의 배수: ${k < 6 ? range(1, k).map((i) => i * d).join(', ') : `${d}, ${2 * d}, ${3 * d}, …, ${k * d}`}\n모두 ${k}개` };
  }),
];

// ---------- 4. 반비례 관계 ----------
const divs = (n) => range(1, n).filter((x) => n % x === 0);
const invs = [6, 8, 10, 12, 15, 16, 18, 20, 24, 30, 36].flatMap((k) => [k, -k]);
const midDivs = (k) => divs(Math.abs(k)).filter((x) => x > 1 && x < Math.abs(k));
const inverse = [
  g('inverse.table', 1, (r) => {
    const a = r.pick([12, 24, 36, 48, 60, -12, -24, -36]); const xs = [1, 2, 3, 4, 6]; const i = r.int(1, 4);
    return { text: `y가 x에 반비례할 때, □에 알맞은 수를 구하세요.\nx: ${xs.join(', ')}\ny: ${xs.map((k, j) => (j === i ? '□' : a / k)).join(', ')}`, answer: num(a / xs[i]), hints: ['위아래로 짝지은 x와 y를 곱해 보세요. 어떤 규칙이 보이나요?', `x와 y의 곱은 언제나 ${a}이에요. ${xs[i]}×□가 ${a}이(가) 되어야 해요.`], solution: `x×y는 언제나 ${a}\n${xs[i]}×□ = ${a}이므로 □ = ${a} ÷ ${xs[i]} = ${a / xs[i]}` };
  }),
  g('inverse.scene', 1, (r) => {
    const [t, a] = r.pick([...[18, 24, 40, 60].map((n) => [`넓이가 ${n}cm^2인 직사각형의 가로를 x cm, 세로를 y cm라고 할 때`, n]), ...[30, 48, 72].map((n) => [`사탕 ${n}개를 x명에게 똑같이 나누어 줄 때 한 명이 받는 사탕을 y개라고 하면`, n]), ...[90, 120, 200].map((n) => [`${n}km 떨어진 곳까지 시속 x km로 갈 때 걸리는 시간을 y시간이라고 하면`, n]), ...[100, 150].map((n) => [`${n}L 물탱크에 물을 1분에 x L씩 넣어 가득 채우는 데 걸리는 시간을 y분이라고 하면`, n])]);
    return { text: `${t}, y를 x에 대한 식으로 나타내세요.`, answer: Y(inv(a)), hints: ['x에 1, 2, 3을 넣어 y를 구해 보세요. x와 y를 어떻게 하면 늘 같은 수가 나오나요?', `x와 y의 곱이 언제나 ${a}이에요. y만 남기려면 양쪽을 무엇으로 나누어야 할까요?`], solution: `x×y = ${a}(으)로 일정해요.\n양쪽을 x로 나누면\ny = ${inv(a)}` };
  }),
  g('inverse.which', 1, (r) => {
    const [a, b, c] = [r.int(2, 20), r.int(2, 9), r.int(1, 9)]; const right = r.pick([`y = ${a}/x`, `y = -${a}/x`, `xy = ${a}`, `xy = -${a}`]); const w = r.shuffle([`y = 1/${b}x`, `y = -${b}x`, `x+y = ${a}`, `y = x-${c}`, `y = ${b}x`]).slice(0, 3);
    return { text: '다음 중 y가 x에 반비례하는 것은 어느 것일까요?', answer: choice(r, right, w), hints: ['반비례하면 x와 y의 곱이 일정해요.', 'x에 1과 2를 넣어 보세요. y가 1/2배로 줄어드는 식을 찾아요. 1/3x처럼 x가 옆에 곱해진 식은 정비례예요.'], solution: `x와 y의 곱이 일정한 것은 ${right}뿐이에요.\n나머지는 x에 1과 2를 넣어 보면 x×y의 값이 달라져요.` };
  }),
  g('inverse.value', 1, (r) => {
    const a = r.pick(invs); const x = r.pick(midDivs(a)) * r.pick([1, -1]);
    return { text: `y = ${inv(a)}에서 x = ${x}일 때, y의 값을 구하세요.`, answer: num(a / x, { prefix: 'y =' }), hints: [`x 자리에 ${x}을(를) 넣어요. x는 나누는 수예요.`, `${par(a)} ÷ ${par(x)}을(를) 계산해요. 부호부터 정해 보세요.`], solution: `x 자리에 ${x}을(를) 넣어요.\ny = ${par(a)} ÷ ${par(x)} = ${a / x}` };
  }),
  g('inverse.expr', 2, (r) => {
    const a = r.pick(invs); const x = r.pick(midDivs(a)) * r.pick([1, -1]);
    return { text: `y가 x에 반비례하고, x = ${x}일 때 y = ${a / x}입니다. y를 x에 대한 식으로 나타내세요.`, answer: Y(inv(a)), hints: ['반비례하면 y = a/x로 놓을 수 있어요. a는 x와 y의 곱이에요.', `a = ${par(x)}×${par(a / x)}이에요. 부호를 조심해요.`], solution: `y = a/x이면 a = x×y\na = ${par(x)}×${par(a / x)} = ${a}\ny = ${inv(a)}` };
  }),
  g('inverse.pass', 2, (r) => {
    const a = r.pick(invs); const x = r.pick(midDivs(a)) * r.pick([1, -1]);
    return { text: `점 (k, ${a / x})이 y = ${inv(a)}의 그래프 위에 있을 때, k의 값을 구하세요.`, answer: num(x, { prefix: 'k =' }), hints: ['그래프 위의 점은 x좌표와 y좌표를 곱하면 언제나 같은 수가 나와요.', `k×${par(a / x)} = ${a}이에요. 나눗셈으로 k를 구해요.`], solution: `그래프 위의 점은 x×y = ${a}\nk×${par(a / x)} = ${a}\nk = ${par(a)} ÷ ${par(a / x)} = ${x}` };
  }),
  g('inverse.graph', 2, (r) => {
    const [a, p] = r.pick([[4, 1], [4, 2], [6, 2], [6, 3], [8, 2], [8, 4], [10, 2], [10, 5], [12, 3], [12, 4], [15, 3], [15, 5], [3, 1], [3, 3], [5, 1], [5, 5]]); const s = r.pick([1, -1]); const t = r.pick([1, -1]); const x = p * s; const y = (a / p) * s * t; const k = a * t;
    return { text: '그림은 점 A를 지나는 반비례 관계의 그래프입니다. y를 x에 대한 식으로 나타내세요.', answer: Y(inv(k)), ...plane(`두 축에 가까워지지만 만나지 않는 한 쌍의 곡선. 점 A는 곡선 위에 있고 원점에서 ${move(x, y)}.`, { points: [[x, y, 'A', { dx: s * 13, dy: y > 0 ? -5 : 15 }]], draw: (X, Yy) => hyper(X, Yy, k, 5.3) }), hints: ['점 A의 좌표를 읽어 보세요. 왼쪽과 아래는 음수예요.', `점 A의 좌표는 ${P(x, y)}이에요. y = a/x에서 a는 x좌표와 y좌표의 곱이에요.`], solution: `점 A의 좌표는 ${P(x, y)}\na = ${par(x)}×${par(y)} = ${k}\ny = ${inv(k)}` };
  }),
  g('inverse.true', 2, (r) => {
    const a = r.pick([6, 8, 10, 12, 18, 20]); const pos = r.int(0, 1); const c = pos ? a : -a; const q = truth(r, ['x축과도 y축과도 만나지 않는다.', pos ? '제1사분면과 제3사분면을 지난다.' : '제2사분면과 제4사분면을 지난다.', `점 ${P(2, c / 2)}을(를) 지난다.`, '한 쌍의 매끄러운 곡선이다.', pos ? 'x > 0일 때, x의 값이 커지면 y의 값은 작아진다.' : 'x > 0일 때, x의 값이 커지면 y의 값도 커진다.'], [['원점을 지난다.', 'x = 0으로는 나눌 수 없어서 원점을 지나지 않아요.'], [pos ? '제2사분면과 제4사분면을 지난다.' : '제1사분면과 제3사분면을 지난다.', `x가 1이면 y는 ${c}이에요.`], [`점 ${P(2, 2 * c)}을(를) 지난다.`, `x = 2일 때 y = ${c / 2}이에요.`], ['x좌표가 0인 점을 지난다.', '0으로는 나눌 수 없어요.'], ['원점을 지나는 직선이다.', '두 축에 점점 가까워지는 곡선이에요.']]);
    return { text: `y = ${inv(c)}의 그래프에 대한 설명으로 옳은 것은 어느 것일까요?`, answer: q.answer, hints: ['x에 1, 2, -1, -2를 넣어 점 네 개를 찍어 보세요.', 'x에 0을 넣을 수 있을까요? 0으로 나눌 수 있는지 생각해 보세요.'], solution: q.solution };
  }),
  g('inverse.sit', 2, (r) => {
    const t = r.pick(acts.i); const w = r.shuffle([...r.shuffle(acts.d).slice(0, 2), ...r.shuffle(acts.n).slice(0, 2)]).slice(0, 3);
    return { text: '다음 중 y가 x에 반비례하는 것은 어느 것일까요?', answer: choice(r, t, w), hints: ['x가 2배가 될 때 y가 1/2배로 줄어드는 것을 찾아요. “줄어든다”고 모두 반비례는 아니에요.', 'x와 y를 곱했을 때 늘 같은 수(전체 양)가 되는지 확인해 보세요.'], solution: [t, ...w].map((s) => `${s === t ? '○' : '✗'} ${s}: ${whyS(s)}.`).join('\n') };
  }),
  g('inverse.pairs', 2, (r) => {
    const k = r.pick([12, 18, 24, 30, 36, 40]); const d = divs(k).filter((x) => x <= 12); const [a, b, c] = r.shuffle(d).slice(0, 3).sort((x, y) => x - y); const f = (l) => l.map(([x, y]) => P(x, y)).join(', '); const m = r.int(2, 5); const n = r.int(13, 20); const wrong = [f([1, 2, 3].map((x) => [x, m * x])), f([a, b, c].map((x) => [x, n - x])), f([[a, k / a], [b, k / b], [c, k / c + 2]])];
    return { text: '다음은 어떤 관계에서 x와 y의 값을 순서쌍 (x, y)로 나타낸 것입니다. y가 x에 반비례하는 것은 어느 것일까요?', answer: choice(r, f([a, b, c].map((x) => [x, k / x])), wrong), hints: ['순서쌍마다 두 수를 곱해 보세요.', '세 순서쌍의 곱이 모두 같은 것이 반비례예요. 합이 같은 것과 헷갈리지 마세요.'], solution: `${[a, b, c].map((x) => `${x}×${k / x} = ${k}`).join(', ')}\n곱이 모두 ${k}(으)로 같아서 반비례예요. 나머지는 곱이 서로 달라요.` };
  }),
  g('inverse.times', 2, (r) => {
    const k = r.int(2, 9); const m = r.pick(range(2, 9).filter((x) => x !== k)); const dn = r.int(0, 1); const right = dn ? `${k}배가 된다.` : `1/${k}배가 된다.`;
    return { text: `y가 x에 반비례합니다. x의 값이 ${dn ? `1/${k}` : k}배가 되면 y의 값은 어떻게 될까요?`, answer: choice(r, right, [dn ? `1/${k}배가 된다.` : `${k}배가 된다.`, `${k}만큼 ${dn ? '커진' : '작아진'}다.`, '변하지 않는다.']), hints: ['반비례하면 x와 y의 곱은 변하지 않아요. 한쪽이 커지면 다른 쪽은 어떻게 되어야 할까요?', `y = ${12 * k}/x에서 x = ${dn ? k : 1}일 때와 x = ${dn ? 1 : k}일 때의 y를 구해 비교해 보세요.`], solution: `x×y가 일정하므로 x가 ${dn ? `1/${k}` : k}배가 되면 y는 거꾸로 ${dn ? k : `1/${k}`}배가 돼요.\n예: y = ${12 * k}/x에서 x가 ${dn ? k : 1}이면 y는 ${dn ? 12 : 12 * k}, x가 ${dn ? 1 : k}이면 y는 ${dn ? 12 * k : 12}` };
  }),
  g('inverse.lattice', 3, (r) => {
    const a = r.pick([6, 8, 9, 10, 12, 14, 15, 16, 18, 20, 24, 30]) * r.pick([1, -1]); const d = divs(Math.abs(a));
    return { text: `y = ${inv(a)}의 그래프 위의 점 중에서 x좌표와 y좌표가 모두 정수인 점은 모두 몇 개인지 구하세요.`, answer: num(2 * d.length, { suffix: '개' }), hints: [`y가 정수가 되려면 x가 ${Math.abs(a)}을(를) 나누어떨어지게 해야 해요. 1단원의 약수를 떠올려 보세요.`, `x는 ${Math.abs(a)}의 약수예요. 그런데 x가 음수인 점도 있다는 것을 잊지 마세요.`], solution: `x는 ${Math.abs(a)}의 약수이거나 그 약수에 -를 붙인 수\n${Math.abs(a)}의 약수: ${d.join(', ')} → ${d.length}개\n음수까지 생각하면 ${d.length}×2 = ${2 * d.length}(개)` };
  }),
  g('inverse.rect', 3, (r) => {
    const [p, q] = r.pick([[2, 3], [3, 2], [2, 4], [4, 2], [3, 4], [4, 3], [4, 4], [3, 3], [2, 5], [5, 2], [5, 3], [3, 5]]); const s = r.pick([1, -1]); const t = r.pick([1, -1]); const k = p * q * s * t; const Q = quad(s, t);
    return { text: `점 P는 y = a/x의 그래프 위의 점이고 ${Q4[Q - 1]}에 있습니다. 점 P에서 x축과 y축에 각각 수직으로 선을 그어 만든 직사각형의 넓이가 ${p * q}일 때, a의 값을 구하세요.`, answer: num(k, { prefix: 'a =' }), ...plane(`${Q4[Q - 1]}에 있는 곡선 위의 점 P, 그리고 P에서 두 축에 수직으로 선을 그어 만든 직사각형. 직사각형의 넓이는 ${p * q}. (눈금은 없어요.)`, { grid: false, every: 20, draw: (X, Yy) => [hyper(X, Yy, k * 0.4225, 5), D.poly([[X(0), Yy(0)], [X(p * s * 0.65), Yy(0)], [X(p * s * 0.65), Yy(q * t * 0.65)], [X(0), Yy(q * t * 0.65)]], { cls: 'b f' }), D.dot(X(p * s * 0.65), Yy(q * t * 0.65), 'P', { cls: 'c', dx: 12 * s, dy: t > 0 ? -8 : 16 })] }),
      hints: ['점 P의 좌표를 (x, y)라고 하면, 직사각형의 가로와 세로는 x와 y의 절댓값이에요.', `x×y의 절댓값이 ${p * q}이에요. ${Q4[Q - 1]}에서 x×y는 양수일까요, 음수일까요?`], solution: `a = x×y이고, 직사각형의 넓이가 ${p * q}이므로 a의 절댓값은 ${p * q}\n${Q4[Q - 1]}의 부호는 ${signText[Q]}이므로 x×y는 ${k > 0 ? '양수' : '음수'}\na = ${k}` };
  }),
  g('inverse.two', 3, (r) => {
    const a = r.pick([12, 18, 20, 24, 30, 36].flatMap((k) => [k, -k])); const [u, v, w] = r.shuffle(midDivs(a)).slice(0, 3); const s = r.pick([1, -1]); const p = a / (v * s); const q = w;
    return { text: `반비례 관계 y = a/x의 그래프가 세 점 ${P(u, a / u)}, (${v * s}, p), (q, ${a / q})을(를) 모두 지납니다. p+q의 값을 구하세요.`, answer: num(p + q), hints: ['세 점 모두 x좌표와 y좌표를 곱한 값이 같아요.', `${u}×${par(a / u)}을(를) 계산하면 a가 나와요. 나머지 두 점도 곱이 a가 되게 해요.`], solution: `a = ${u}×${par(a / u)} = ${a}\np = ${par(a)} ÷ ${par(v * s)} = ${p}\nq = ${par(a)} ÷ ${par(a / q)} = ${q}\np+q = ${p + q}` };
  }),
  g('inverse.which4', 3, (r) => {
    const L = r.shuffle([r.pick([[1, 1], [1, 2]]), r.pick([[2, 3], [3, 3], [2, 4], [3, 4]]), r.pick([[1, -1], [1, -2]]), r.pick([[2, -3], [3, -3], [2, -4], [3, -4]])]); const v = L.map(([a, b]) => a * b); const m = r.int(0, 2); const i = m === 0 ? v.indexOf(Math.max(...v)) : m === 1 ? v.indexOf(Math.min(...v)) : r.int(0, 3);
    return { text: `네 곡선은 모두 반비례 관계 y = a/x의 그래프 중 x > 0인 부분입니다. ${m === 0 ? 'a의 값이 가장 큰 그래프는' : m === 1 ? 'a의 값이 가장 작은 그래프는' : `y = ${inv(v[i])}의 그래프는`} 어느 것일까요?`, answer: { kind: 'choice', options: [...GA], index: i }, ...plane(L.map(([a, b], j) => `곡선 ${GA[j]}은(는) 점 ${P(a, b)}을(를) 지나요.`).join(' '), { x: [0, 7], y: [-5, 5], size: 320, draw: (X, Yy) => L.map(([a, b], j) => { const k = a * b; const lo = Math.max(Math.abs(k) / 5, 0.2); return [D.curve(D.trace(X, Yy, (x) => k / x, lo, 7, 200), { cls: 'abcd'[j] }), D.dot(X(a), Yy(b), '', { cls: 'abcd'[j] }), D.text(X(a) + 13, Yy(b) + (b > 0 ? -6 : 17), GA[j], { size: 15, cls: 'abcd'[j] })]; }) }),
      hints: ['곡선 위에 찍힌 점의 좌표를 읽어 보세요. a는 x좌표와 y좌표의 곱이에요.', m < 2 ? '오른쪽 위에 있는 곡선은 a가 양수, 오른쪽 아래에 있는 곡선은 a가 음수예요. 점마다 곱을 구해 비교해요.' : `두 좌표를 곱해서 ${v[i]}이(가) 되는 점을 지나는 곡선을 찾아요.`], solution: `${L.map(([a, b], j) => `${GA[j]}: 점 ${P(a, b)} → a = ${a}×${par(b)} = ${a * b}`).join('\n')}\n답은 ${GA[i]}` };
  }),
  g('inverse.range', 3, (r) => {
    const [a, p, q] = r.pick([12, 18, 20, 24, 30, 36, 40, 48, 60].flatMap((k) => { const d = divs(k).filter((x) => x <= 12); return d.flatMap((x) => d.filter((y) => y > x).map((y) => [k, x, y])); }));
    return { text: `y = ${inv(a)}에서 x의 값이 ${p} 이상 ${q} 이하일 때, y의 값 중 가장 큰 값과 가장 작은 값의 차를 구하세요.`, answer: num(a / p - a / q), hints: ['x가 커질 때 y는 커지나요, 작아지나요? 그래프를 떠올려 보세요.', `x가 가장 작을 때 y가 가장 커요. x = ${p}일 때와 x = ${q}일 때를 계산해 보세요.`], solution: `x > 0에서 x가 커지면 y는 작아져요.\n가장 큰 값: ${a} ÷ ${p} = ${a / p}\n가장 작은 값: ${a} ÷ ${q} = ${a / q}\n차: ${a / p}-${a / q} = ${a / p - a / q}` };
  }),
];

// ---------- 5. 정비례와 반비례의 활용 ----------
const kinds = (n) => [[`한 명에게 색종이를 ${n}장씩 나누어 줄 때, 사람 수 x명과 필요한 색종이 y장`, 'd'], [`색종이 ${n}장을 똑같이 나누어 줄 때, 사람 수 x명과 한 명이 받는 색종이 y장`, 'i'], [`색종이 ${n}장 중에서 x장을 쓰고 남은 색종이 y장`, 'n'], [`1초에 ${n}m씩 달리는 기차가 x초 동안 달린 거리 y m`, 'd'], [`${n}km 길을 시속 x km로 갈 때 걸리는 시간 y시간`, 'i'], [`길이가 ${n}cm인 리본에서 x cm를 잘라 내고 남은 길이 y cm`, 'n']];
const forms = (n) => ({ d: `정비례하고, 식은 y = ${n}x`, i: `반비례하고, 식은 y = ${n}/x`, n: `정비례도 반비례도 아니고, 식은 y = ${n}-x`, e: `정비례하고, 식은 y = 1/${n}x` });
const meets = cross([[1, 1], [2, 1], [3, 1], [4, 1], [1, 2], [3, 2], [2, 3]], [1, 2, 3, 4, 6]).map(([[n, d], p]) => ({ a: frac(n, d), n, d, p, q: (n * p) / d, k: (n * p * p) / d })).filter((x) => Number.isInteger(x.q) && x.q <= 6 && x.k > 1);
const relation = [
  g('relation.kind', 1, (r) => {
    const n = r.pick([12, 20, 24, 30, 40, 60]); const [t, k] = r.pick(kinds(n)); const f = forms(n);
    return { text: `다음 두 양 x와 y의 관계를 바르게 말한 것은 어느 것일까요?\n${t}`, answer: choice(r, f[k], Object.values(f).filter((s) => s !== f[k])), hints: ['x에 1과 2를 넣어 y를 구해 보세요.', 'y도 2배가 되면 정비례, y가 1/2배가 되면 반비례, 둘 다 아니면 어느 쪽도 아니에요.'], solution: `x = 1일 때 y = ${{ d: n, i: n, n: n - 1 }[k]}, x = 2일 때 y = ${{ d: 2 * n, i: n / 2, n: n - 2 }[k]}\n${k === 'd' ? 'x가 2배가 되니 y도 2배 → 정비례' : k === 'i' ? 'x가 2배가 되니 y는 1/2배 → 반비례' : 'y가 2배도 1/2배도 아니에요 → 둘 다 아님'}\n답: ${f[k]}` };
  }),
  g('relation.tap', 1, (r) => {
    const m = r.int(2, 6); const a = r.int(3, 9); const [t, f] = r.pick([[(x, y, X) => `일정하게 물이 나오는 수도에서 ${x}분 동안 ${y}L의 물이 나왔습니다. ${X}분 동안에는 몇 L의 물이 나올까요?`, 'L'], [(x, y, X) => `똑같은 구슬 ${x}개의 무게가 ${y}g입니다. 이 구슬 ${X}개의 무게는 몇 g일까요?`, 'g'], [(x, y, X) => `일정한 빠르기로 걷는 거북이 로봇이 ${x}초 동안 ${y}cm를 갔습니다. ${X}초 동안에는 몇 cm를 갈까요?`, 'cm']]); const X = r.pick([8, 10, 12, 15, 20]);
    return { text: t(m, m * a, X), answer: num(a * X, { suffix: f }), hints: ['한쪽이 2배, 3배가 되면 다른 쪽도 2배, 3배가 되니 정비례예요. 1일 때의 값을 먼저 구해 보세요.', `${m * a} ÷ ${m}을(를) 하면 1일 때의 값이에요. y = ax의 a가 바로 이 수예요.`], solution: `1일 때의 값: ${m * a} ÷ ${m} = ${a}\n식은 y = ${a}x\nx = ${X}을(를) 넣으면 ${a}×${X} = ${a * X}${f}` };
  }),
  g('relation.work', 1, (r) => {
    const [t, p, q] = r.pick([24, 30, 36, 48, 60].flatMap((k) => { const d = divs(k).filter((x) => x >= 2 && x <= 12); return cross(d, d).filter(([x, y]) => x !== y && k / x >= 2 && k / y >= 2).map(([x, y]) => [k, x, y]); }));
    return { text: `${p}명이 함께 하면 ${t / p}일 걸리는 벽화 그리기를 ${q}명이 함께 하면 며칠이 걸릴까요? (모든 사람이 하루에 하는 일의 양은 같습니다.)`, answer: num(t / q, { suffix: '일' }), hints: ['사람이 2배가 되면 걸리는 날은 1/2배가 돼요. 어떤 관계일까요?', `사람 수와 날수의 곱이 일정해요. ${p}×${t / p}을(를) 먼저 계산해 보세요.`], solution: `사람 수를 x명, 날수를 y일이라고 하면 x×y가 일정 → 반비례\n${p}×${t / p} = ${t}이므로 y = ${t}/x\n${t} ÷ ${q} = ${t / q}(일)` };
  }),
  g('relation.tab', 1, (r) => {
    const dir = r.int(0, 1); const a = dir ? r.pick([2, 3, 4, 5, 6, -2, -3, -4]) : r.pick([12, 24, 36, 48, -12, -24]); const xs = [1, 2, 3, 4]; const v = xs.map((x) => (dir ? a * x : a / x));
    return { text: `x와 y 사이에 다음과 같은 정비례 또는 반비례 관계가 있습니다. y를 x에 대한 식으로 나타내세요.\nx: ${xs.join(', ')}\ny: ${v.join(', ')}`, answer: Y(dir ? ax(a) : inv(a)), hints: ['위아래 두 수를 y ÷ x로도, x×y로도 계산해 보세요. 어느 쪽이 늘 같은 수가 되나요?', '나눈 값이 늘 같으면 정비례 y = ax, 곱한 값이 늘 같으면 반비례 y = a/x예요.'], solution: dir ? `y ÷ x가 언제나 ${a} → 정비례\ny = ${ax(a)}` : `x×y가 언제나 ${a} → 반비례\ny = ${inv(a)}` };
  }),
  g('relation.gear', 2, (r) => {
    const [a, n, b] = r.pick(cross([12, 16, 18, 20, 24, 30], [3, 4, 5, 6, 8, 9], [10, 12, 15, 16, 18, 24, 36]).filter(([x, y, z]) => x !== z && (x * y) % z === 0 && (x * y) / z >= 2 && (x * y) / z !== y));
    return { text: `서로 맞물려 도는 톱니바퀴 A와 B가 있습니다. 톱니가 ${a}개인 A가 ${n}바퀴 도는 동안, 톱니가 ${b}개인 B는 몇 바퀴 돌까요?`, answer: num((a * n) / b, { suffix: '바퀴' }), hints: ['맞물려 돌면 두 바퀴에서 지나간 톱니의 수가 같아요.', `A에서 지나간 톱니는 ${a}×${n}개예요. B는 한 바퀴에 톱니 ${b}개가 지나가요.`], solution: `A에서 지나간 톱니: ${a}×${n} = ${a * n}(개)\nB가 x바퀴 돌면 ${b}×x개이므로 ${b}×x = ${a * n}\n${a * n} ÷ ${b} = ${(a * n) / b}(바퀴)` };
  }),
  g('relation.trip', 2, (r) => {
    const [k, x, y] = r.pick([[120, 40, 3], [120, 60, 2], [240, 60, 4], [240, 80, 3], [180, 60, 3], [180, 90, 2], [240, 40, 6], [200, 40, 5], [200, 50, 4]]); const o = r.pick([20, 30, 40, 50, 60, 80, 100, 120].filter((v) => v !== x && k % v === 0 && k / v <= 10)); const ys = Math.max(6, Math.min(10, y + 3));
    return { text: `집에서 바다까지 시속 x km로 갈 때 걸리는 시간을 y시간이라고 합니다. 두 양 사이의 관계를 나타낸 그래프가 점 P를 지날 때, 시속 ${o}km로 가면 몇 시간이 걸릴까요?`, answer: num(k / o, { suffix: '시간' }), fig: D.graph({ x: [120, 20, '속력(시속 km)'], y: [ys, 1, '시간'], draw: (X, Yy) => [D.curve(D.trace(X, Yy, (v) => k / v, k / ys, 120), { cls: 'a' }), D.dot(X(x), Yy(y), 'P', { cls: 'c', dx: 11, dy: -8 }), D.seg([X(x), Yy(y)], [X(x), Yy(0)], { cls: 'c thin dash' }), D.seg([X(x), Yy(y)], [X(0), Yy(y)], { cls: 'c thin dash' })] }), alt: `속력과 걸리는 시간의 반비례 그래프. 가로축은 속력(시속 km), 세로축은 시간. 그래프 위의 점 P는 속력이 시속 ${x}km일 때 걸리는 시간이 ${y}시간이라는 뜻이에요.`,
      hints: ['점 P를 읽어 집에서 바다까지의 거리를 구해 보세요. (거리) = (속력)×(시간)이에요.', `거리는 ${x}×${y}(km)예요. 이 거리는 속력이 달라져도 변하지 않아요.`], solution: `점 P: 시속 ${x}km로 ${y}시간 → 거리 ${x}×${y} = ${k}(km)\n식은 y = ${k}/x\nx = ${o}을(를) 넣으면 ${k} ÷ ${o} = ${k / o}(시간)` };
  }),
  g('relation.pipes', 2, (r) => {
    const [a, b] = r.pick([[6, 2], [6, 3], [5, 2], [4, 2], [6, 4], [5, 3], [4, 1], [5, 4], [3, 1], [3, 2]]); const t = r.pick([10, 12, 15, 20, 30]); const T = 5;
    return { text: `두 관 A, B로 각각 물을 넣을 때, 물을 넣은 시간과 물의 양 사이의 관계를 나타낸 그래프입니다. 두 관이 이 빠르기로 물을 계속 넣는다면, ${t}분 동안 넣은 물의 양은 A가 B보다 몇 L 더 많을까요?`, answer: num((a - b) * t, { suffix: 'L' }), ...lineFig('물을 넣은 시간과 물의 양 그래프', [T, 1, '시간(분)'], [a * T, 5, '물의 양(L)'], [[[[0, 0], [T, a * T]], { name: 'A', cls: 'c', nx: 12, ny: 2 }], [[[0, 0], [T, b * T]], { name: 'B', cls: 'a', nx: 12, ny: 2 }]]), hints: ['두 그래프 모두 원점을 지나는 직선이니 정비례예요. 오른쪽 끝의 점을 읽어 1분에 넣는 양을 구해요.', `5분에 A는 ${a * T}L, B는 ${b * T}L를 넣어요. 각각 y = ax 모양의 식을 세워 보세요.`], solution: `A: ${a * T} ÷ 5 = ${a}이므로 y = ${a}x\nB: ${b * T} ÷ 5 = ${b}이므로 y = ${ax(b)}\n${t}분 동안 A는 ${a * t}L, B는 ${b * t}L\n${a * t}-${b * t} = ${(a - b) * t}(L)` };
  }),
  g('relation.meet', 2, (r) => {
    const m = r.pick(meets.filter((x) => x.p <= 6)); const ask = r.int(0, 1);
    return { text: ask ? `y = ${ax(m.a)}의 그래프와 y = a/x의 그래프가 점 A에서 만납니다. 점 A의 x좌표가 ${m.p}일 때, a의 값을 구하세요.` : `y = ax의 그래프와 y = ${inv(m.k)}의 그래프가 점 A에서 만납니다. 점 A의 x좌표가 ${m.p}일 때, a의 값을 구하세요.`, answer: num(ask ? m.k : m.a, { prefix: 'a =' }), ...plane(`원점을 지나는 직선과 반비례 곡선이 제1사분면의 점 A에서 만나요. 점 A의 x좌표는 ${m.p}. (모양을 보여 주는 그림이라 눈금은 없어요.)`, { x: [-1, 8], y: [-1, 8], grid: false, every: 20, size: 270, draw: (X, Yy) => [D.curve(D.trace(X, Yy, (x) => 16 / x, 2, 8), { cls: 'd' }), D.seg([X(-1), Yy(-1)], [X(7), Yy(7)], { cls: 'a' }), D.seg([X(4), Yy(4)], [X(4), Yy(0)], { cls: 'c thin dash' }), D.dot(X(4), Yy(4), 'A', { cls: 'c', dx: 0, dy: -13 }), D.text(X(4), Yy(0) + 17, m.p, { size: 14 })] }),
      hints: ['두 그래프가 만나는 점은 두 식에 모두 맞는 점이에요. 식을 다 아는 쪽에서 점 A의 y좌표를 구해 보세요.', `${ask ? `y = ${ax(m.a)}` : `y = ${inv(m.k)}`}에 x = ${m.p}을(를) 넣으면 점 A의 y좌표가 나와요. 그 점을 다른 식에 넣어요.`], solution: `${ask ? `y = ${par(m.a)}×${m.p}` : `y = ${m.k} ÷ ${m.p}`} = ${m.q}이므로 점 A의 좌표는 ${P(m.p, m.q)}\n${ask ? `y = a/x에 넣으면 a = ${m.p}×${m.q} = ${m.k}` : `y = ax에 넣으면 ${m.q} = a×${m.p}\na = ${m.a}`}` };
  }),
  g('relation.shape', 2, (r) => {
    const [t, x, y, key, why] = r.pick([['한 개에 700원인 과자를 x개 살 때 내는 돈 y원', '개수', '값', 'up', '0개면 0원이고, 개수에 정비례해요. 원점에서 시작하는 직선이에요.'], ['피자 한 판을 x명이 똑같이 나눌 때 한 명이 먹는 양 y판', '사람 수', '먹는 양', 'hyper', '사람이 2배면 먹는 양은 1/2배, 반비례예요.'], ['120km를 시속 x km로 갈 때 걸리는 시간 y시간', '속력', '시간', 'hyper', '속력과 시간의 곱이 120으로 일정하니 반비례예요.'], ['1분에 4L씩 물이 나오는 수도를 x분 동안 틀었을 때 나온 물 y L', '시간', '물의 양', 'up', '0분이면 0L이고, 시간에 정비례해요.'], ['가득 찬 물통에서 물이 1분에 3L씩 빠져나갈 때 x분 뒤 남은 물 y L', '시간', '남은 물', 'down', '일정하게 줄어들어 0이 되니 곧은 선으로 내려가요. 반비례가 아니에요.'], ['넓이가 24cm^2인 직사각형의 가로 x cm와 세로 y cm', '가로', '세로', 'hyper', '가로와 세로의 곱이 24로 일정하니 반비례예요.'], ['100g짜리 그릇에 한 개에 50g인 귤을 x개 담았을 때 전체 무게 y g', '개수', '전체 무게', 'highUp', '귤이 0개여도 그릇 무게 100g이 있어서 0보다 높은 곳에서 시작해요. 정비례가 아니에요.']]);
    const keys = pick4(r, key, ['up', 'hyper', 'down', 'highUp']);
    return { text: `다음 두 양 x와 y 사이의 관계를 나타낸 그래프의 모양으로 알맞은 것은 어느 것일까요?\n${t}`, answer: ga(keys, key), ...four(keys, x, y), hints: ['x가 0에 가까울 때 y가 0인지, 아주 큰지 먼저 생각해 보세요.', 'x가 2배가 될 때 y가 2배면 원점에서 시작하는 직선, 1/2배면 축에 가까워지는 곡선이에요.'], solution: `${why}\n알맞은 그래프는 ${GA[keys.indexOf(key)]}` };
  }),
  g('relation.fuel', 2, (r) => {
    const a = r.pick([9, 10, 12, 15, 16]); const l = r.int(2, 5); const D0 = a * r.int(l + 3, 13); const h = r.int(2, D0 / a - 1);
    return { text: `휘발유 ${l}L로 ${a * l}km를 가는 자동차가 있습니다. 이 자동차로 ${D0}km 떨어진 할머니 댁에 가려고 합니다. 지금 휘발유가 ${h}L 들어 있다면, 적어도 몇 L를 더 넣어야 할까요?`, answer: num(D0 / a - h, { suffix: 'L' }), hints: ['휘발유의 양과 갈 수 있는 거리는 정비례해요. 1L로 몇 km를 가는지 구해 보세요.', `1L로 ${a}km를 가요. ${D0}km를 가려면 모두 몇 L가 필요할까요?`], solution: `1L로 가는 거리: ${a * l} ÷ ${l} = ${a}(km), 식은 y = ${a}x\n${D0} = ${a}x이므로 필요한 휘발유는 ${D0} ÷ ${a} = ${D0 / a}(L)\n${D0 / a}-${h} = ${D0 / a - h}(L)` };
  }),
  g('relation.chain', 3, (r) => {
    const [a, x, z, X] = r.pick(cross([2, 3, 4], [1, 2, 3], [2, 3, 4, 5, 6], [1, 2, 3, 4, 5, 6]).filter(([m, p, q, t]) => p !== t && (p * q) % t === 0 && m * p !== q)); const b = a * x * z; const v = b / (a * X);
    return { text: `y는 x에 정비례하고, x = ${x}일 때 y = ${a * x}입니다. 또 z는 y에 반비례하고, y = ${a * x}일 때 z = ${z}입니다. x = ${X}일 때, z의 값을 구하세요.`, answer: num(v, { prefix: 'z =' }), hints: ['한 번에 하려고 하지 말고, x에서 y로, y에서 z로 두 걸음으로 가 보세요.', `먼저 y = ax의 a를 구해 x = ${X}일 때 y를 구해요. 그다음 y와 z의 곱이 ${a * x}×${z}(으)로 일정하다는 것을 써요.`], solution: `y = ${a}x이므로 x = ${X}일 때 y = ${a * X}\ny×z = ${a * x}×${z} = ${b}(으)로 일정\nz = ${b} ÷ ${a * X} = ${v}` };
  }),
  g('relation.tri', 3, (r) => {
    const m = r.pick(meets.filter((x) => x.p >= 2 && x.p <= 6 && x.q >= 2)); const s = m.k / 2;
    return { text: `y = ${ax(m.a)}의 그래프와 y = a/x의 그래프가 제1사분면의 점 A에서 만납니다. 점 A에서 x축에 수직으로 내려 그은 선이 x축과 만나는 점을 B${P(m.p, 0)}이라고 할 때, 삼각형 OAB의 넓이를 구하세요.`, answer: num(frac(m.k, 2)), ...plane(`y = ${ax(m.a)}의 직선과 반비례 곡선이 점 A에서 만나고, 점 A의 바로 아래 x축 위에 점 B${P(m.p, 0)}이 있어요. 삼각형 OAB의 직각은 B에 있어요. (모양을 보여 주는 그림이라 눈금은 없어요.)`, { x: [-1, 8], y: [-1, 8], grid: false, every: 20, size: 270, draw: (X, Yy) => [D.poly([[X(0), Yy(0)], [X(4), Yy(0)], [X(4), Yy(4)]], { cls: 'b f' }), D.curve(D.trace(X, Yy, (x) => 16 / x, 2, 8), { cls: 'd' }), D.seg([X(-1), Yy(-1)], [X(7), Yy(7)], { cls: 'a' }), D.right([X(4), Yy(0)], [X(0), Yy(0)], [X(4), Yy(4)], { r: 10 }), D.dot(X(4), Yy(4), 'A', { cls: 'c', dx: 0, dy: -13 }), D.dot(X(4), Yy(0), 'B', { cls: 'c', dx: 12, dy: -7 }), D.text(X(4), Yy(0) + 17, m.p, { size: 14 })] }),
      hints: ['점 A와 점 B는 x좌표가 같아요. 점 A의 y좌표가 삼각형의 높이가 돼요.', `y = ${ax(m.a)}에 x = ${m.p}을(를) 넣어 점 A의 y좌표를 구해요. 밑변 OB는 ${m.p}이에요.`], solution: `점 A의 y좌표: ${par(m.a)}×${m.p} = ${m.q}\n밑변 OB = ${m.p}, 높이 AB = ${m.q}\n넓이: 1/2×${m.p}×${m.q} = ${frac(m.k, 2)}` };
  }),
  g('relation.points', 3, (r) => {
    const m = r.pick(meets.filter((x) => x.d === 1)); const s = r.pick([1, -1]); const [p, q] = [m.p * s, m.q * s]; const c = r.pick(divs(m.k).filter((x) => x !== m.p)) * r.pick([1, -1]); const v = m.k / c; const a = m.n;
    return { text: `y = ax의 그래프와 y = b/x의 그래프가 모두 점 ${P(p, q)}을(를) 지납니다. 점 (${c}, k)가 y = b/x의 그래프 위에 있을 때, a+b+k의 값을 구하세요.`, answer: num(a + m.k + v), hints: [`점 ${P(p, q)}을(를) 두 식에 각각 넣으면 a와 b를 따로 구할 수 있어요.`, `a = ${par(q)} ÷ ${par(p)}, b = ${par(p)}×${par(q)}이에요. b를 구하면 k도 구할 수 있어요.`], solution: `a = ${par(q)} ÷ ${par(p)} = ${a}\nb = ${par(p)}×${par(q)} = ${m.k}\nk = ${m.k} ÷ ${par(c)} = ${v}\na+b+k = ${a + m.k + v}` };
  }),
  g('relation.candle', 3, (r) => {
    const [t, c, L, R] = r.pick(cross([3, 4, 5, 10], [1, 2, 3], [18, 20, 24, 30], [6, 8, 9, 10, 12, 15]).filter(([x, y, l, m]) => l > m && (l - m) % y === 0 && x > y && ((l - m) / y) * x <= 120));
    return { text: `길이가 ${L}cm인 양초에 불을 붙였더니 ${t}분에 ${c}cm씩 일정하게 탔습니다. 남은 양초의 길이가 ${R}cm가 되는 때는 불을 붙인 지 몇 분 뒤일까요?`, answer: num(((L - R) / c) * t, { suffix: '분' }), hints: ['남은 길이는 시간에 정비례하지 않아요. 하지만 “탄 길이”는 시간에 정비례해요.', `${L}cm에서 ${R}cm가 되려면 ${L}-${R}(cm)가 타야 해요. ${c}cm 타는 데 ${t}분이에요.`], solution: `타야 하는 길이: ${L}-${R} = ${L - R}(cm)\n탄 길이는 시간에 정비례하고, ${c}cm 타는 데 ${t}분\n${L - R}cm는 ${c}cm의 ${(L - R) / c}배이므로 시간도 ${(L - R) / c}배\n${t}×${(L - R) / c} = ${((L - R) / c) * t}(분)` };
  }),
  g('relation.abc', 3, (r) => {
    const m = r.pick(meets.filter((x) => x.d === 1 && x.n > 1)); const x = r.pick(divs(m.k).filter((v) => v !== m.p)); const [n, k] = [m.n, m.k];
    const it = until(() => [r.pick([[`두 그래프는 점 ${P(m.p, m.q)}에서 만난다.`, true, `x = ${m.p}을(를) 넣으면 두 식 모두 y = ${m.q}이에요.`], [`두 그래프는 원점에서 만난다.`, false, `y = ${k}/x의 그래프는 원점을 지나지 않아요.`]]), r.pick([[`점 ${P(x, k / x)}은(는) y = ${k}/x의 그래프 위에 있다.`, true, `${x}×${k / x} = ${k}이에요.`], [`점 ${P(x, k / x)}은(는) y = ${n}x의 그래프 위에 있다.`, false, `y = ${n}x에 x = ${x}을(를) 넣으면 y = ${n * x}이에요.`]]), r.pick([['x > 0에서 x의 값이 커지면, 두 식의 y의 값은 모두 커진다.', false, `y = ${k}/x에서는 y의 값이 작아져요.`], ['두 그래프는 모두 제1사분면과 제3사분면을 지난다.', true, `${n}과(와) ${k}이(가) 모두 양수예요.`]])], (l) => l.some((s) => s[1])); const q = abc(r, it);
    return { text: `y = ${n}x와 y = ${k}/x의 그래프에 대하여 옳은 것을 모두 고른 것은 어느 것일까요?\n${q.list}`, answer: q.answer, hints: ['모눈종이에 두 그래프를 간단히 그려 보세요. 하나는 직선, 하나는 곡선이에요.', '점이 나오면 두 식에 각각 넣어 확인해요. 한 식에만 맞을 수도 있어요.'], solution: q.solution };
  }),
];

// ---------- 단원 심화 ----------
const h = (id, topic, make) => ({ id: `u4final.${id}`, topic, level: 3, make });
const finals = [
  h('axes', 'coord', (r) => { const [a, b, m, n] = until(() => [nz(r, 5), nz(r, 5), nz(r, 6), nz(r, 6)], ([p, q, s, t]) => p + s !== 0 && q + t !== 0 && ((p + s) * (q + t)) % 2 === 0); const A = a + m; const B = b + n;
    return { text: `점 A(${poly([[1, 'a'], [m, '']])}, ${poly([[1, 'a'], [-a, '']])})는 x축 위에 있고, 점 B(${poly([[1, 'b'], [-b, '']])}, ${poly([[1, 'b'], [n, '']])})는 y축 위에 있습니다. 원점 O에 대하여 삼각형 OAB의 넓이를 구하세요.`, answer: num(Math.abs(A * B) / 2), hints: ['x축 위의 점은 y좌표가 0, y축 위의 점은 x좌표가 0이에요.', `${poly([[1, 'a'], [-a, '']])} = 0과 ${poly([[1, 'b'], [-b, '']])} = 0을 풀어 a와 b를 구해요. OA와 OB는 서로 수직이에요.`], solution: `점 A의 y좌표가 0이므로 a = ${a}, A${P(A, 0)}\n점 B의 x좌표가 0이므로 b = ${b}, B${P(0, B)}\n길이는 양수이므로 OA = ${Math.abs(A)}, OB = ${Math.abs(B)}\n넓이: 1/2×${Math.abs(A)}×${Math.abs(B)} = ${Math.abs(A * B) / 2}` }; }),
  h('para', 'coord', (r) => { const [A, B, m, n] = until(() => [[r.int(-4, 1), r.int(0, 5)], [r.int(-5, 0), r.int(-5, -1)], r.int(3, 7), r.int(-2, 3)], ([p, q, s, t]) => p[0] !== q[0] && t !== 0); const C = [B[0] + m, B[1] + n]; const D0 = [A[0] + m, A[1] + n];
    return { text: `좌표평면 위의 세 점이 A${P(...A)}, B${P(...B)}, C${P(...C)}입니다. 사각형 ABCD가 평행사변형일 때, 꼭짓점 D의 좌표를 순서쌍으로 쓰세요.`, answer: pt(...D0), hints: ['평행사변형은 마주 보는 두 변이 평행하고 길이가 같아요. 변 BC와 변 AD를 비교해 보세요.', `점 B에서 점 C로 가려면 ${move(m, n)} 움직여요. 점 A에서도 똑같이 움직이면 어디일까요?`], solution: `B에서 C로: ${move(m, n)}\nA에서 D로도 똑같이 움직여요.\nx좌표: ${A[0]}+${m} = ${D0[0]}\ny좌표: ${A[1]}${n < 0 ? '-' : '+'}${Math.abs(n)} = ${D0[1]}\nD${P(...D0)}` }; }),
  h('spiral', 'coord', (r) => { const n = r.int(8, 30); const c = [0, 0]; const V = [[1, 0], [0, 1], [-1, 0], [0, -1]]; range(1, n).forEach((k) => { const d = V[(k - 1) % 4]; c[0] += d[0] * k; c[1] += d[1] * k; }); const m = Math.floor(n / 4); const l = n % 4;
    return { text: `개미가 원점에서 출발해 첫째 번에 오른쪽으로 1칸, 둘째 번에 위로 2칸, 셋째 번에 왼쪽으로 3칸, 넷째 번에 아래로 4칸, 다섯째 번에 다시 오른쪽으로 5칸, …처럼 방향을 차례로 바꾸며 한 칸씩 더 길게 움직입니다. ${n}번 움직인 뒤 개미가 있는 점의 좌표를 순서쌍으로 쓰세요.`, answer: pt(...c), hints: ['네 번씩 묶어 보세요. 네 번 움직이면 x좌표와 y좌표는 각각 얼마나 변할까요?', '네 번 움직일 때마다 x좌표도 2만큼, y좌표도 2만큼 작아져요. 남은 움직임은 하나씩 더해요.'], solution: `네 번마다 x좌표는 오른쪽보다 왼쪽이 2칸 길어 -2, y좌표도 -2씩 변해요.\n${n} = 4×${m}${l ? `+${l}` : ''}이므로 ${4 * m}번 뒤에는 ${P(-2 * m, -2 * m)}\n${l ? `남은 ${l}번: ${range(4 * m + 1, n).map((k) => `${['오른쪽으로', '위로', '왼쪽으로', '아래로'][(k - 1) % 4]} ${k}칸`).join(', ')}\n` : ''}답은 ${P(...c)}` }; }),
  h('meetback', 'readgraph', (r) => { const [D0, a, b, c, d, t] = r.pick(cross([1200, 1600, 1800, 2400], [10, 15, 20], [5, 10], [10, 15, 20, 30], [30, 40, 60]).map(([L, p, q, s, u]) => [L, p, q, s, u, (L + (L / s) * (p + q)) / (L / u + L / s)]).filter(([L, p, q, s, u, x]) => Number.isInteger(x) && x > p + q && x < p + q + s && L % p === 0 && L % s === 0 && L % u === 0 && p + q + s <= 60 && u <= 60 && x < u)); const T = Math.max(a + b + c, d); const E = Math.ceil(T / 10) * 10; const y = (D0 / d) * t;
    return { text: '언니는 자전거를 타고 도서관에 갔다가 책을 빌려 같은 길로 돌아왔고, 동생은 언니와 동시에 집에서 출발해 도서관으로 걸어갔습니다. 출발한 뒤의 시간과 집에서 떨어진 거리를 나타낸 그래프입니다. 돌아오던 언니와 동생이 만난 때는 출발한 지 몇 분 뒤일까요?', answer: num(t, { suffix: '분' }), ...lineFig('언니와 동생의 시간과 집에서 떨어진 거리 그래프', [E, 10, '시간(분)'], [D0, D0 === 1800 ? 600 : 400, '거리(m)'], [[[[0, 0], [a, D0], [a + b, D0], [a + b + c, 0]], { name: '언니', cls: 'c', nx: 14, ny: -8 }], [[[0, 0], [d, D0]], { name: '동생', cls: 'a', nx: 0, ny: -8 }]]), hints: ['만난 때는 두 그래프가 만나는 때예요. 눈금에 딱 맞지 않으니 식을 세워 보세요.', `동생은 1분에 ${D0 / d}m, 돌아오는 언니는 1분에 ${D0 / c}m를 가요. x분에 동생의 거리와 언니의 거리가 같다는 방정식을 세워요.`], solution: `동생: 1분에 ${D0 / d}m → x분 뒤 거리는 ${D0 / d}x\n언니: ${a + b}분부터 1분에 ${D0 / c}m씩 가까워져요.\nx분 뒤 거리는 ${D0}-${D0 / c}(x-${a + b})\n${D0 / d}x = ${D0}-${D0 / c}(x-${a + b})\nx = ${t}, 이때 두 사람은 집에서 ${y}m 떨어진 곳에 있어요.` }; }),
  h('movingp', 'readgraph', (r) => { const [bc, ab] = r.pick(cross([4, 5, 6, 8, 10], [4, 5, 6, 8, 10]).filter(([x, y]) => x !== y && (x * y) % 2 === 0)); const E = 2 * bc + ab; const S0 = (ab * bc) / 2;
    return { text: '직사각형 ABCD에서 점 P가 꼭짓점 B를 출발해 변을 따라 1초에 1cm씩 B → C → D → A로 움직입니다. x초 뒤 삼각형 ABP의 넓이를 y cm^2라고 할 때, 그래프는 다음과 같습니다. y의 값이 변하지 않는 동안의 삼각형 ABP의 넓이는 몇 cm^2인가요?', answer: num(S0, { suffix: 'cm^2' }), fig: D.svg(350, 330, [D.poly([[115, 24], [115, 114], [235, 114], [235, 24]]), D.poly([[115, 24], [115, 114], [195, 114]], { cls: 'b f' }), D.text(103, 24, 'A'), D.text(103, 126, 'B'), D.text(247, 126, 'C'), D.text(247, 24, 'D'), D.dot(195, 114, 'P', { cls: 'c', dy: 20 }), D.arrow([40, 292], [330, 292]), D.arrow([40, 292], [40, 162]), D.text(332, 312, 'x(초)', { size: 13 }), D.text(44, 156, 'y(cm^2)'.replace('^2', '²'), { size: 13, anchor: 'start' }), (() => { const X = (v) => 40 + (v / E) * 255; return [D.curve([[X(0), 292], [X(bc), 195], [X(bc + ab), 195], [X(E), 292]], { cls: 'a' }), [bc, bc + ab].map((v) => [D.seg([X(v), 195], [X(v), 292], { cls: 'c thin dash' }), D.text(X(v), 311, v, { size: 14 })]), D.text(X(E), 311, E, { size: 14 })]; })()]), alt: `직사각형 ABCD(왼쪽 위 A, 왼쪽 아래 B, 오른쪽 아래 C, 오른쪽 위 D)와 변 BC 위의 점 P. 아래 그래프는 0초에 넓이 0에서 시작해 ${bc}초까지 곧게 올라가고, ${bc}초부터 ${bc + ab}초까지 평평하고, ${E}초에 다시 0이 돼요.`,
      hints: ['그래프가 꺾이는 때는 점 P가 꼭짓점을 돌 때예요. 처음 꺾이는 때 P는 어디에 있을까요?', `P가 C에 도착한 때가 ${bc}초이니 변 BC는 ${bc}cm예요. 평평한 동안 P는 변 CD 위에 있어요. 변 CD의 길이도 구해 보세요.`], solution: `B에서 C까지 ${bc}초 → BC = ${bc}cm\nC에서 D까지 ${bc + ab}-${bc} = ${ab}(초) → CD = ${ab}cm, AB도 ${ab}cm\nP가 변 CD 위에 있으면 밑변 AB = ${ab}, 높이 = ${bc}(으)로 그대로예요.\n넓이: 1/2×${ab}×${bc} = ${S0}(cm^2)` }; }),
  h('drain', 'readgraph', (r) => { const [p, q, a, b] = r.pick(cross([4, 6, 8, 10], [3, 4, 5, 6, 8], [5, 10], [5, 10]).filter(([x, y, s, t]) => x > y && (x * s + (x - y) * t) % y === 0 && onGrid(x * s, x * s + (x - y) * t) && x * s + (x - y) * t <= 120)); const h1 = p * a; const H = h1 + (p - q) * b; const v = H / q;
    return { text: `빈 물탱크에 물을 넣다가, ${a}분 뒤부터는 물을 넣으면서 동시에 아래쪽 마개를 열어 물을 뺐습니다. ${a + b}분이 되었을 때 물 넣기를 멈추고 마개는 열어 두었습니다. ${a + b}분까지의 그래프를 보고, 물 넣기를 멈춘 때부터 물탱크가 빌 때까지 몇 분이 걸리는지 구하세요. (1분에 넣는 양과 빼는 양은 각각 일정합니다.)`, answer: num(v, { suffix: '분' }), ...graph('물탱크의 시간과 물의 양 그래프', [a + b, a + b > 10 ? 5 : 1, '시간(분)'], [H, H > 60 ? 20 : 10, '물의 양(L)'], [[[[0, 0], [a, h1], [a + b, H]]]]), hints: [`처음 ${a}분으로 1분에 넣는 양을 알 수 있어요. 그다음에는 넣는 양에서 빼는 양을 뺀 만큼만 늘어나요.`, `1분에 ${p}L씩 넣는데, 마개를 연 뒤에는 1분에 ${p - q}L씩만 늘었어요. 1분에 몇 L씩 빠지는 걸까요?`], solution: `1분에 넣는 양: ${h1} ÷ ${a} = ${p}(L)\n마개를 연 뒤: ${H - h1} ÷ ${b} = ${p - q} → 1분에 ${p - q}L씩 늘어남\n1분에 빼는 양: ${p}-${p - q} = ${q}(L)\n남은 물 ${H}L가 빠지는 시간: ${H} ÷ ${q} = ${v}(분)` }; }),
  h('halve', 'direct', (r) => { const [x, u, v] = r.pick(cross([2, 3, 4, 6, 8], range(-4, 9), range(-4, 9)).filter(([p, a, b]) => a - b >= 4 && (a + b) % 2 === 0 && a + b !== 0 && p / gcd((a + b) / 2, p) <= 6)); const m = (u + v) / 2; const a = frac(m, x);
    return { text: `세 점 O(0, 0), A${P(x, u)}, B${P(x, v)}을(를) 꼭짓점으로 하는 삼각형 OAB가 있습니다. 정비례 관계 y = ax의 그래프가 이 삼각형의 넓이를 똑같이 둘로 나눌 때, a의 값을 구하세요.`, answer: num(a, { prefix: 'a =' }), hints: ['y = ax의 그래프는 꼭짓점 O를 지나요. 나누어진 두 삼각형은 변 AB 쪽을 밑변으로 하면 높이가 같아요.', '높이가 같으니 밑변도 같아야 해요. 그래프는 변 AB의 한가운데 점을 지나요. 그 점의 좌표를 구해 보세요.'], solution: `높이가 같은 두 삼각형의 넓이가 같으려면 밑변의 길이가 같아야 해요.\n변 AB의 한가운데 점의 y좌표: (${u}+${par(v)}) ÷ 2 = ${m}\ny = ax가 점 ${P(x, m)}을(를) 지나므로 ${m} = a×${x}\na = ${a}` }; }),
  h('square', 'direct', (r) => { const [a, b, t, s] = r.pick(cross([[2, 1], [3, 1], [4, 1], [3, 2], [1, 1]], [[1, 2], [1, 3], [1, 4], [2, 3]], range(1, 10), range(1, 15)).filter(([p, q, x, k]) => (p[0] * x) % p[1] === 0 && ((p[0] * x) / p[1] - k) * q[1] === q[0] * (x + k) && (p[0] * x) / p[1] - k > 0)); const y = (a[0] * t) / a[1];
    return { text: `정사각형 ABCD의 네 변은 x축 또는 y축과 나란합니다. 왼쪽 위 꼭짓점 A는 y = ${ax(FA(a))}의 그래프 위에, 오른쪽 아래 꼭짓점 C는 y = ${ax(FA(b))}의 그래프 위에 있습니다. 점 A의 x좌표가 ${t}일 때, 정사각형의 한 변의 길이를 구하세요. (두 꼭짓점은 모두 제1사분면에 있습니다.)`, answer: num(s), hints: [`먼저 점 A의 y좌표를 구해요. 그다음 한 변의 길이를 k로 놓아 보세요.`, `점 A는 ${P(t, y)}이에요. 점 C는 A에서 오른쪽으로 k, 아래로 k만큼 간 점이니 (${t}+k, ${y}-k)예요.`], solution: `점 A의 y좌표: ${par(FA(a))}×${t} = ${y}\n한 변의 길이를 k라고 하면 점 C는 (${t}+k, ${y}-k)\n점 C가 y = ${ax(FA(b))} 위에 있으므로 ${y}-k = ${FA(b)}×(${t}+k)\n${b[1]}×(${y}-k) = ${b[0] === 1 ? `${t}+k` : `${b[0]}×(${t}+k)`}\nk = ${s}` }; }),
  h('gapline', 'direct', (r) => { const [a, b, p] = r.pick(cross([2, 3, 4, 5], [[1, 1], [2, 1], [1, 2], [3, 2], [1, 3], [2, 3]], [2, 3, 4, 6]).filter(([m, [n, d], x]) => m > n / d && (n * x) % d === 0 && (x * (m * x - (n * x) / d)) % 2 === 0)); const y1 = a * p; const y2 = (b[0] * p) / b[1]; const s = (p * (y1 - y2)) / 2;
    return { text: `두 정비례 관계 y = ${a}x와 y = ax의 그래프에서 x좌표가 ${p}인 점을 각각 A, B라고 합니다. 점 B는 점 A보다 아래에 있고, 삼각형 OAB의 넓이가 ${s}일 때, a의 값을 구하세요.`, answer: num(FA(b), { prefix: 'a =' }), hints: [`점 A의 좌표를 먼저 구해요. A와 B는 x좌표가 같아서 변 AB는 y축과 나란해요.`, `변 AB를 밑변으로 하면 높이는 ${p}이에요. 1/2×AB×${p} = ${s}에서 AB의 길이를 구해요.`], solution: `점 A의 좌표는 ${P(p, y1)}\n1/2×AB×${p} = ${s}이므로 AB = ${y1 - y2}\n점 B의 y좌표: ${y1}-${y1 - y2} = ${y2}\n점 ${P(p, y2)}을(를) y = ax에 넣으면 a = ${FA(b)}` }; }),
  h('latticeback', 'inverse', (r) => { const c = r.pick([2, 3, 4, 6]); const N = r.pick(c === 6 ? [20, 30, 40, 45] : c === 2 ? [10, 12, 15, 18, 20] : c === 3 ? [20, 30, 50, 60] : [10, 15, 20, 24]); const l = range(1, N).filter((x) => divs(x).length === c);
    return { text: `a는 ${N} 이하의 자연수입니다. y = a/x의 그래프 위의 점 중에서 x좌표와 y좌표가 모두 정수인 점이 ${2 * c}개일 때, a가 될 수 있는 수를 모두 쓰세요.`, answer: set(l), hints: ['x는 a의 약수이거나 그 약수에 -를 붙인 수예요. 점의 개수와 a의 약수의 개수는 어떤 관계일까요?', `점이 ${2 * c}개이면 a의 약수는 그 절반이에요. 1단원에서 배운 약수의 개수를 떠올려 보세요.`], solution: `점의 개수는 (a의 약수의 개수)×2이므로 a의 약수는 ${2 * c} ÷ 2 = ${c}(개)\n${N} 이하에서 약수가 ${c}개인 수: ${l.join(', ')}` }; }),
  h('ydiff', 'inverse', (r) => { const [k, p, q] = r.pick([12, 18, 20, 24, 30, 36, 40, 48, 60].flatMap((a) => { const d = divs(a).filter((x) => x >= 2 && x <= 12); return cross([a], d, d).filter(([, x, y]) => x < y); })); const s = r.pick([1, -1]); const df = k / p - k / q;
    return { text: `y = a/x의 그래프 위에 x좌표가 각각 ${p}, ${q}인 두 점 A, B가 있습니다. ${s > 0 ? 'a > 0이고 ' : 'a < 0이고 '}두 점의 y좌표의 차가 ${df}일 때, a의 값을 구하세요.`, answer: num(s * k, { prefix: 'a =' }), hints: [`두 점의 y좌표를 a로 나타내면 a/${p}과(와) a/${q}이에요.`, s > 0 ? `a > 0이면 a/${p}이(가) 더 커요. a/${p}-a/${q} = ${df}을(를) 풀어요.` : `a < 0이면 a/${q}이(가) 더 커요(0에 더 가까워요). a/${q}-a/${p} = ${df}을(를) 풀어요.`], solution: `${s > 0 ? `a/${p}-a/${q}` : `a/${q}-a/${p}`} = ${df}\n양쪽에 ${p * q}을(를) 곱하면 ${s > 0 ? `${q}a-${p}a` : `${p}a-${q}a`} = ${df * p * q}\n${s * (q - p) === 1 ? '' : s * (q - p) === -1 ? '-' : s * (q - p)}a = ${df * p * q}\na = ${s * k}` }; }),
  h('between', 'inverse', (r) => { const [a, b] = r.pick(cross([8, 10, 12, 16, 18, 20, 24], [2, 4, 6, 8]).filter(([x, y]) => x > y + 3)); const s = (a - b) / 2;
    return { text: `그림과 같이 두 반비례 관계 y = ${a}/x와 y = ${b}/x의 그래프 위에 각각 점 A와 점 B가 있습니다. 두 점은 제1사분면에 있고 x좌표가 같습니다. 삼각형 OAB의 넓이를 구하세요. (O는 원점)`, answer: num(s), ...plane(`제1사분면의 두 곡선 y = ${a}/x와 y = ${b}/x. 위쪽 곡선 위에 점 A, 아래쪽 곡선 위에 점 B가 있고, A와 B의 x좌표는 같아요. 삼각형 OAB가 칠해져 있어요. (눈금은 없어요.)`, { x: [-1, 8], y: [-1, 8], grid: false, every: 20, size: 270, draw: (X, Yy) => [D.curve(D.trace(X, Yy, (x) => 20 / x, 2.5, 8), { cls: 'a' }), D.curve(D.trace(X, Yy, (x) => 6 / x, 0.75, 8), { cls: 'd' }), D.poly([[X(0), Yy(0)], [X(3.4), Yy(20 / 3.4)], [X(3.4), Yy(6 / 3.4)]], { cls: 'b f' }), D.seg([X(3.4), Yy(6 / 3.4)], [X(3.4), Yy(0)], { cls: 'c thin dash' }), D.dot(X(3.4), Yy(20 / 3.4), 'A', { cls: 'c', dx: 11, dy: -7 }), D.dot(X(3.4), Yy(6 / 3.4), 'B', { cls: 'c', dx: 12, dy: 14 })] }),
      hints: ['점의 좌표를 몰라도 돼요. A에서 x축까지 내려 그은 선과 만나는 점을 C라고 하고, 삼각형 OAC와 OBC를 비교해 보세요.', `삼각형 OAC의 넓이는 1/2×(x좌표)×(y좌표)인데, x좌표와 y좌표의 곱이 언제나 ${a}이에요. 삼각형 OBC도 똑같이 생각해요.`], solution: `A에서 x축에 수직으로 내려 그은 점을 C라고 하면\n삼각형 OAC의 넓이: 1/2×${a} = ${a / 2}\n삼각형 OBC의 넓이: 1/2×${b} = ${b / 2}\n삼각형 OAB = ${a / 2}-${b / 2} = ${s}` }; }),
  h('triab', 'relation', (r) => { const L = meets.filter((x) => x.d === 1).flatMap((m) => divs(m.k).filter((x) => x > m.p).map((x) => ({ ...m, x, y: m.k / x }))).map((m) => ({ ...m, s: (m.x * m.q - m.p * m.y) / 2 })).filter((m) => Number.isInteger(m.s) && m.x <= 12); const m = r.pick(L); const { p, q, x, y } = m;
    return { text: `y = ${ax(m.n)}의 그래프와 y = a/x의 그래프가 점 A에서 만나고, 점 A의 x좌표는 ${p}입니다. y = a/x의 그래프 위에 x좌표가 ${x}인 점 B가 있을 때, 삼각형 OAB의 넓이를 구하세요. (O는 원점)`, answer: num(m.s), hints: ['먼저 A의 좌표, a의 값, B의 좌표를 차례로 구하고 모눈종이에 세 점을 찍어 보세요.', `A${P(p, q)}, B${P(x, y)}이에요. 삼각형을 둘러싸는 직사각형에서 바깥의 직각삼각형들을 빼 보세요.`], solution: `y = ${ax(m.n)}에 x = ${p}을(를) 넣으면 A${P(p, q)}\na = ${p}×${q} = ${m.k}이므로 B${P(x, y)}\n둘러싼 직사각형: ${x}×${q} = ${x * q}\n바깥 삼각형: 1/2×${p}×${q} = ${(p * q) / 2}, 1/2×${x}×${y} = ${(x * y) / 2}, 1/2×${x - p}×${q - y} = ${((x - p) * (q - y)) / 2}\n${x * q}-${(p * q) / 2}-${(x * y) / 2}-${((x - p) * (q - y)) / 2} = ${m.s}` }; }),
  h('machine', 'relation', (r) => { const [n, T, t, m] = r.pick(cross([3, 4, 5, 6, 8], [6, 8, 9, 10, 12], [2, 3, 4, 5], [6, 8, 9, 10, 12]).filter(([a, b, c, d]) => d > a && c < b - 1 && (a * (b - c)) % d === 0)); const l = (n * (T - t)) / m;
    return { text: `똑같은 기계 ${n}대로 하면 ${T}시간이 걸리는 일이 있습니다. 처음 ${t}시간은 ${n}대로 일하고, 그 뒤부터는 기계를 더해 ${m}대로 일했습니다. 일을 모두 끝내는 데 걸린 시간은 모두 몇 시간일까요?`, answer: num(t + l, { suffix: '시간' }), hints: ['기계 1대가 1시간 동안 하는 일을 1이라고 하면, 전체 일은 얼마일까요?', `전체 일은 ${n}×${T}, 처음에 한 일은 ${n}×${t}예요. 남은 일을 ${m}대가 나누어 해요.`], solution: `전체 일: ${n}×${T} = ${n * T}\n처음 ${t}시간 동안 한 일: ${n}×${t} = ${n * t}\n남은 일: ${n * T}-${n * t} = ${n * (T - t)}\n${m}대로 걸리는 시간: ${n * (T - t)} ÷ ${m} = ${l}(시간)\n모두 ${t}+${l} = ${t + l}(시간)` }; }),
  h('region', 'relation', (r) => { const k = r.pick([6, 8, 9, 10, 12, 14, 15, 16]); const m = r.pick([1, 2, 3]); const l = range(1, k).map((x) => [x, Math.min(m * x, Math.floor(k / x))]).filter(([, c]) => c > 0); const v = sum(l.map(([, c]) => c));
    return { text: `x좌표와 y좌표가 모두 자연수인 점 중에서, y의 값이 ${m === 1 ? 'x' : `${m}x`} 이하이고 ${k}/x 이하이기도 한 점은 모두 몇 개인지 구하세요. (두 그래프 y = ${ax(m)}, y = ${k}/x 위의 점도 넣습니다.)`, answer: num(v, { suffix: '개' }), hints: ['x = 1일 때, x = 2일 때, …처럼 세로줄마다 점을 세어 보세요.', `x가 정해지면 y는 ${ax(m)}과(와) ${k}/x 중 작거나 같은 쪽까지만 가능해요. x가 ${k}보다 크면 ${k}/x가 1보다 작아져요.`], solution: `x마다 y가 될 수 있는 자연수의 개수\n${l.map(([x, c]) => `x = ${x}: ${c}개`).join(', ')}\n모두 더하면 ${v}개` }; }),
];

export default { id: 'u4', title: '좌표평면과 그래프', topics: [
  { id: 'coord', title: '순서쌍과 좌표', ebs: '28강 순서쌍과 좌표, 사분면', concept: { lines: ['점의 위치는 순서쌍 **(x좌표, y좌표)**로 나타내요. 옆으로 몇 칸이 먼저, 위아래로 몇 칸이 나중이에요.', 'x축 위의 점은 (a, 0), y축 위의 점은 (0, b), 원점은 (0, 0)이에요.', '사분면의 부호는 제1사분면 (+, +), 제2사분면 (-, +), 제3사분면 (-, -), 제4사분면 (+, -)예요.'], trap: '(2, 3)과 (3, 2)는 다른 점이에요. 그리고 축 위의 점은 어느 사분면에도 속하지 않아요.' }, gens: coord },
  { id: 'readgraph', title: '그래프와 그 해석', ebs: '29강 그래프', concept: { lines: ['그래프를 보면 먼저 **가로축과 세로축이 무엇인지** 읽어요.', '올라가면 늘어나는 중, 평평하면 변하지 않는 중, 내려가면 줄어드는 중이에요. 가파를수록 빠르게 변해요.', '같은 모양이 되풀이되면 되풀이되는 데 걸리는 시간을 찾아요.'], trap: '평평하다고 꼭 멈춘 것은 아니에요. 세로축이 거리면 멈춘 것이고, 세로축이 속력이면 같은 빠르기로 가는 중이에요.' }, gens: readgraph },
  { id: 'direct', title: '정비례 관계', ebs: '30강 정비례 관계', concept: { lines: ['x가 2배, 3배가 될 때 y도 2배, 3배가 되면 y는 x에 **정비례**해요.', '식은 **y = ax** (a는 0이 아닌 수)이고, y ÷ x의 값이 늘 a로 같아요.', '그래프는 **원점을 지나는 직선**이에요. a > 0이면 제1, 3사분면, a < 0이면 제2, 4사분면을 지나요.'], trap: 'x가 커질 때 y가 커진다고 모두 정비례는 아니에요. y = x+3은 x가 2배가 되어도 y가 2배가 되지 않아요.' }, gens: direct },
  { id: 'inverse', title: '반비례 관계', concept: { lines: ['x가 2배, 3배가 될 때 y가 1/2배, 1/3배가 되면 y는 x에 **반비례**해요.', '식은 **y = a/x** (a는 0이 아닌 수)이고, x×y의 값이 늘 a로 같아요.', '그래프는 두 축에 가까워지지만 만나지 않는 **한 쌍의 매끄러운 곡선**이에요. a > 0이면 제1, 3사분면, a < 0이면 제2, 4사분면에 있어요.'], trap: 'x가 커질 때 y가 작아진다고 모두 반비례는 아니에요. 곱이 일정해야 해요. y = 10-x는 합이 일정한 것이라 반비례가 아니에요.' }, gens: inverse },
  { id: 'relation', title: '정비례와 반비례의 활용', concept: { lines: ['먼저 x가 2배가 될 때 y가 2배인지, 1/2배인지 살펴 관계를 정해요.', '정비례면 y = ax, 반비례면 y = a/x로 놓고 아는 값을 넣어 a를 구해요.', '두 그래프가 만나는 점은 **두 식에 모두 맞는 점**이에요. 한 식에서 좌표를 구해 다른 식에 넣어요.'], trap: '문제를 읽자마자 비례식부터 세우지 마세요. 사람이 늘면 걸리는 날은 줄어들어요. 어떤 관계인지가 먼저예요.' }, gens: relation },
], finals };
