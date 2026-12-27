import list from './units.js';
import { assemble, course } from './assemble.js';
export { course };
export const { units, topics, topicById, genById, makeQuestion, videos } = assemble(list);
