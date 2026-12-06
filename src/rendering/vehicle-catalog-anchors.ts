export type AnchorNames = {
  tail: (end: 1 | -1, side: number) => string;
  buffer: (end: 1 | -1) => string;
  shunter: (end: 1 | -1) => string;
};

const prefix = (end: 1 | -1) => (end === 1 ? 'Front' : 'Rear');

export const MODULAR_ANCHORS: AnchorNames = {
  tail: (end, side) => `tail:${end}:${side}`,
  buffer: (end) => `buffer:${end}:${-end}`,
  shunter: (end) => `shunter:${end}`,
};

export const LEGACY_ANCHORS: AnchorNames = {
  tail: (end, side) => `tail${prefix(end)}${side < 0 ? 'Left' : 'Right'}`,
  buffer: (end) => `buffer${prefix(end)}${end < 0 ? 'Right' : 'Left'}`,
  shunter: (end) => `shunter${prefix(end)}Right`,
};

export const COACH_ANCHORS: AnchorNames = {
  ...MODULAR_ANCHORS,
  shunter: LEGACY_ANCHORS.shunter,
};
