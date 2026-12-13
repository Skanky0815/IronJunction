export const trackNameplates = [
  { id: 'g4', text: 'Gl5 · Übergabe III', x: 660, y: 326, group: 'harp' },
  { id: 'g3', text: 'Gl4 · Übergabe II', x: 660, y: 334.5, group: 'harp' },
  { id: 'g2', text: 'Gl3 · Übergabe I', x: 660, y: 339.5, group: 'harp' },
  { id: 'g1', text: 'Gl2 · Durchfahrt', x: 660, y: 356, group: 'harp' },
  { id: 'g0', text: 'Gl1 · Bahnsteig', x: 660, y: 364, group: 'harp' },
  { id: 'bwLead', text: 'Bw · Zufahrt', x: 300, y: 362, group: 'depot' },
  {
    id: 'standby',
    text: 'Bw · Abstellgleis',
    x: 95,
    y: 359,
    group: 'bw',
  },
  {
    id: 'shed',
    text: 'Bw · Lokschuppen / Versorgung',
    x: 160,
    y: 371,
    group: 'bw',
  },
  {
    id: 'coal',
    text: 'Bw · Kohle-Nachfüllgleis',
    x: 95,
    y: 385,
    group: 'bw',
  },
  {
    id: 'slagPit',
    text: 'Bw · Gl 4 · Schlackengrube',
    x: 118,
    y: 389,
    group: 'bw',
  },
  {
    id: 'smokebox',
    text: 'Bw · Gl 4 · Rauchkammerplatz Süd',
    x: 93,
    y: 395,
    group: 'bw',
  },
];

export function trackPlateRows(screen: { x: number; y: number }[]) {
  const result = screen.map((p) => p.y);
  for (const group of new Set(trackNameplates.map((p) => p.group))) {
    const indices = trackNameplates
      .flatMap((p, i) => (p.group === group ? [i] : []))
      .sort((i, j) => screen[i].y - screen[j].y);
    const rows: number[] = [];
    for (const i of indices)
      rows.push(Math.max(result[i], (rows.at(-1) ?? -Infinity) + 17));
    const shift = (rows.at(-1)! - result[indices.at(-1)!]) / 2;
    indices.forEach((i, j) => {
      result[i] = rows[j] - shift;
    });
  }
  return result;
}
