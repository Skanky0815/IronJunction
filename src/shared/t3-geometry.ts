const frameRear = -4.0455,
  frameFront = 3.3555;
export const T3_GEOMETRY = {
  frameRear,
  frameFront,
  center: -(frameRear + frameFront) / 2,
  length: frameFront - frameRear + 1.3,
  axles: [-1.6, -0.15, 1.4],
  radius: 0.55,
};
export const T3_WATER_INLET = { x: -0.1, y: 0.92, z: 2.36 };
export const T3_COAL_INLET = { x: -0.84, y: 0.92, z: 2.32 };
export function t3ServicePoints(kind: 'water' | 'coal') {
  const inlet = kind === 'water' ? T3_WATER_INLET : T3_COAL_INLET;
  return [-1, 1].map((side) => ({
    id: `${kind}-${side < 0 ? 'left' : 'right'}`,
    part: 'body' as const,
    evidence: 'provisional' as const,
    position: { ...inlet, x: inlet.x + T3_GEOMETRY.center, y: inlet.y * side },
  }));
}

export const T3_CHIMNEY_OUTLET = { x: 2.46, y: 0, z: 4.008 };

export const T3_SAND_INLET = { x: -0.23, y: 0, z: 2.985 };
