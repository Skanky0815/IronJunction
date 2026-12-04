import { coachChassis } from './compartment-coach-chassis';
import { coachLengthLayout } from './compartment-coach-length';
import { box, tube } from './platform-primitives';
import { point } from './modular/assembly';
import { PW3, pw3Part } from './pw3-spec';

export function pw3Chassis() {
  const shared = coachLengthLayout(
    coachChassis().filter((p) => !p.id.includes('gas-tank')),
    PW3.length,
  );
  return [
    ...shared.map((p) => ({
      ...p,
      id: p.id.replace('coach:', 'pw3:'),
      parent: 'pw3',
    })),
    ...[-1, 1].map(toolbox),
    pw3Part(
      'underframe-rods',
      [-1, 1].map((side) =>
        tube(
          point(-3.9, side * 0.9, 0.94),
          point(3.9, side * 0.9, 0.94),
          0.025,
          0x555d50,
        ),
      ),
    ),
  ];
}

function toolbox(end: number) {
  return pw3Part(
    `toolbox:${end}`,
    [
      box(-0.65, -0.6, 0.64, 1.3, 1.2, 0.43, PW3.iron),
      box(-0.67, -0.62, 1.04, 1.34, 1.24, 0.045, 0x4b5147),
      ...[-1, 1].map((side) =>
        box(-0.09, side * 0.62 - 0.02, 0.76, 0.18, 0.04, 0.12, 0x62685a),
      ),
    ],
    point(end * 2.05),
  );
}
