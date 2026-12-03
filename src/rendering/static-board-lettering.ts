import type { Vec3 } from './modular/assembly';
const letters: Record<string, string[]> = {
  H: ['101', '101', '101', '111', '101', '101', '101'],
  A: ['010', '101', '101', '111', '101', '101', '101'],
  L: ['100', '100', '100', '100', '100', '100', '111'],
  T: ['111', '010', '010', '010', '010', '010', '010'],
  F: ['111', '100', '100', '110', '100', '100', '100'],
  U: ['101', '101', '101', '101', '101', '101', '111'],
  R: ['110', '101', '101', '110', '101', '101', '101'],
  N: ['1001', '1101', '1101', '1011', '1011', '1001', '1001'],
  G: ['111', '100', '100', '101', '101', '101', '111'],
  I: ['111', '010', '010', '010', '010', '010', '111'],
  E: ['111', '100', '100', '110', '100', '100', '111'],
};
export function boardLetters(
  text: string,
  width: number,
  height: number,
  z: number,
) {
  const glyphs = [...text].map((c) => letters[c] ?? letters.U),
    count = glyphs.reduce((n, g) => n + g[0].length + 1, 0) - 1;
  const dx = width / count,
    dz = height / 7,
    result: Vec3[][] = [];
  let offset = -width / 2;
  for (const glyph of glyphs) {
    glyph.forEach((row, y) =>
      [...row].forEach((value, x) => {
        if (value !== '1') return;
        const a = offset + x * dx,
          b = z + (6 - y) * dz;
        result.push([
          { x: a, y: 0.037, z: b },
          { x: a + dx, y: 0.037, z: b },
          { x: a + dx, y: 0.037, z: b + dz },
          { x: a, y: 0.037, z: b + dz },
        ]);
      }),
    );
    offset += (glyph[0].length + 1) * dx;
  }
  return result;
}
