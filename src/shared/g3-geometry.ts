export const G3_TENDER_GAP = 0.1;
export const G3_ENGINE_LENGTH = 8.95;
export const G3_TENDER_LENGTH = 6.126;
export const G3_LENGTH = G3_ENGINE_LENGTH + G3_TENDER_GAP + G3_TENDER_LENGTH;
export const G3_FRONT = G3_LENGTH / 2;
export const G3_JOINT = G3_FRONT - G3_ENGINE_LENGTH;
export const G3_TENDER_FRONT = G3_JOINT - G3_TENDER_GAP;
export const G3_ENGINE_CENTER = (G3_FRONT + G3_JOINT) / 2;
export const G3_TENDER_CENTER = (G3_TENDER_FRONT - G3_FRONT) / 2;
export const G3_COAL_BOX = { rear: -4.77, front: -2.45, top: 2.42 };
export const G3_WATER_INLET = { x: -6.075, y: 0, z: 2.46 };
export const G3_COAL_INLET = {
  x: (G3_COAL_BOX.rear + G3_COAL_BOX.front) / 2,
  y: 0,
  z: G3_COAL_BOX.top,
};
export const G3_SAND_INLET = { x: 3.44, y: 0, z: 2.85 };

export function g3ServicePoints(kind: 'water' | 'coal' | 'sand') {
  const inlet =
    kind === 'water'
      ? G3_WATER_INLET
      : kind === 'coal'
        ? G3_COAL_INLET
        : G3_SAND_INLET;
  const part = kind === 'sand' ? ('engine' as const) : ('tender' as const);
  const center = kind === 'sand' ? G3_ENGINE_CENTER : G3_TENDER_CENTER;
  return [
    {
      id: kind === 'sand' ? 'sand:front' : `tender-${kind}`,
      part,
      evidence: 'provisional' as const,
      position: { ...inlet, x: inlet.x - center },
    },
  ];
}

export const isG3Model = (model: string) =>
  model === 'Preußische G 3' ||
  model === 'Elsaß-Lothringische G 3' ||
  model === 'Mecklenburgische G 3';
