export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
// 2^3 → 위첨자, **굵게**, 줄바꿈
export const fmt = (s) => esc(s)
  .replace(/\^(\d+|[a-z]|□)/g, '<sup>$1</sup>')
  .replace(/\^/g, '<sup class="slot">□</sup>')
  .replace(/(?<![\d.a-zA-Zπ/])(\d+[a-zπ]?|[a-zπ])\/(\d+|[a-z](?![a-zA-Z]))(?![\d/])/g, '<span class="frac"><i>$1</i><i>$2</i></span>')
  .replace(/-(?=\s?(?:[\da-zπ(□|{[]|<span class="frac))/g, '−')
  .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
  .replace(/\n/g, '<br>');
export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
export const minutesText = (sec) => (sec < 60 ? '1분 미만' : `${Math.round(sec / 60)}분`);
export const dateText = (s) => { const [, m, d] = s.split('-').map(Number); return `${m}월 ${d}일`; };
