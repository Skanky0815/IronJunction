export const G80 = {
  model: 'Preußische G 8',
  length: 16.938,
  shift: (16.938 - 18.29) / 2,
  tenderLength: 6.25,
  jointOffset: 6.25 - 5.163,
  cabOffset: 0.6,
  drivers: [-1.5, 0, 1.5, 3].map((offset) => 0.5 + (6.025 - 0.5) / 3 + offset),
  axles: [-6.053, -4.403, -2.753],
  water: { x: -6.1, y: 0, z: 2.405 },
  coal: { x: -3.85, y: 0, z: 2.96 },
};

export function g80ServicePoints(kind: 'water' | 'coal', drop = 0, shift = 0) {
  const inlet = G80[kind];
  return [
    {
      id: 'tender-' + kind,
      part: 'tender' as const,
      evidence: 'provisional' as const,
      position: {
        ...inlet,
        z: inlet.z - drop,
        x: inlet.x + shift + G80.shift + (G80.length - G80.tenderLength) / 2,
      },
    },
  ];
}
