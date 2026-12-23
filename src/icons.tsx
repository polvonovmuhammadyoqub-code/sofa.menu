const paths = {
  plus: 'M12 5v14M5 12h14', minus: 'M5 12h14', close: 'M6 6l12 12M18 6L6 18',
  left: 'M15 5l-7 7 7 7', right: 'M9 5l7 7-7 7', search: 'M11 4a7 7 0 100 14 7 7 0 000-14zM16 16l4.5 4.5',
  bag: 'M5 8h14l-1 12H6L5 8zM9 8V7a3 3 0 016 0v1', pause: 'M9 6v12M15 6v12', play: 'M8 5l11 7-11 7z',
  calendar: 'M5 6h14v14H5zM5 10h14M9 3v4M15 3v4', phone: 'M6 4h3l2 5-2.5 1.5a11 11 0 005 5L15 13l5 2v3a2 2 0 01-2 2A14 14 0 014 6a2 2 0 012-2z',
  scooter: 'M6 20a2.5 2.5 0 100-5 2.5 2.5 0 000 5zM18 20a2.5 2.5 0 100-5 2.5 2.5 0 000 5zM8.5 17.500h5c0-3 1.500-5 3.500-5.500L15 5h-3M4 12h6v3', home: 'M4 11l8-7 8 7v9h-5v-6H9v6H4z',
  instagram: 'M8 4h8a4 4 0 014 4v8a4 4 0 01-4 4H8a4 4 0 01-4-4V8a4 4 0 014-4zM12 8.500a3.500 3.500 0 100 7 3.500 3.500 0 000-7zM16.800 7.200v.01', plate: 'M3 17h18M5 17a7 7 0 0114 0M12 10V8M10.500 7h3', grid: 'M4 7h16M4 12h16M4 17h10',
  spark: 'M11 3l1.800 5.200L18 10l-5.200 1.800L11 17l-1.800-5.200L4 10l5.200-1.800zM18.500 15l.8 2.200 2.200.8-2.200.8-.8 2.200-.8-2.200-2.200-.8 2.200-.8z',
  turn: 'M4 12c0-2.2 3.6-4 8-4s8 1.8 8 4-3.6 4-8 4M12 13l-3 3 3 3',
};
export const Icon = ({ name }: { name: keyof typeof paths }) => (
  <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={paths[name]} /></svg>
);
