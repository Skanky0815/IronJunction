import { point, placeAssembly, transform } from './modular/assembly';
import type { Part } from './modular/assembly';
import { personnelParts } from './personnel-model';
import { stationPersonHead } from './station-people-head';
import { stationPersonUpperBody } from './station-people-clothing';
import { clothingColor, scaledStationPart } from './station-people-transforms';
import { STATION_PEOPLE, skirted } from './station-people-spec';
import type { StationPerson } from './station-people-spec';
import { recolorStationPerson } from './station-people-palette';
import type { StationPalette } from './station-people-palette';
import type { PersonnelPose } from './personnel-poses';
import {
  seatedLegs,
  seatedSkirt,
  mapSeatedShape,
} from './station-seated-shapes';
const models = new Map<string, Part[]>();
export function placedSeatedPerson(
  kind: StationPerson,
  seat = point(),
  angle = 0,
  palette: StationPalette = 'original',
  seatHeight = 0.475,
) {
  const parts = recolorStationPerson(
    seatedModel(kind, seatHeight),
    kind,
    palette,
  );
  return placeAssembly({ id: `seated:${kind}`, parts }, {}).map((p) => ({
    ...p,
    position: transform(p.position, seat, angle),
    angle: p.angle + angle,
  }));
}
function seatedModel(kind: StationPerson, seatHeight: number) {
  const key = `${kind}/${seatHeight}`;
  let parts = models.get(key);
  if (!parts) {
    const scale = STATION_PEOPLE[kind].height / 1.77;
    const drop =
      kind === 'child' ? Math.min(seatHeight, 0.475 * scale) : seatHeight;
    parts = buildSeated(kind, drop / scale).map((p) =>
      scaledStationPart(p, scale),
    );
    if (models.size >= 16) models.delete(models.keys().next().value!);
    models.set(key, parts);
  }
  return parts;
}
function seatedPose(drop: number): PersonnelPose {
  return {
    hip: point(0, 0, 0.08),
    shoulder: point(0.01, 0, 0.57),
    head: point(0.03, 0, 0.82),
    feet: [point(0.43, -0.13, -drop), point(0.43, 0.13, -drop)],
    knees: [point(0.39, -0.13, 0.025), point(0.39, 0.13, 0.025)],
    elbows: [point(0.08, -0.23, 0.3), point(0.08, 0.23, 0.3)],
    hands: [point(0.27, -0.12, 0.17), point(0.27, 0.12, 0.17)],
  };
}
function buildSeated(kind: StationPerson, drop: number): Part[] {
  const p = seatedPose(drop),
    root = `seated:${kind}`;
  const part = (name: string, shapes: Part['shapes']): Part => ({
    id: `${root}:${name}`,
    parent: root,
    origin: point(),
    shapes,
  });
  return [
    seatedRoot(root, p),
    ...seatedLimbs(kind, p, root),
    part('head', stationPersonHead(kind, p.head)),
    part(
      'torso',
      stationPersonUpperBody(kind).map((s) =>
        mapSeatedShape(s, (v) => point(v.x, v.y, Math.max(v.z, 0.89) - 0.8)),
      ),
    ),
    part('legs', seatedLegs(kind, p)),
    ...(skirted(kind) ? [part('skirt', seatedSkirt(kind, drop))] : []),
  ];
}
function seatedLimbs(kind: StationPerson, pose: PersonnelPose, root: string) {
  return personnelParts('driver', pose)
    .filter((p) =>
      [
        'neck',
        'arm:-1',
        'arm:1',
        'hand:-1',
        'hand:1',
        'boot:-1',
        'boot:1',
      ].some((name) => p.id === `personnel:driver:${name}`),
    )
    .map((p) => ({
      ...p,
      id: p.id.replace('personnel:driver', root),
      parent: root,
      shapes: p.shapes.map((s) => {
        const shape = { ...s, color: clothingColor(kind, s.color) };
        return p.id.includes(':boot:')
          ? mapSeatedShape(shape, (v) => point(v.x, v.y, v.z + pose.feet[0].z))
          : shape;
      }),
    }));
}

function seatedRoot(root: string, p: PersonnelPose): Part {
  return {
    id: root,
    origin: point(),
    shapes: [],
    anchors: {
      seat: point(),
      leftFoot: p.feet[0],
      rightFoot: p.feet[1],
      leftHand: p.hands[0],
      rightHand: p.hands[1],
    },
  };
}
