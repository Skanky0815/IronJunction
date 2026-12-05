import { scaledStationPart, clothingColor } from './station-people-transforms';
import { recolorStationPerson } from './station-people-palette';
import type { StationPalette } from './station-people-palette';
import { personnelParts } from './personnel-model';
import { point, placeAssembly, transform } from './modular/assembly';
import type { Part } from './modular/assembly';
import { personnelBone } from './personnel-mesh';
import { stationPersonHead } from './station-people-head';
import {
  stationPersonTorso,
  stationPersonLuggage,
} from './station-people-clothing';
import {
  STATION_PEOPLE,
  skirted,
  stationPersonPose,
} from './station-people-spec';
import type { StationPerson } from './station-people-spec';
const models = new Map<string, Part[]>();
export function placedStationPerson(
  kind: StationPerson,
  origin = point(),
  angle = 0,
  luggage = true,
  palette: StationPalette = 'original',
) {
  const root = `station-person:${kind}`,
    parts = recolorStationPerson(
      stationPersonModel(kind, luggage),
      kind,
      palette,
    );
  return placeAssembly({ id: root, parts }, {}).map((p) => ({
    ...p,
    position: transform(p.position, origin, angle),
    angle: p.angle + angle,
  }));
}
function baseParts(kind: StationPerson) {
  const root = `station-person:${kind}`;
  return personnelParts('driver', stationPersonPose(kind))
    .filter(
      (p) =>
        ![
          'personnel:driver',
          'personnel:driver:torso',
          'personnel:driver:head',
          'personnel:driver:equipment',
        ].includes(p.id),
    )
    .filter(
      (p) => !(skirted(kind) || kind === 'child') || !p.id.includes(':leg:'),
    )
    .map((p) => ({
      ...p,
      id: p.id.replace('personnel:driver', root),
      parent: root,
      shapes: p.shapes.map((shape) => ({
        ...shape,
        color: clothingColor(kind, shape.color),
      })),
    }));
}
function childLegs() {
  const p = stationPersonPose('child'),
    c = STATION_PEOPLE.child;
  return [-1, 1].flatMap((side, i) => [
    ...personnelBone(
      point(0, side * 0.105, 0.88),
      point(p.knees[i].x, p.knees[i].y, 0.54),
      0.097,
      0.084,
      c.trousers,
    ),
    ...personnelBone(
      point(p.knees[i].x, p.knees[i].y, 0.56),
      point(p.feet[i].x, p.feet[i].y, 0.35),
      0.061,
      0.057,
      c.skin,
    ),
    ...personnelBone(
      point(p.feet[i].x, p.feet[i].y, 0.36),
      point(p.feet[i].x, p.feet[i].y, 0.12),
      0.06,
      0.053,
      0xb5b39f,
    ),
  ]);
}

function stationPersonParts(kind: StationPerson, luggage: boolean) {
  const p = stationPersonPose(kind),
    root = `station-person:${kind}`;
  const part = (id: string, shapes: Part['shapes']): Part => ({
    id: `${root}:${id}`,
    parent: root,
    origin: point(),
    shapes,
  });
  const parts: Part[] = [
    {
      id: root,
      origin: point(),
      shapes: [],
      anchors: { stand: point(), head: p.head, rightHand: p.hands[1] },
    },
    ...baseParts(kind),
    part('torso', stationPersonTorso(kind)),
    part('head', stationPersonHead(kind, p.head)),
    ...(luggage || kind === 'stationmaster'
      ? [part('luggage', stationPersonLuggage(kind, p))]
      : []),
    ...(kind === 'child' ? [part('legs', childLegs())] : []),
  ];
  return parts;
}

function stationPersonModel(kind: StationPerson, luggage: boolean) {
  const key = `${kind}/${luggage}`;
  let parts = models.get(key);
  if (!parts) {
    const scale = STATION_PEOPLE[kind].height / 1.77;
    parts = stationPersonParts(kind, luggage).map((p) =>
      scaledStationPart(p, scale),
    );
    models.set(key, parts);
  }
  return parts;
}
