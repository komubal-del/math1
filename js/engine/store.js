const KEY = 'math1.v1';
export const initial = () => ({
  version: 1, settings: { minutes: 60, v: 2 }, diag: null, diagDone: false,
  topics: {}, reviews: {}, attempts: [], days: {}, session: null,
  backupAt: null, lessons: {}, finals: {}, asks: [], extra: null, openTopic: null, gifts: {},
});
const isObj = (x) => x && typeof x === 'object' && !Array.isArray(x);
export function validate(d) {
  return isObj(d) && d.version === 1 && isObj(d.settings) && isObj(d.topics) && isObj(d.reviews)
    && isObj(d.days) && (d.lessons === undefined || isObj(d.lessons)) && (d.asks === undefined || Array.isArray(d.asks)) && (d.gifts === undefined || isObj(d.gifts)) && Array.isArray(d.attempts);
}
// 하루 분량 기본값을 30분에서 60분으로 바꿨다. 아직 고르지 않은 기록만 올린다
const upgrade = (d) => (d.settings.v === 2 ? d : { ...d, settings: { ...d.settings, v: 2, minutes: d.settings.minutes === 30 ? 60 : d.settings.minutes }, session: d.session?.index === 0 ? null : d.session });
export function load(storage = globalThis.localStorage) {
  const raw = storage.getItem(KEY);
  if (!raw) return initial();
  try {
    const d = JSON.parse(raw);
    if (validate(d)) return upgrade({ ...initial(), ...d });
  } catch { /* 아래에서 원본을 보관 */ }
  storage.setItem(`${KEY}.broken`, raw);
  return initial();
}
export const save = (s, storage = globalThis.localStorage) => storage.setItem(KEY, JSON.stringify(s));
export const exportText = (s) => JSON.stringify(s, null, 1);
export function importText(text) {
  let d;
  try { d = JSON.parse(text); } catch { throw new Error('백업 파일을 읽을 수 없어요.'); }
  if (!validate(d)) throw new Error('이 앱의 백업 파일이 아니에요.');
  return upgrade({ ...initial(), ...d });
}
// 이 기기에서 누가 쓰고 있는지. 기록은 하나(아이 것)이고, 아빠는 그 기록을 본다
const USER = 'math1.user';
export const USERS = { kid: '땡굴씨', dad: '땡이아빠' };
export const currentUser = (storage = globalThis.localStorage) => { const u = storage.getItem(USER); return USERS[u] ? u : null; };
export const setUser = (u, storage = globalThis.localStorage) => (u ? storage.setItem(USER, u) : storage.removeItem(USER));
