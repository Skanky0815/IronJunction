import { phase } from './forwarding-life';
import { elbow, jacket } from './loading-posture';
import { liftingPose } from './milk-truck';
import { point, type PlacedPart, type Vec3 } from './modular/assembly';
import { placedPersonnel } from './personnel-model';
import { box, surface, tube } from './platform-primitives';
import { roundLog } from './round-log';

const sides = [-1, 1];
const iron = 0x535553;
const timber = 0x967144;
function part(
  id: string,
  shapes: PlacedPart['shapes'],
  position = point(),
): PlacedPart {
  return { id: 'wood:' + id, shapes, position, origin: point(), angle: 0 };
}
function worker(
  id: string,
  at: Vec3,
  angle: number,
  pose: ReturnType<typeof liftingPose>,
) {
  const parts = placedPersonnel('brakeman', at, angle, pose);
  for (const p of parts) {
    if (p.id.endsWith(':torso')) p.shapes = jacket(pose, 'brakeman');
    p.id = id + ':' + p.id;
  }
  return parts;
}
const buck = part('buck', [
  ...roundLog(-2, 2, 0, 0.79, 0.185),
  ...[-1.42, 0.45, 1.52].flatMap((x) => [
    box(x - 0.075, -0.41, 0.5, 0.15, 0.82, 0.11, timber, 'timber'),
    ...sides.flatMap((s) => [
      tube(
        point(x, s * 0.37, 0.01),
        point(x, s * 0.19, 0.77),
        0.065,
        0x765137,
        'hutTimber',
      ),
      tube(
        point(x, s * 0.23, 0.59),
        point(x, s * 0.23, 0.87),
        0.032,
        iron,
        'iron',
      ),
    ]),
  ]),
]);
const blade = [
  surface(
    [
      point(1, -0.77, 0),
      point(1, 0.77, 0),
      point(1, 0.77, 0.13),
      point(1, -0.77, 0.13),
    ],
    0xacaead,
    'iron',
  ),
  ...sides.map((s) =>
    tube(
      point(1, s * 0.77, -0.05),
      point(1, s * 0.77, 0.4),
      0.034,
      0x734728,
      'timber',
    ),
  ),
];
function sawing(t: number) {
  const stroke = Math.sin(t * Math.PI * 1.5) * 0.215;
  const z = 0.935 - 0.27 * (phase(t, 0, 11) - phase(t, 11, 12));
  const result = [part('blade', blade, point(0, stroke, z))];
  for (const s of sides) {
    const reach = 0.45 - s * stroke;
    const pose = liftingPose(reach, z + 0.19, 0.42 - s * stroke, 0);
    for (const i of [0, 1]) {
      pose.hands[i] = point(reach, (i ? 1 : -1) * 0.025, z + 0.12 + i * 0.135);
      pose.elbows[i] = elbow(pose, i ? 1 : -1, pose.hands[i]);
    }
    result.push(
      ...worker('saw' + s, point(1, s * 1.22), (-s * Math.PI) / 2, pose),
    );
  }
  return result;
}
const runners = part(
  'skids',
  sides.map((s) =>
    box(1.38 * s - 0.09, -1.13, 0, 0.18, 2.38, 0.09, timber, 'hutTimber'),
  ),
);
const log = roundLog(-2.2, 2.2, 0, 0, 0.205);
function handle(x: number, feet: number, lift: number, stride: number) {
  const grip = point(x, feet - 0.42, 1.04);
  const a = 0.48 + lift * 0.71;
  const tip = point(
    x,
    grip.y - 0.69 * Math.sin(a),
    grip.z - 0.69 * Math.cos(a),
  );
  const pose = liftingPose(0.44, 1, 0.37, stride);
  for (const i of [0, 1]) {
    const u = i * 0.22;
    pose.hands[i] = point(
      0.42 + u * Math.sin(a),
      (i ? 1 : -1) * 0.025,
      grip.z - u * Math.cos(a),
    );
    pose.elbows[i] = elbow(pose, i ? 1 : -1, pose.hands[i]);
  }
  return { pose, tip, grip };
}
function hauling(t: number) {
  const progress = phase(t, 1, 7);
  const lift = phase(t, 7, 8) - phase(t, 11, 12);
  const y = 1.02 - 2 * progress;
  const feet = y + 0.9 + 2 * phase(t, 8, 11);
  const parts = [part('stem', log, point(0, y, 0.295))];
  for (const s of sides) {
    const x = s * 1.12;
    const { pose, tip, grip } = handle(
      x,
      feet,
      lift,
      progress * 3 + phase(t, 8, 11) * 3,
    );
    parts.push(...worker('haul' + s, point(x, feet), -Math.PI / 2, pose));
    parts.push(
      part('cant' + s, [
        tube(tip, grip, 0.032, timber, 'timber'),
        tube(tip, point(x, tip.y - 0.15, tip.z + 0.065), 0.028, iron, 'iron'),
      ]),
    );
  }
  return parts;
}
export const skids = {
  key: 'holzruecken',
  center: point(),
  radius: 4,
  period: 12,
  idle: () => [runners],
  moving: (t: number) => [runners, ...hauling(t)],
};
export const crosscut = {
  key: 'holzplatz',
  center: point(),
  radius: 4,
  period: 12,
  idle: () => [buck],
  moving: (t: number) => [buck, ...sawing(t)],
};

const lane = part('lane', [
  box(-3, -2, -0.028, 6, 4.5, 0.028, 0xa18b69, 'trackSand'),
]);
export const logDispatch = {
  ...skids,
  key: 'rundholz',
  idle: () => [lane, ...skids.idle()],
  moving: (t: number) => [lane, ...skids.moving(t)],
};
