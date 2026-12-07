import type { Vehicle } from '../../shared/types';
import {
  serviceLines,
  serviceLocomotive,
} from '../../simulation/train-services';
import {
  falkenriedFleet,
  levelNetwork,
  levelState,
  parked,
  straight,
} from '../kit';
import type { TestLevel } from '../kit';

const LENGTH = 130;
const GAP = 8;
const TRACKS = [
  ['vorwaerts', 'Lokführer vorwärts', 0, 1],
  ['rueckwaerts', 'Lokführer rückwärts', 12, -1],
] as const;

function track() {
  const nodes = Object.fromEntries(
    TRACKS.flatMap(([id, , y]) => [
      [`${id}-a`, { x: 0, y }],
      [`${id}-b`, { x: LENGTH, y }],
    ]),
  );
  return levelNetwork(
    nodes,
    TRACKS.map(([id, name, y]) => ({
      id,
      name: `Testgleis · ${name}`,
      from: `${id}-a`,
      to: `${id}-b`,
      segments: straight({ x: 0, y }, { x: LENGTH, y }),
    })),
  );
}

function locomotives(): Vehicle[] {
  const fleet = falkenriedFleet();
  return [
    fleet['lok-01'],
    serviceLocomotive(fleet, serviceLines.passenger),
    serviceLocomotive(fleet, serviceLines.freight),
    serviceLocomotive(fleet, serviceLines.express),
  ];
}

function build() {
  const vehicles: Vehicle[] = [],
    consists = [];
  for (const [edgeId, name, , facing] of TRACKS) {
    let head = GAP;
    for (const loco of locomotives()) {
      const v = { ...loco, id: `${loco.id}-${edgeId}`, facing };
      head += v.length;
      vehicles.push(v);
      consists.push(parked(`c-${v.id}`, [v.id], edgeId, head, name));
      head += GAP;
    }
  }
  return levelState(track(), vehicles, consists);
}

export const level: TestLevel = {
  id: 'lokpersonal-richtung',
  title: { name: 'Testebene', kind: 'Lokführer vorwärts und rückwärts' },
  build,
};
