// 설명 영상의 칠판에 놓는 조각들. n은 나타날 대사 번호(1부터, 2.5는 두 번째 대사의 중간)
// o: { off 사라짐, hl 강조, cut 지워짐 } 모두 대사 번호
import { fmt } from '../ui.js';
export const at = (n, { off, hl, cut } = {}) => `data-at="${n}"${off ? ` data-off="${off}"` : ''}${hl ? ` data-hl="${hl}"` : ''}${cut ? ` data-cut="${cut}"` : ''}`;
export const el = (n, text, cls = '', o) => `<div class="v ${cls}" ${at(n, o)}>${fmt(text)}</div>`;
export const w = (n, text, cls = '', o) => el(n, text, `chalk ${cls}`, o); // 분필로 쓰듯 나타나는 글. cls: 'big' 'huge' 'yel'
export const row = (...x) => `<div class="vrow">${x.join('')}</div>`;
export const col = (...x) => `<div class="vcol">${x.join('')}</div>`;
export const N = (n, t, o) => el(n, t, 'numb', o); // 큰 숫자
export const op = (n, t, o) => el(n, t, 'op', o); // 연산 기호
export const chip = (n, t, cls = 'grn', o) => el(n, t, `chip ${cls}`, o); // 둥근 이름표 grn|yel
export const card = (n, text, cls = '', o) => el(n, text, `cardv ${cls}`, o); // 종이 카드 grn|yel|red
export const title = (big, small) => `<div class="v titlecard" data-at="1"><small>${fmt(small)}</small><b>${fmt(big)}</b></div>`; // 첫 장면
export const note = (...l) => `<div class="notebook">${l.map((x) => w(...x)).join('')}</div>`; // 마지막 정리 공책
export const table = (rows, o) => `<div class="vtable" style="grid-template-columns:repeat(${rows[0].length},auto)">${rows.flatMap((r, i) => r.map((c, j) => { const [n, t, p] = Array.isArray(c) ? c : [1, c]; return el(n, String(t), `cell ${i && j ? '' : 'head'}`, p || o); })).join('')}</div>`; // 칸: 글자 또는 [n, 글자, o]
// 그림: fig(1, D.svg(...), 26)  h는 높이(칠판 전체 높이는 약 34). 그림 안의 조각에 at을 따로 줄 수 있다
export const fig = (n, svg, h = 26, o) => `<div class="v figv" ${at(n, o)}><div style="height:${h}cqw">${svg}</div></div>`;
