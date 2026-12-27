import { makeRng, newSeed } from './rng.js';
import { emptyTopic, isDone } from './mastery.js';

export const STEPS = [1, 4, 10];
export const ymd = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const addDays = (s, n) => { const [y, m, d] = s.split('-').map(Number); return ymd(new Date(y, m - 1, d + n)); };

// reviews: { [gen]: {gen, topic, stage, due} }
export function updateReview(reviews, { gen, topic, clean }, today) {
  const out = { ...reviews };
  const cur = out[gen];
  // 틀리면 내일 다시. 전에 쌓은 단계는 한 칸만 내려서 복습이 끝없이 쌓이지 않게 한다
  if (!clean) out[gen] = { gen, topic, stage: Math.max(0, (cur?.stage || 0) - 1), due: addDays(today, STEPS[0]) };
  else if (cur && cur.due <= today) {
    const stage = cur.stage + 1;
    if (stage >= STEPS.length) delete out[gen];
    else out[gen] = { ...cur, stage, due: addDays(today, STEPS[stage]) };
  }
  return out;
}
export const dueReviews = (reviews, today) =>
  Object.values(reviews).filter((r) => r.due <= today).sort((a, b) => a.due.localeCompare(b.due));

// 지금 배울 주제. 오래 막혀 잠시 미뤄 둔 주제(park)는 그날이 올 때까지 건너뛴다
export const currentTopic = (topics, states, today = ymd()) => {
  const open = topics.filter((t) => !isDone(states[t.id]));
  return open.find((t) => !(states[t.id]?.park > today)) || open[0];
};
export const PARK_AFTER = 4; // 이만큼 공부하고도 못 익혔으면 5일째에는 다음 주제로
export const PARK_DAYS = 7;

// 하루 시간을 나눈다: 틀린 문제를 다시 푸는 시간까지 합쳐 minutes에 맞춘다
export function plan(minutes, hasLesson, perQ = 2) {
  const again = minutes * (hasLesson ? 1 / 6 : 1 / 4); const lesson = hasLesson ? minutes / 3 : 0;
  return { total: Math.max(5, Math.floor((minutes - lesson - again) / perQ)), retry: Math.max(2, Math.floor(again / perQ)) };
}
// 최근에 한 문제를 푸는 데 걸린 시간(분). 기록이 적으면 2분으로 본다
export function pace(attempts) {
  const l = attempts.filter((a) => !a.diag && a.sec > 0).slice(-120); if (l.length < 40) return 2;
  return Math.min(3, Math.max(1.5, l.reduce((x, a) => x + Math.min(300, a.sec) + 15, 0) / l.length / 60));
}
// 오늘 할 일을 만들고, 같은 주제에 며칠째인지 센다
export function startDay(s, { topics, units, today, seed }) {
  let cur = currentTopic(topics, s.topics, today); const final = finalUnitOf(units, s);
  if (cur && !final) {
    const t = s.topics[cur.id] ||= emptyTopic();
    if ((t.tried || 0) >= PARK_AFTER) { t.park = addDays(today, PARK_DAYS); t.tried = 0; cur = currentTopic(topics, s.topics, today); }
    const c = s.topics[cur.id] ||= emptyTopic(); c.tried = (c.tried || 0) + 1;
  }
  s.session = buildSession({ topics, states: s.topics, reviews: s.reviews, minutes: s.settings.minutes, perQ: pace(s.attempts), today, final, ...(seed ? { seed } : {}) });
  return s.session;
}

// 오늘 할 일 만들기. 항목: {type:'concept',topic} | {type:'q',part,gen,seed}
export function buildSession({ topics, states, reviews, minutes, today, final = null, perQ = 2, seed = newSeed }) {
  const cur = currentTopic(topics, states, today); const fresh = !!cur && !states[cur.id]?.concept;
  const { total, retry } = plan(minutes, fresh, perQ);
  const items = [];
  // 같은 날 똑같은 문제가 되풀이되지 않게 숫자를 다시 뽑는다
  const seen = new Set();
  const q = (part, topic, gen) => {
    let sd = seed();
    if (gen.make) {
      const key = () => { const x = gen.make(makeRng(sd)); return x.text + (x.alt || '') + [...(x.answer.options || [])].sort(); };
      let text = key();
      for (let k = 0; k < 20 && seen.has(text); k++) { sd = seed(); text = key(); }
      seen.add(text);
    }
    return { type: 'q', part, topic: topic.id, gen: gen.id, seed: sd };
  };
  const count = () => items.filter((i) => i.type === 'q').length;
  const byId = Object.fromEntries(topics.flatMap((t) => [...t.gens, ...(t.finals || [])].map((g) => [g.id, [t, g]])));

  // 복습이 밀린 만큼 비중을 늘린다
  const due = dueReviews(reviews, today); const share = due.length > 30 ? 0.6 : due.length > 12 ? 0.5 : 1 / 3;
  if (!final) for (const r of due.slice(0, Math.floor(total * share))) {
    if (byId[r.gen]) items.push(q('복습', ...byId[r.gen]));
  }
  // 같은 유형이 연달아 나오지 않게 돌아가며 고른다
  const used = {};
  const take = (topic, level) => {
    const list = topic.gens.filter((g) => g.level === level);
    const k = `${topic.id}${level}`;
    used[k] = (used[k] ?? seed() % list.length) + 1;
    return list[used[k] % list.length];
  };
  if (final) {
    items.push(...finalItems(final, seed));
    return { date: today, items, index: 0, finished: false, final: final.id, minutes, retry: FINAL_COUNT };
  }
  if (cur) {
    const st = states[cur.id] || emptyTopic();
    if (!st.concept) items.push({ type: 'concept', topic: cur.id });
    const n = Math.max(3, total - count() - 2);
    const easy = st.concept ? Math.min(2, Math.floor(n / 3)) : Math.min(5, Math.ceil(n / 3));
    const hard = Math.floor(n / 4);
    for (let i = 0; i < n; i++) {
      const level = i < easy ? 1 : i >= n - hard ? 3 : 2;
      items.push(q(!st.concept && i < easy ? '따라 풀기' : '연습', cur, take(cur, level)));
    }
    for (let i = 0; i < 2; i++) items.push(q('마무리', cur, take(cur, 2)));
  } else {
    const pool = topics.filter((t) => !states[t.id].challenged);
    const from = pool.length ? pool : topics;
    const n = Math.max(3, total - count());
    const off = seed() % from.length;
    for (let i = 0; i < n; i++) items.push(q('심화', from[(i + off) % from.length], take(from[(i + off) % from.length], 3)));
  }
  return { date: today, items, index: 0, finished: false, minutes, retry };
}

// 주제 하나를 골라 푸는 짧은 묶음
export const buildTopicSet = (topic, seed = newSeed) => {
  const at = (l) => { const g = topic.gens.filter((x) => x.level === l); const k = seed() % g.length; return [g[k], g[(k + 1) % g.length]]; };
  return { index: 0, items: [...at(1), ...at(2), at(3)[0]].map((g, i) => ({ type: 'q', part: i < 2 ? '따라 풀기' : '연습', topic: topic.id, gen: g.id, seed: seed() })) };
};
// 비슷한 문제 3개: 숫자를 바꾼 같은 유형 하나와, 같은 주제의 다른 유형 둘. 덜 풀어 본 유형과 난이도가 가까운 유형이 먼저 나온다.
// 숫자를 바꿔도 글, 그림, 보기가 그대로인 유형은 빼고 다른 유형으로 채운다
const keyOf = (g, sd) => { const x = g.make(makeRng(sd)); return x.text + (x.fig || '') + [...(x.answer.options || [])].sort(); };
export function similarSet(topic, a, attempts = [], seed = newSeed) {
  const gens = [...topic.gens, ...(topic.finals || [])]; const own = gens.find((g) => g.id === a.gen); const r = makeRng(seed());
  const last = {}; const did = new Set(); const byId = Object.fromEntries(gens.map((g) => [g.id, g]));
  [...attempts, a].forEach((x, i) => { if (i < attempts.length) last[x.gen] = i + 1; if (byId[x.gen] && x.seed !== undefined) did.add(keyOf(byId[x.gen], x.seed)); });
  const pick = (g) => { for (let k = 0; k < 20; k++) { const sd = seed(); if (!did.has(keyOf(g, sd))) return { gen: g.id, seed: sd }; } return null; };
  const near = (g) => Math.abs(g.level - (own?.level || 2));
  const rest = r.shuffle(topic.gens.filter((g) => g !== own)).sort((x, y) => (near(x) > 1) - (near(y) > 1) || (last[x.id] || 0) - (last[y.id] || 0));
  const out = [own && pick(own)].filter(Boolean);
  for (const g of rest) { if (out.length >= 3) break; out.push(pick(g) || { gen: g.id, seed: seed() }); }
  return out.map((x) => ({ type: 'q', part: '비슷한 문제', topic: topic.id, ...x }));
}
// 다 익혔지만 단원 심화를 아직 안 푼 단원
export const finalUnitOf = (units, s) => units.find((u) => !s.finals[u.id] && u.topics.every((t) => isDone(s.topics[t.id])));
// 단원을 마치면 푸는 심화 10문제: 모두 다른 유형, 주제가 고루 섞이게 고른다
export const FINAL_COUNT = 10;
export function finalItems(unit, seed = newSeed) {
  const r = makeRng(seed()); const by = {}; const list = [];
  for (const f of r.shuffle(unit.finals)) (by[f.topic] ??= []).push(f);
  while (list.length < FINAL_COUNT && Object.values(by).some((x) => x.length)) for (const k of r.shuffle(Object.keys(by))) if (by[k].length && list.length < FINAL_COUNT) list.push(by[k].pop());
  return r.shuffle(list).map((f) => ({ type: 'q', part: '단원 심화', topic: f.topic, gen: f.id, seed: seed() }));
}
export const buildDiagnosis = (topics, seed = newSeed) => ({
  index: 0,
  items: topics.flatMap((t) => makeRng(seed()).shuffle(t.gens.filter((g) => g.level === 2)).slice(0, 2)
    .map((g) => ({ topic: t.id, gen: g.id, seed: seed(), ok: null }))),
});
export function diagnosisStates(topics, diag, states = {}) {
  const out = { ...states };
  for (const t of topics) {
    const r = diag.items.filter((i) => i.topic === t.id); if (!r.length) { out[t.id] ??= emptyTopic(); continue; }
    out[t.id] = { ...emptyTopic(), status: r.length && r.every((i) => i.ok) ? 'confirmed' : 'new' };
  }
  return out;
}
