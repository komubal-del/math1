// 시드가 같으면 항상 같은 문제가 나오게 하는 난수
export function makeRng(seed) {
  let a = seed >>> 0;
  const next = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const int = (lo, hi) => lo + Math.floor(next() * (hi - lo + 1));
  const pick = (arr) => arr[int(0, arr.length - 1)];
  const shuffle = (arr) => {
    const x = [...arr];
    for (let i = x.length - 1; i > 0; i--) {
      const j = int(0, i);
      [x[i], x[j]] = [x[j], x[i]];
    }
    return x;
  };
  return { next, int, pick, shuffle };
}
export const newSeed = () => Math.floor(Math.random() * 2 ** 31);
