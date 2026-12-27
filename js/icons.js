const P = {
  today: 'M4 11 12 4l8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z',
  units: 'M5 5h6v6H5zM13 5h6v6h-6zM5 13h6v6H5zM13 13h6v6h-6z',
  wrong: 'M4 12a8 8 0 1 0 2.6-5.9M4 4v4h4',
  notes: 'M6 4h11a1 1 0 0 1 1 1v15H7a2 2 0 0 1-2-2V5a1 1 0 0 1 1-1zM5 18a2 2 0 0 1 2-2h11M9 8h5',
  attend: 'M5 6h14v14H5zM5 10h14M9 4v4M15 4v4M9 15l2 2 4-4',
  pen: 'M4 20l1-5L16 4l4 4L9 19zM13 7l4 4', erase: 'M9 6h11v12H9l-6-6zM12 9l5 6M17 9l-5 6',
  rub: 'M8 20h12M5 15l9-10 6 5-8 10H8zM9 10l7 6', undo: 'M9 7 4 12l5 5M4 12h10a6 6 0 0 1 6 6', redo: 'M15 7l5 5-5 5M20 12H10a6 6 0 0 0-6 6', dots: 'M6 12h.01M12 12h.01M18 12h.01', trash: 'M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13', more: 'M6 4h12M6 20h12M12 8v8M9 13l3 3 3-3',
  up: 'M6 15l6-6 6 6', down: 'M6 9l6 6 6-6',
  quick: 'M12 5v14M5 12h14',
  parent: 'M5 20V11M12 20V4M19 20v-6',
  settings: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 5v4M9 15v4',
  back: 'M15 5l-7 7 7 7', next: 'M9 5l7 7-7 7', close: 'M6 6l12 12M18 6 6 18',
  ai: 'M5 5h14v10H11l-4 4v-4H5z', play: 'M8 5l11 7-11 7z', later: 'M5 6l7 6-7 6zM13 6l7 6-7 6z',
  past: 'M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01', user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM5 20c1-4 4-5 7-5s6 1 7 5', check: 'M5 13l4 4L19 7',
};
export const icon = (n) => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="${P[n]}"/></svg>`;
