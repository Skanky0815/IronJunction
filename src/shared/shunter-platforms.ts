export const SHUNTER_PLATFORMS = new Set([
  'g',
  'nm',
  'gml',
  'gmlcab',
  'omk',
  'ommk',
  'otmmk',
  'smlru',
  'smlpr',
  'smlprcab',
  'sml',
  'ssml',
  'hh',
  'hhcab',
  'pwg',
  'iic13',
  'pfw',
  'omku',
  'kr',
  'kessel',
  'fischwagen',
  'ab3',
  'b3',
  'bc3',
  'c3',
  'd3',
  'cc',
  'abc4',
  'ab4',
  'ab4u',
  'b4u',
  'bc4u',
  'c4u',
  'pw4u',
  'pw4',
  'pw3',
  'pw',
  'pwpost',
]);

export type LocoSlot = { x: number; y: number; z: number; existing: boolean };
export type LocoSlots = { front: LocoSlot; rear: LocoSlot };

const slot = (x: number, existing = false, y = 1.3, z = 0.59): LocoSlot => ({
  x,
  y,
  z,
  existing,
});

export const SHUNTER_LOCO_SLOTS: Record<string, LocoSlots> = {
  'Preußische T 3': {
    front: slot(3.195, true, 0.94, 0.555),
    rear: slot(-3.745),
  },
  'Preußische T 16.1': { front: slot(5.38), rear: slot(-5.38, false, 1.43) },
  'Preußische T 11': { front: slot(4.645), rear: slot(-4.645) },
  'Preußische G 8.1': { front: slot(8.195), rear: slot(-8.195) },
  'Preußische P 8': { front: slot(8.5925), rear: slot(-8.3425) },
  'Preußische S 9': { front: slot(9.979), rear: slot(-9.959, true, 1.5, 0.6) },
  'Preußische G 3': { front: slot(6.638), rear: slot(-6.688, true) },
};

export const locoSlot = (model: string, end: 1 | -1) =>
  SHUNTER_LOCO_SLOTS[model]?.[end > 0 ? 'front' : 'rear'] ?? null;
