// 앱에 보이는 단원 목록
import unit1 from './unit1.js';
import { more, finals } from './unit1-more.js';
import lessons1 from './lessons1.js';
import videos1 from './videos1.js';
import unit2 from './unit2.js';
import lessons2 from './lessons2.js';
import videos2 from './videos2.js';
import unit3 from './unit3.js';
import lessons3 from './lessons3.js';
import videos3 from './videos3.js';
import unit4 from './unit4.js';
import lessons4 from './lessons4.js';
import videos4 from './videos4.js';
import unit5 from './unit5.js';
import lessons5 from './lessons5.js';
import videos5 from './videos5.js';
import unit6 from './unit6.js';
import lessons6 from './lessons6.js';
import videos6 from './videos6.js';
import unit7 from './unit7.js';
import lessons7 from './lessons7.js';
import videos7 from './videos7.js';
import unit8 from './unit8.js';
import lessons8 from './lessons8.js';
import videos8 from './videos8.js';
unit1.finals = finals;
for (const t of unit1.topics) t.gens.push(...more[t.id]);
export default [
  { unit: unit1, lessons: lessons1, videos: videos1 },
  { unit: unit2, lessons: lessons2, videos: videos2 },
  { unit: unit3, lessons: lessons3, videos: videos3 },
  { unit: unit4, lessons: lessons4, videos: videos4 },
  { unit: unit5, lessons: lessons5, videos: videos5 },
  { unit: unit6, lessons: lessons6, videos: videos6 },
  { unit: unit7, lessons: lessons7, videos: videos7 },
  { unit: unit8, lessons: lessons8, videos: videos8 },
];
