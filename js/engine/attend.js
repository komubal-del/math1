// 출석한 날. 도장을 찍은 날과, 출석체크가 생기기 전이라도 공부한 기록이 있는 지난날을 함께 센다. 오늘은 직접 찍어야 한다
export const GIFT_EVERY = 10;
export const isIn = (days, d, today) => !!days[d]?.in || (d < today && (days[d]?.sec > 0 || !!days[d]?.done));
export const attended = (days, today) => Object.keys(days).filter((d) => isIn(days, d, today)).sort();
// 지금까지 나온 선물: [10, 20, ...]
export const giftsDue = (n) => Array.from({ length: Math.floor(n / GIFT_EVERY) }, (_, i) => (i + 1) * GIFT_EVERY);
