// 주제 상태: new → learning → mastered. 진단에서 모두 맞히면 confirmed
export const NEED_STREAK = 4;
export const emptyTopic = () => ({ status: 'new', streak: 0, hard: false, concept: false, challenged: false });
export const isDone = (t) => t && (t.status === 'mastered' || t.status === 'confirmed');

// clean: 첫 시도에 도움 없이 정답
export function applyResult(t, { clean, level }) {
  const n = { ...t };
  if (clean) {
    n.streak += 1;
    if (level >= 2) n.hard = true;
    if (level === 3) n.challenged = true;
  } else {
    n.streak = 0;
    n.hard = false;
  }
  if (!isDone(n)) n.status = n.streak >= NEED_STREAK && n.hard ? 'mastered' : 'learning';
  return n;
}
