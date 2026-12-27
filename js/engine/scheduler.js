import { makeRng, newSeed } from './rng.js';
import { emptyTopic, isDone } from './mastery.js';

export const STEPS = [1, 3, 7, 14];
export const ymd = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const addDays = (s, n) => { const [y, m, d] = s.split('-').map(Number); return ymd(new Date(y, m - 1, d + n)); };

// reviews: { [gen]: {gen, topic, stage, due} }
export function updateReview(reviews, { gen, topic, clean }, today) {
  const out = { ...reviews };
  const cur = out[gen];
  if (!clean) out[gen] = { gen, topic, stage: 0, due: addDays(today, STEPS[0]) };
  else if (cur && cur.due <= today) {
    const stage = cur.stage + 1;
    if (stage >= STEPS.length) delete out[gen];
    else out[gen] = { ...cur, stage, due: addDays(today, STEPS[stage]) };
  }
  return out;
}
export const dueReviews = (reviews, today) =>
  Object.values(reviews).filter((r) => r.due <= today).sort((a, b) => a.due.localeCompare(b.due));

export const currentTopic = (topics, states) => topics.find((t) => !isDone(states[t.id]));

const MIN_PER_Q = 2;
// 오늘 할 일 만들기. 항목: {type:'concept',topic} | {type:'q',part,gen,seed}
export function buildSession({ topics, states, reviews, minutes, today, final = null, seed = newSeed }) {
  const total = Math.max(5, Math.round(minutes / MIN_PER_Q));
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

  for (const r of dueReviews(reviews, today).slice(0, Math.floor(total / 3))) {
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
  const cur = currentTopic(topics, states);
  if (final) {
    items.push(...finalItems(final, seed));
    return { date: today, items, index: 0, finished: false, final: final.id };
  }
  if (cur) {
    const st = states[cur.id] || emptyTopic();
    if (!st.concept) items.push({ type: 'concept', topic: cur.id });
    // 새 주제는 영상과 설명을 보는 시간만큼 문제를 줄인다
    const n = Math.max(3, total - count() - 2 - (st.concept ? 0 : Math.floor(total / 3)));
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
  return { date: today, items, index: 0, finished: false };
}

// 주제 하나를 골라 푸는 짧은 묶음
export const buildTopicSet = (topic, seed = newSeed) => {
  const at = (l) => { const g = topic.gens.filter((x) => x.level === l); const k = seed() % g.length; return [g[k], g[(k + 1) % g.length]]; };
  return { index: 0, items: [...at(1), ...at(2), at(3)[0]].map((g, i) => ({ type: 'q', part: i < 2 ? '따라 풀기' : '연습', topic: topic.id, gen: g.id, seed: seed() })) };
};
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
