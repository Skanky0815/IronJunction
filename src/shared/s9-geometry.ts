export const S9_TENDER_GAP = 0.1;
export const S9_ENGINE_LENGTH = 13.11;
export const S9_TENDER_LENGTH = 8.648;
export const S9_LENGTH = S9_ENGINE_LENGTH + S9_TENDER_GAP + S9_TENDER_LENGTH;
export const S9_FRONT = S9_LENGTH / 2;
export const S9_JOINT = S9_FRONT - S9_ENGINE_LENGTH;
export const S9_TENDER_FRONT = S9_JOINT - S9_TENDER_GAP;
export const S9_ENGINE_CENTER = (S9_FRONT + S9_JOINT) / 2;
export const S9_TENDER_CENTER = (S9_TENDER_FRONT - S9_FRONT) / 2;
export const S9_COAL_BOX = {
  rear: -8.13,
  front: S9_TENDER_FRONT - 0.6,
  top: 3.28,
};
export const S9_WATER_INLET = { x: -9.45, y: 0, z: 2.64 };
export const S9_COAL_INLET = {
  x: (S9_COAL_BOX.rear + S9_COAL_BOX.front) / 2,
  y: 0,
  z: S9_COAL_BOX.top,
};
export const S9_SAND_INLET = { x: 5.56, y: 0, z: 3.86 };

export function s9ServicePoints(kind: 'water' | 'coal' | 'sand') {
  const inlet =
    kind === 'water'
      ? S9_WATER_INLET
      : kind === 'coal'
        ? S9_COAL_INLET
        : S9_SAND_INLET;
  const part = kind === 'sand' ? ('engine' as const) : ('tender' as const);
  const center = kind === 'sand' ? S9_ENGINE_CENTER : S9_TENDER_CENTER;
  return [
    {
      id: kind === 'sand' ? 'sand:front' : `tender-${kind}`,
      part,
      evidence: 'provisional' as const,
      position: { ...inlet, x: inlet.x - center },
    },
  ];
}
