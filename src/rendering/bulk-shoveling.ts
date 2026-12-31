import { personnelTorso, PERSONNEL_COLORS } from './personnel-clothing';
import { personnelOval } from './personnel-mesh';
import type { PersonnelPose } from './personnel-poses';
import type { Vehicle } from '../shared/types';
import { point, type PlacedPart, type Vec3 } from './modular/assembly';
import { placedPersonnel } from './personnel-model';
import { personnelPose } from './personnel-poses';
import { surface, tube } from './platform-primitives';
import { bulkLoadOf, heapHeight } from './cargo-bed';
import { rockOf } from './bulk-surface';
import { OMK } from './omk-geometry';
import { OMK_LOAD_BED } from './omk-loads';
import { isOmkVehicle, omkFill } from './omk-vehicle-layout';
import { isOmmkVehicle, ommkVehicleVariant } from './ommk-vehicle';
import { ommkLoadBed } from './ommk-model';
import { ommkSpec } from './ommk-spec';

function openBed(v: Vehicle) {
  if (isOmkVehicle(v)) return { bed: OMK_LOAD_BED, center: -OMK.center };
  if (!isOmmkVehicle(v)) return;
  const spec = ommkSpec(ommkVehicleVariant(v));
  if (spec.high) return;
  return { bed: ommkLoadBed(spec), center: spec.bodyCenter - spec.center };
}

export function shovelSite(v: Vehicle, side: number, rail: number) {
  const load = bulkLoadOf(v.cargo),
    open = openBed(v);
  if (!load || !open || v.load <= 0) return;
  const { bed, center } = open;
  const z = bed.floor + omkFill(v) * (heapHeight(bed, -0.36, 0.12) - bed.floor);
  return {
    base: point(center * side - 0.36, 0.12, rail + z),
    load,
    color: rockOf(load).color,
  };
}

function stroke(elapsed: number) {
  const t = (elapsed % 3.2) / 3.2;
  const ease = (a: number, b: number) => {
    const x = Math.min(1, Math.max(0, (t - a) / (b - a)));
    return x * x * (3 - 2 * x);
  };
  const lift = ease(0.13, 0.46) - ease(0.75, 1);
  const turn = ease(0.26, 0.56) - ease(0.69, 0.97);
  const tip = ease(0.53, 0.65) - ease(0.67, 0.81);
  const reach = 0.19 + 0.14 * (ease(0, 0.15) - ease(0.69, 0.92));
  const dip = 0.76 - 0.66 * lift + 0.19 * tip;
  const at = (u: number) =>
    point(
      reach + u * Math.sqrt(1.38 - dip * dip),
      -0.27 + u * 0.39,
      0.79 + 0.43 * lift - u * dip,
    );
  return { at, lift, tip, turn, t };
}

function tool({ at, tip }: ReturnType<typeof stroke>) {
  const end = at(1);
  const edge = (x: number, y: number) =>
    point(end.x + x, end.y + y, end.z - x * (0.1 + tip));
  return [
    tube(at(0), end, 0.023, 0xad8151, 'timber'),
    tube(at(0.87), end, 0.035, 0x353c3e),
    surface(
      [
        edge(-0.02, -0.14),
        edge(0.25, -0.12),
        edge(0.25, 0.12),
        edge(-0.02, 0.14),
      ],
      0x979c95,
      'iron',
    ),
  ];
}

function shovelLoad(
  base: Vec3,
  angle: number,
  m: ReturnType<typeof stroke>,
  color: number,
): PlacedPart {
  const end = m.at(1);
  const thrown = m.t > 0.55 && m.t < 0.92;
  const shapes = Array.from({ length: 8 }, (_, i) => {
    const fall = Math.max(0, (m.t - 0.55 - i * 0.006) * 3.2);
    const x = thrown
      ? 1.54 + fall * (0.68 + i * 0.064)
      : end.x + 0.07 + (i % 3) * 0.05;
    const z = thrown ? 1.08 + fall * 0.42 - 4.905 * fall * fall : end.z + 0.05;
    const y = 0.02 + i * 0.025;
    const h = m.t >= 0.92 ? -base.z - 0.2 : Math.max(-base.z - 0.2, z);
    return tube(point(x, y, h), point(x + 0.063, y, h + 0.02), 0.042, color);
  });
  return {
    id: 'shovel:load',
    position: base,
    origin: point(),
    angle: thrown ? 1.42 : angle,
    shapes,
  };
}

function diggingPose(m: ReturnType<typeof stroke>) {
  const p = personnelPose('fireman');
  const bend = 1 - m.lift;
  const tilt = 0.18 + 0.65 * bend;
  p.hip = point(0, 0, 0.87 - 0.21 * bend);
  p.knees = [
    point(-0.065 + 0.24 * bend, -0.13, 0.45 - 0.035 * bend),
    point(0.21 + 0.1 * bend, 0.14, 0.45 - 0.035 * bend),
  ];
  const spine = (length: number, lean: number) =>
    point(
      p.hip.x + length * Math.sin(lean),
      0,
      p.hip.z + length * Math.cos(lean),
    );
  p.shoulder = spine(0.54, tilt);
  p.head = spine(0.77, tilt * 0.87 + 0.11);
  p.hands = [m.at(0.04), m.at(0.4)];
  p.elbows = [elbow(p, -1, p.hands[0]), elbow(p, 1, p.hands[1])];
  return p;
}

function elbow(p: PersonnelPose, side: number, hand: Vec3) {
  const a = point(p.shoulder.x, side * 0.19, p.shoulder.z - 0.035);
  const dx = hand.x - a.x,
    dy = hand.y - a.y,
    dz = hand.z - a.z;
  const d = Math.hypot(dx, dy, dz);
  const dot = (-0.45 * dx + side * 0.65 * dy - 0.65 * dz) / (d * d);
  const x = -0.45 - dx * dot,
    y = side * 0.65 - dy * dot,
    z = -0.65 - dz * dot;
  const k =
    Math.sqrt(Math.max(0, 0.335 ** 2 - (d * d) / 4)) / Math.hypot(x, y, z);
  return point(
    a.x + dx / 2 + x * k,
    a.y + dy / 2 + y * k,
    a.z + dz / 2 + z * k,
  );
}

function jacket(p: PersonnelPose) {
  const tilt = Math.atan2(p.shoulder.x, p.shoulder.z - p.hip.z);
  const rotate = (q: Vec3) =>
    point(
      q.x * Math.cos(tilt) + q.z * Math.sin(tilt),
      q.y,
      p.hip.z + q.z * Math.cos(tilt) - q.x * Math.sin(tilt),
    );
  const upright = { ...p, hip: point(), shoulder: point(0, 0, 0.54) };
  return [
    ...personnelOval(
      p.hip,
      point(0.16, 0.194, 0.135),
      PERSONNEL_COLORS.trousers,
    ),
    ...personnelTorso(upright, 'fireman').map((s) =>
      s.kind === 'surface' ? { ...s, points: s.points.map(rotate) } : s,
    ),
  ];
}

export function shovelParts(
  site: NonNullable<ReturnType<typeof shovelSite>>,
  elapsed: number,
) {
  const m = stroke(elapsed),
    p = diggingPose(m),
    angle = 0.1 + 1.32 * m.turn;
  const parts = placedPersonnel('fireman', site.base, angle, p);
  for (const part of parts) {
    if (/:(leg|boot):/.test(part.id)) part.angle = 0.76;
    if (part.id.endsWith(':torso')) part.shapes = jacket(p);
    if (part.id.endsWith(':equipment')) part.shapes = tool(m);
  }
  return [...parts, shovelLoad(site.base, angle, m, site.color)];
}
