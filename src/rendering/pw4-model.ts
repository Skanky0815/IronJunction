import { saxBaggageParts } from './sax-baggage';
import { expressDoorDrives } from './express-coach-motion';
import { bayBaggageParts } from './bay-baggage';
import { postalParts } from './post4-model';
import { pw4GangwayParts } from './pw4-gangways';
import type { ExpressGangways } from './express-coach-gangway';
import { point, placeAssembly, transform } from './modular/assembly';
import { pw4Body } from './pw4-body';
import { pw4Frame } from './pw4-frame';
import { pw4Ends } from './pw4-ends';
import { pw4Roof } from './pw4-roof';
import { pw4SlidingDoors } from './pw4-doors';
import { pw4Anchors } from './pw4-anchors';
import { pw4Parcels } from './pw4-parcels';
import { type Pw4Variant } from './pw4-spec';
export function pw4Parts(
  v: Pw4Variant,
  open = 0,
  loaded = false,
  connections: ExpressGangways = {},
  doorSide = 0,
) {
  if (v === 'sax241a' || v === 'sax241b')
    return saxBaggageParts(
      open,
      loaded,
      connections,
      doorSide,
      v === 'sax241b',
    );
  if (v === 'bay06')
    return bayBaggageParts(open, loaded, connections, doorSide);
  if (v === 'postal') return postalParts(open, loaded, connections);
  return [
    { id: 'pw4', origin: point(), shapes: [], anchors: pw4Anchors() },
    ...pw4Frame(),
    ...pw4Body(),
    ...pw4Ends(v),
    ...pw4GangwayParts(v, connections),
    ...pw4Roof(),
    ...pw4SlidingDoors(open),
    ...(loaded ? pw4Parcels() : []),
  ];
}
export function placedPw4(
  v: Pw4Variant,
  angle = 0,
  open = 0,
  loaded = false,
  bogies = [0, 0],
  connections: ExpressGangways = {},
  doorSide = 0,
) {
  return placeAssembly(
    { id: 'pw4', parts: pw4Parts(v, open, loaded, connections, doorSide) },
    {
      ...(v === 'bay06' ? expressDoorDrives(open, doorSide) : {}),
      'bogie:-1': bogies[0],
      'bogie:1': bogies[1],
    },
  ).map((p) => ({
    ...p,
    position: transform(p.position, point(), angle),
    angle: p.angle + angle,
  }));
}
