import { box } from './platform-primitives';

export const BOARD_COLOR = 0xc6a571;
const cut = { color: 0xe5ca95, material: 'cargoWood' } as const;

export function boardRow(
  length: number,
  width: number,
  count: number,
  z: number,
  height: number,
) {
  const pitch = width / count;
  return Array.from({ length: count }, (_, i) => {
    const y = -width / 2 + i * pitch + 0.007;
    return {
      ...box(
        -length / 2,
        y,
        z,
        length,
        pitch - 0.014,
        height,
        BOARD_COLOR,
        'cargoWood',
      ),
      faceStyles: { xMin: cut, xMax: cut },
    };
  });
}
