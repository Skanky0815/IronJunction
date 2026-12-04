export const trackNameplates = [
  { id: 'g4', text: 'Gl5 · Übergabe III', x: 660, y: 326, group: 'harp' },
  { id: 'g3', text: 'Gl4 · Übergabe II', x: 660, y: 334.5, group: 'harp' },
  { id: 'g2', text: 'Gl3 · Übergabe I', x: 660, y: 339.5, group: 'harp' },
  { id: 'g1', text: 'Gl2 · Durchfahrt', x: 660, y: 356, group: 'harp' },
  { id: 'g0', text: 'Gl1 · Bahnsteig', x: 660, y: 364, group: 'harp' },
  { id: 'depot', text: 'Bw · Zufahrt', x: -265, y: 476, group: 'depot' },
  {
    id: 'shed',
    text: 'Bw · Lokschuppen / Versorgung',
    x: -455,
    y: 476,
    group: 'bw',
  },
  {
    id: 'coal',
    text: 'Bw · Kohle-Nachfüllgleis',
    x: -455,
    y: 490,
    group: 'bw',
  },
  { id: 'saw', text: 'Anschluss · Sägewerk', x: 1540, y: 186, group: 'saw' },
  {
    id: 'mine',
    text: 'Anschluss · Schotterwerk',
    x: 1660,
    y: 546,
    group: 'mine',
  },
];

export function trackPlateRows(scale: number, ty: number) {
  const result = trackNameplates.map((p) => p.y * scale + ty);
  for (const group of new Set(trackNameplates.map((p) => p.group))) {
    const indices = trackNameplates.flatMap((p, i) =>
      p.group === group ? [i] : [],
    );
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
