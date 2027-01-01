const half = 17.608 / 2;
const shift = 9.7 - half;
const joint = shift - 2.08;
const tenderFront = joint - 0.1;

type Tender = {
  tenderAxles: number[];
  water: { x: number; y: number; z: number };
  coal: { x: number; y: number; z: number };
};
export function passengerSix(tender: Tender) {
  return {
    tenderAxles: tender.tenderAxles,
    water: tender.water,
    coal: tender.coal,
    half,
    shift,
    joint,
    tenderFront,
    engineCenter: (half + joint) / 2,
    tenderCenter: (tenderFront - half) / 2,
    front: half - shift - 0.65,
    rear: -9.05,
    drivers: [-0.44, 1.56, 3.56],
    leading: [6.06],
    drive: 1,
    radius: 0.8,
    stroke: 0.63,
    spokes: 16,
    runningBoardZ: 1.84,
    rodLength: 2.17,
    cylinder: { x: 4.96, y: 1.155, z: 0.414 },
    valve: { x: 0.44, y: 0.12, z: 3.85 },
    chimney: { x: 6.25, y: 0, z: 4.28 },
    sand: { x: 4.31, y: 0, z: 3.67 },
  };
}
