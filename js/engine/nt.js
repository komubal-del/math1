export const isPrime = (n) => {
  if (n < 2) return false;
  for (let i = 2; i * i <= n; i++) if (n % i === 0) return false;
  return true;
};
// 72 -> [[2,3],[3,2]]
export function factor(n) {
  const out = [];
  for (let p = 2; p * p <= n; p++) {
    let e = 0;
    while (n % p === 0) { n /= p; e++; }
    if (e) out.push([p, e]);
  }
  if (n > 1) out.push([n, 1]);
  return out;
}
export const fmtPow = ([p, e]) => (e === 1 ? `${p}` : `${p}^${e}`);
export const fmtFactors = (fs) => fs.filter(([, e]) => e > 0).map(fmtPow).join('×') || '1';
export const value = (fs) => fs.reduce((a, [p, e]) => a * p ** e, 1);
export const divisors = (n) => {
  const r = [];
  for (let i = 1; i <= n; i++) if (n % i === 0) r.push(i);
  return r;
};
export const gcd = (a, b) => (b ? gcd(b, a % b) : a);
export const lcm = (a, b) => (a / gcd(a, b)) * b;
