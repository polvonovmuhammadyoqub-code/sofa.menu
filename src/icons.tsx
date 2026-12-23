const paths = {
  plus: 'M12 5v14M5 12h14', minus: 'M5 12h14', close: 'M6 6l12 12M18 6L6 18',
  left: 'M15 5l-7 7 7 7', right: 'M9 5l7 7-7 7', search: 'M11 4a7 7 0 100 14 7 7 0 000-14zM16 16l4.5 4.5',
  bag: 'M5 8h14l-1 12H6L5 8zM9 8V7a3 3 0 016 0v1', pause: 'M9 6v12M15 6v12', play: 'M8 5l11 7-11 7z',
  turn: 'M4 12c0-2.2 3.6-4 8-4s8 1.8 8 4-3.6 4-8 4M12 13l-3 3 3 3',
};
export const Icon = ({ name }: { name: keyof typeof paths }) => (
  <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={paths[name]} /></svg>
);
