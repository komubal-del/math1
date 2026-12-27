import { parseExpr, sameExpr } from './poly.js';
import { factor, fmtFactors, isPrime } from './nt.js';

const clean = (s) => String(s).normalize('NFKC')
  .replace(/[\s]/g, '').replace(/[−–—]/g, '-').replace(/[×*·xX]/g, '×').replace(/[、;]/g, ',');

const g = (a, b) => (b ? g(b, a % b) : Math.abs(a));
const frac = (n, d) => { const s = d < 0 ? -1 : 1; const k = g(n, d) || 1; return { n: (s * n) / k + 0, d: (s * d) / k }; };

// 정수, 소수, 분수를 기약분수 {n,d}로. 읽을 수 없으면 null
export function parseNumber(raw) {
  const s = clean(raw);
  let m = s.match(/^([+-]?)(\d+)(?:\.(\d+))?$/);
  if (m) {
    const dec = m[3] || '';
    return frac((m[1] === '-' ? -1 : 1) * Number(m[2] + dec), 10 ** dec.length);
  }
  m = s.match(/^([+-]?)(\d+)\/([+-]?)(\d+)$/);
  if (m && Number(m[4]) !== 0) return frac((m[1] === '-' ? -1 : 1) * (m[3] === '-' ? -1 : 1) * Number(m[2]), Number(m[4]));
  return null;
}

// "2^3×5" -> [[2,3],[5,1]]
export function parsePowers(raw) {
  const s = clean(raw);
  if (!/^\d+(\^\d+)?(×\d+(\^\d+)?)*$/.test(s)) return null;
  return s.split('×').map((t) => { const [b, e = '1'] = t.split('^'); return [Number(b), Number(e)]; });
}

const invalid = (msg) => ({ ok: false, invalid: true, msg });

// 결과: ok 정답 / invalid 오답으로 세지 않고 다시 입력 / 그 외 오답
export function check(ans, raw) {
  if (raw === '' || raw === null || raw === undefined) return invalid('답을 먼저 써 보세요.');
  switch (ans.kind) {
    case 'choice': return { ok: Number(raw) === ans.index };
    case 'num': {
      const v = parseNumber(raw);
      if (v) { const t = parseNumber(ans.value); return { ok: v.n === t.n && v.d === t.d }; }
      const p = parsePowers(raw);
      if (p && ans.allowExpr) return { ok: p.reduce((a, [b, e]) => a * b ** e, 1) === ans.value };
      return invalid(p ? '계산한 값을 수 하나로 써 보세요.' : '숫자를 다시 확인해 보세요.');
    }
    case 'set': {
      const parts = clean(raw).split(',').filter(Boolean).map(parseNumber);
      if (!parts.length || parts.some((p) => !p)) return invalid('수 사이에 쉼표(,)를 넣어 주세요.');
      const key = (p) => `${p.n}/${p.d}`;
      const a = new Set(parts.map(key));
      const b = new Set(ans.values.map((v) => key(parseNumber(v))));
      const hit = [...a].filter((x) => b.has(x)).length;
      const ok = hit === a.size && hit === b.size;
      return { ok, msg: !ok && hit === a.size ? '쓴 수는 모두 맞아요. 빠진 수가 있어요.' : undefined };
    }
    case 'factor': {
      const p = parsePowers(raw);
      if (!p) return invalid('2^3×5 같은 모양으로 써 보세요.');
      if (p.reduce((a, [b, e]) => a * b ** e, 1) !== ans.n) return { ok: false };
      if (p.some(([b]) => !isPrime(b))) return { ok: false, msg: '곱은 맞지만, 밑이 소수가 아닌 수가 있어요.' };
      if (new Set(p.map(([b]) => b)).size !== p.length) return invalid('거의 다 왔어요. 같은 소수끼리 거듭제곱으로 묶어 보세요.');
      return { ok: true };
    }
    // 순서쌍 (3, -2)
    case 'point': {
      const parts = clean(raw).replace(/[()]/g, '').split(',').map(parseNumber);
      if (parts.length !== 2 || parts.some((p) => !p)) return invalid('두 수 사이에 쉼표(,)를 넣어 주세요. 예: 3, -2');
      const t = ans.value.map(parseNumber); const eq = (a, b) => a.n === b.n && a.d === b.d;
      const ok = eq(parts[0], t[0]) && eq(parts[1], t[1]);
      return { ok, msg: !ok && eq(parts[0], t[1]) && eq(parts[1], t[0]) ? '두 수의 순서를 다시 확인해 보세요. x좌표가 먼저예요.' : undefined };
    }
    // 식: 3x-5, 12π, -12/x
    case 'expr': {
      const p = parseExpr(raw); if (!p) return invalid('식을 다시 확인해 보세요.');
      if (!sameExpr(p, parseExpr(ans.value))) return { ok: false };
      return p.simple ? { ok: true } : invalid('거의 다 왔어요. 더 모아서 간단히 할 수 있는 것이 있어요.');
    }
    default: throw new Error(`unknown kind ${ans.kind}`);
  }
}

export function answerText(ans) {
  switch (ans.kind) {
    case 'choice': return ans.options[ans.index];
    case 'num': return `${ans.prefix ? `${ans.prefix} ` : ''}${ans.value}${ans.suffix || ''}`;
    case 'expr': return `${ans.prefix ? `${ans.prefix} ` : ''}${ans.value}${ans.suffix || ''}`;
    case 'point': return `(${ans.value.join(', ')})`;
    case 'set': return ans.values.join(', ');
    case 'factor': return fmtFactors(factor(ans.n));
  }
}
// 학생이 직접 고를 단위. 재는 단위와 원, 개, 명만 고르고, 층이나 번째처럼 뻔한 것은 칸에 적어 둔다.
// 뜻이 같아 둘 다 맞을 수 있는 단위(번과 회 등)는 함께 넣지 않는다
const UNITS = [['cm', 'cm^2', 'cm^3'], ['m', 'm^2', 'm^3'], ['m', 'km', '시간'], ['초', '분', '시간'], ['g', 'kg', '%'], ['mL', 'L', '분'], ['℃', '℉', '%'], ['°C', 'cm', '%'], ['°', 'cm', 'cm^2'], ['%', '개', '명'], ['원', '개', '%'], ['개', '명', '원']];
export const unitOf = (ans) => (ans.suffix || '').replace(/^\((.*)\)$/, '$1');
export const unitChoices = (ans) => { const u = unitOf(ans); return (u && UNITS.find((l) => l.includes(u))) || []; };
// 숫자판으로 누를 글자
export const typed = (ans) => (ans.kind === 'num' || ans.kind === 'expr' ? String(ans.value) : ans.kind === 'point' ? ans.value.join(',') : answerText(ans).replaceAll(' ', ''));
