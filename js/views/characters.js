// 설명 영상의 두 캐릭터. 입은 --mouth(0~1), 표정은 클래스(h, o, q)로 움직인다.
const eye = (x, y, r) => `<g class="eye" style="transform-origin:${x}px ${y}px"><circle cx="${x}" cy="${y}" r="${r}" fill="#fff"/><g class="pupil"><circle cx="${x}" cy="${y}" r="${r * 0.58}" fill="#2a2320"/><circle cx="${x + r * 0.2}" cy="${y - r * 0.22}" r="${r * 0.2}" fill="#fff"/></g></g><path class="smile" d="M${x - r * 0.75} ${y + r * 0.25}Q${x} ${y - r * 0.85} ${x + r * 0.75} ${y + r * 0.25}" fill="none" stroke="#2a2320" stroke-width="5" stroke-linecap="round"/>`;
export const owl = `<svg class="char owl" viewBox="0 0 200 220" aria-hidden="true"><g class="body">
  <path d="M42 62 30 14 76 36Z" fill="#7a4f33"/><path d="M158 62 170 14 124 36Z" fill="#7a4f33"/>
  <ellipse cx="100" cy="122" rx="76" ry="92" fill="#96633f"/><ellipse cx="100" cy="152" rx="50" ry="58" fill="#f3dcb8"/>
  <path d="M74 138q9 9 18 0M108 138q9 9 18 0M91 156q9 9 18 0M74 174q9 9 18 0M108 174q9 9 18 0" stroke="#d3ae7c" stroke-width="5" fill="none" stroke-linecap="round"/>
  <g class="wing left"><path d="M30 104q-26 40 4 80 22-26 14-74Z" fill="#7a4f33"/></g>
  <g class="wing right"><path d="M170 104q26 40-4 80-22-26-14-74Z" fill="#7a4f33"/><path d="M170 178 196 132" stroke="#fff6dc" stroke-width="6" stroke-linecap="round"/></g>
  <circle cx="68" cy="84" r="36" fill="#ffeccb"/><circle cx="132" cy="84" r="36" fill="#ffeccb"/>${eye(70, 84, 22)}${eye(130, 84, 22)}
  <g fill="none" stroke="#2f4a5c" stroke-width="5"><circle cx="70" cy="84" r="28"/><circle cx="130" cy="84" r="28"/><path d="M98 82q2-3 4 0"/></g>
  <g class="beak"><path class="lower" d="M88 112q12 20 24 0Z" fill="#c9762a"/><path d="M84 110q16-20 32 0-16 12-32 0Z" fill="#f29b38"/></g>
  <path d="M66 208q-10 10-18 6M80 211q-4 8-10 7M134 208q10 10 18 6M120 211q4 8 10 7" stroke="#f29b38" stroke-width="7" stroke-linecap="round" fill="none"/></g></svg>`;
export const bean = `<svg class="char bean" viewBox="0 0 200 220" aria-hidden="true"><g class="body">
  <g class="leaf"><path d="M100 44V20" stroke="#4d8f3c" stroke-width="7" stroke-linecap="round"/><path d="M100 22q-36-22-46 6 26 18 46-6Z" fill="#6cc055"/><path d="M100 22q30-26 46 0-22 22-46 0Z" fill="#86d56b"/></g>
  <path d="M100 38c52 0 76 40 72 86s-30 80-72 80-68-34-72-80 20-86 72-86Z" fill="#a5dd7c"/><path d="M52 74q10-22 34-26" stroke="#d3f3b8" stroke-width="10" stroke-linecap="round" fill="none"/>
  <g class="wing left"><path d="M32 138q-24 4-24 26" stroke="#7dbb58" stroke-width="13" stroke-linecap="round" fill="none"/></g><g class="wing right"><path d="M168 138q24 4 24 26" stroke="#7dbb58" stroke-width="13" stroke-linecap="round" fill="none"/></g>
  ${eye(72, 104, 19)}${eye(128, 104, 19)}<ellipse cx="50" cy="132" rx="12" ry="8" fill="#ff9f8c" opacity=".7"/><ellipse cx="150" cy="132" rx="12" ry="8" fill="#ff9f8c" opacity=".7"/>
  <path class="lip" d="M86 136q14 12 28 0" stroke="#3a4a2c" stroke-width="5" fill="none" stroke-linecap="round"/><g class="mouth"><ellipse cx="100" cy="144" rx="16" ry="15" fill="#7a2f2f"/><ellipse cx="100" cy="153" rx="9" ry="5" fill="#ff8f86"/></g>
  <path d="M76 203v12M124 203v12" stroke="#7dbb58" stroke-width="11" stroke-linecap="round"/></g></svg>`;
