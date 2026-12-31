import type { S3, P42 } from './s3-geometry';
export function oldenburgExpress(
  engine: typeof S3,
  tender: typeof P42,
  water: typeof S3.water,
  length: number,
) {
  const half = length / 2,
    shift = half - engine.half,
    joint = engine.joint + shift,
    tenderFront = engine.tenderFront + shift;
  return {
    ...engine,
    length,
    half,
    shift,
    joint,
    tenderFront,
    engineCenter: (half + joint) / 2,
    tenderCenter: (tenderFront - half) / 2,
    rear: -half + 0.65 - shift,
    tenderAxles: tender.tenderAxles.map(
      (x) => x + (2 * tender.half - length) / 2,
    ),
    water,
    coal: { ...tender.coal, z: 3.22 },
  };
}
