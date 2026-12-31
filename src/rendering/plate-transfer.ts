import { sheetBundle } from './covered-packages';
import { elbow } from './loading-posture';
import { point as p, type PlacedPart } from './modular/assembly';
import { placedPersonnel } from './personnel-model';
import { brakemanPose } from './personnel-poses';
import { box, tube } from './platform-primitives';

const iron = 0x424844,
  steel = 0x787c72;
function bench(h: number) {
  return [
    ...[-1, 1].flatMap((s) => [
      box(s * 0.81 - 0.045, 1.45, h - 0.17, 0.09, 3.8, 0.12, iron, 'iron'),
      ...[1.78, 3.26, 4.95].flatMap((y) => [
        box(
          s * 0.81 - 0.06,
          y - 0.06,
          0,
          0.12,
          0.12,
          h - 0.17,
          0x76513a,
          'timber',
        ),
        box(s * 0.81 - 0.12, y - 0.12, 0, 0.24, 0.24, 0.09, iron),
      ]),
      tube(p(s * 0.81, 1.78, 0.17), p(s * 0.81, 3.26, h - 0.22), 0.045, iron),
    ]),
    ...Array.from({ length: 17 }, (_, i) => {
      const y = 1.53 + i * 0.225;
      return tube(
        p(-0.79, y, h - 0.064),
        p(0.79, y, h - 0.064),
        0.064,
        i % 2 ? steel : 0x626963,
      );
    }),
  ];
}

function operator(h: number, angle: number) {
  const z = h - 0.12 + 0.155 * Math.sin(angle),
    y = 3.26 + 0.155 * Math.cos(angle);
  const pose = brakemanPose();
  pose.hands[0] = p(0.385, 3.26 - y, z);
  pose.elbows[0] = elbow(pose, -1, pose.hands[0]);
  return [
    placedPersonnel('brakeman', p(1.51, 3.26), Math.PI, pose),
    [
      tube(p(0.78, 3.26, h - 0.12), p(1.01, 3.26, h - 0.12), 0.048, iron),
      tube(p(1.01, 3.26, h - 0.12), p(1.01, y, z), 0.026, iron),
      tube(p(1.01, y, z), p(1.16, y, z), 0.032, 0x925c36),
    ],
  ] as const;
}

export function plateTransfer(
  share: number,
  loading: boolean,
  h: number,
): PlacedPart[] {
  const q = Math.min(1, Math.max(0, share));
  const t = q * q * (3 - 2 * q);
  const y = 3.96 * (loading ? 1 - t : t);
  const [staff, drive] = operator(h, y * 9);
  const part = (id: string, shapes: PlacedPart['shapes'], position = p()) => ({
    id: 'sheets:' + id,
    position,
    angle: 0,
    origin: p(),
    shapes,
  });
  return [
    part('bench', [...bench(h), ...drive]),
    ...[-1, 0, 1].map((i) =>
      part(
        'bundle' + i,
        [...sheetBundle(0, 0), ...sheetBundle(0, 0.25)],
        p(0, y + i * 0.84, h),
      ),
    ),
    ...staff,
  ];
}
