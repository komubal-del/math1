// 단원 파일을 앱이 쓰는 모양으로 잇는다
import { makeRng } from '../engine/rng.js';
import { josa } from '../engine/josa.js';

// 중1 전체 단원. 파일이 없는 단원은 준비 중으로 보인다
export const course = [
  { term: '1학기', units: [[1, '소인수분해'], [2, '정수와 유리수'], [3, '문자와 식'], [4, '좌표평면과 그래프']] },
  { term: '2학기', units: [[5, '기본 도형'], [6, '평면도형의 성질'], [7, '입체도형의 성질'], [8, '자료의 정리와 해석']] },
];
// EBS 무료 강의 바로가기
const EM = 'https://www.ebsmath.co.kr/resource/rscView?cate=221100&cate2=221110&cate3=221111&rscTpDscd=RTP10&grdCd=MGRD01&historyYn=study&sno=';
const EBS = { factorize: { url: `${EM}21590`, label: 'EBSMath 「소인수분해 - 수는 분해된다」' }, divisors: { url: `${EM}21594`, label: 'EBSMath 「약수의 개수」' } };
const ebs = (no, t) => {
  if (EBS[t.id]) return EBS[t.id];
  const [id, part] = no <= 4 ? ['100006210', '상'] : ['100006211', '하'];
  return { url: `https://mid.ebs.co.kr/course/view?courseId=${id}`, label: `EBS 중학 「포텐 수학1(${part})」 ${/^\d+강/.test(t.ebs || '') ? t.ebs : '강의 목록'}` };
};
export function assemble(list) {
  const units = list.map(({ unit: u, lessons }) => {
    u.no = course.flatMap((c) => c.units).find(([, t]) => t === u.title)[0];
    u.label = `${u.no}단원 ${u.title}`;
    u.topics.forEach((t, i) => Object.assign(t, { no: `${u.no}-${i + 1}`, unitNo: u.no, unit: u.label, name: `${u.no}-${i + 1} ${t.title}`, finals: u.finals.filter((f) => f.topic === t.id), lesson: lessons[t.id], ebsLink: ebs(u.no, t) }));
    return u;
  });
  const topics = units.flatMap((u) => u.topics);
  const genById = Object.fromEntries(topics.flatMap((t) => [...t.gens, ...t.finals].map((g) => [g.id, g])));
  const makeQuestion = (genId, seed) => {
    const g = genById[genId]; const q = g.make(makeRng(seed));
    if (q.answer.options) q.answer.options = q.answer.options.map((o) => josa(String(o)));
    return { ...q, gen: genId, level: g.level, text: josa(q.text), hints: q.hints.map(josa), solution: josa(q.solution) };
  };
  return { units, topics, topicById: Object.fromEntries(topics.map((t) => [t.id, t])), genById, makeQuestion, videos: Object.assign({}, ...list.map((x) => x.videos)) };
}
