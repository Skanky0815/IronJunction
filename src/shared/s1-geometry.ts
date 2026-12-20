export const S1_TYPES = {
  normal: {
    length: 14.892,
    radius: 0.98,
    stroke: 0.6,
    cylinders: [0.42, 0.42],
    layout: '1B n2',
  },
  hannover: {
    length: 14.803,
    radius: 0.93,
    stroke: 0.58,
    cylinders: [0.42, 0.66],
    layout: '1B n2v',
  },
} as const;

const half = S1_TYPES.normal.length / 2;
const leading = half - 0.65 - 1.842;
const drive = leading - 2;
const coupled = drive - 2.5;
const joint = coupled - 1.55;
const tenderFront = joint - 0.1;
const tankTop = 2.74;
export const S1 = {
  ...S1_TYPES.normal,
  half,
  joint,
  tenderFront,
  engineCenter: (half + joint) / 2,
  tenderCenter: (tenderFront - half) / 2,
  front: half - 0.65,
  rear: -half + 0.65,
  drivers: [coupled, drive],
  leading,
  leadingRadius: 0.565,
  tenderAxles: [3.3, 1.65, 0].map((d) => tenderFront - 1.21 - d),
  tenderRadius: 0.49,
  sand: { x: 3.99, y: 0, z: 2.98 },
  tankTop,
  water: { x: -6.31, y: 0, z: tankTop + 0.085 },
  coal: { x: -4.06, y: 0, z: 2.82 },
  chimney: { x: 5.974, y: 0, z: 4.15 },
  cylinder: { x: 6.16, y: 1.14, z: 0.65 },
  valve: { x: 0.73, y: 0.12, z: 3.07 },
};

export function s1ServicePoints(kind: 'coal' | 'water' | 'sand') {
  const sand = kind === 'sand';
  const inlet = S1[kind];
  return [
    {
      id: sand ? 'sand:front' : 'tender-' + kind,
      part: sand ? ('engine' as const) : ('tender' as const),
      evidence: 'provisional' as const,
      position: {
        ...inlet,
        x: inlet.x - (sand ? S1.engineCenter : S1.tenderCenter),
      },
    },
  ];
}
