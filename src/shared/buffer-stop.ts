export const BUFFER_STOP = {
  gauge: 1.435,
  width: 2.8,
  contactHeight: 1.05,
  beamDepth: 0.24,
  beamHeight: 0.3,
  approachFoot: 0.85,
  rearFoot: -2.6,
  endRailClearance: 2.2,
} as const;
export const bufferStopSetback = () =>
  -BUFFER_STOP.rearFoot + BUFFER_STOP.endRailClearance;
