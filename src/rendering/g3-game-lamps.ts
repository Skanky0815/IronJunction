import {
  G1,
  G2,
  G41,
  G42,
  G43,
  G51,
  G54,
  P1,
  P2,
  P2M,
  P32,
} from '../shared/s1-geometry';
import { isP42 } from '../shared/p42-family';
import {
  s3Lamp,
  s4Lamp,
  s51Lamp,
  p42Lamp,
  viiiv1Lamp,
  xiih2Lamp,
  p41Lamp,
  p41oLamp,
  s52oLamp,
  s3oLamp,
  s52Lamp,
  s6Lamp,
  tenLamp,
} from '../shared/s3-geometry';
import { s1Lamp } from './s1-model';
import type { GameState, Vehicle } from '../shared/types';
import { renderPartPoses } from './vehicle-grade';
import { lampLight, locoLampSpots } from './loco-lamps';
import type { LampSink } from './loco-lamps';
import { point } from './modular/assembly';
import { g3LampPosition } from './g3-anchors';

export function g3Lamps(
  sink: LampSink,
  v: Vehicle,
  mode: string,
  s: GameState,
  tail = false,
) {
  const poses = renderPartPoses(s, v.id);
  for (const spot of locoLampSpots(v.facing, mode, tail)) {
    const { end, side } = spot;
    const pose = poses.find(
      (p) => p.partId === (end > 0 ? 'engine' : 'tender'),
    );
    if (!pose) continue;
    const lamp = lampPosition(v.model)(end, side);
    lampLight(
      sink,
      pose,
      point(lamp.x + end * 0.105 - pose.center, lamp.y, lamp.z),
      spot,
    );
  }
}

function lampPosition(model: string) {
  if (model === 'Preußische S 2') return tenLamp('s2');
  if (model === 'Preußische S 7') return tenLamp('s7');
  if (model === 'Preußische P 7') return tenLamp('p7');
  if (model === 'Preußische P 10') return tenLamp('p10');
  if (model === 'Preußische P 6') return tenLamp('p6');
  if (model === 'Preußische S 4') return s4Lamp;
  if (isP42(model)) return p42Lamp;
  if (model === 'Sächsische VIII V1') return viiiv1Lamp;
  if (model === 'Sächsische XII H2') return xiih2Lamp;
  if (model === 'Preußische P 4.1') return p41Lamp;
  if (model === 'Oldenburgische P 4.1') return p41oLamp;
  if (model === 'Oldenburgische S 5.2') return s52oLamp;
  if (model === 'Oldenburgische S 3') return s3oLamp;
  if (model === 'Preußische S 5.2') return s52Lamp;
  return expressLamp(model);
}

function expressLamp(model: string) {
  if (model === 'Preußische S 10') return tenLamp('s10');
  if (model === 'Preußische S 10.2') return tenLamp('s102');
  if (model === 'Preußische S 10.1') return tenLamp('s101');
  if (model === 'Elsaß-Lothringische S 10.1') return tenLamp('s101');
  if (model === 'Elsaß-Lothringische S 10.1 von Borries')
    return tenLamp('s101');
  if (model === 'Preußische S 6') return s6Lamp;
  if (model === 'Preußische S 5.1') return s51Lamp;
  if (model === 'Elsaß-Lothringische S 5') return s51Lamp;
  if (
    model === 'Preußische S 3' ||
    model === 'Elsaß-Lothringische S 3' ||
    model === 'Elsaß-Lothringische S 4'
  )
    return s3Lamp;
  return singleLeadingLamp(model);
}
function singleLeadingLamp(model: string) {
  if (model === 'Preußische G 1')
    return (end: number, s: number) => s1Lamp(end, s, G1);
  if (model === 'Preußische G 2')
    return (end: number, s: number) => s1Lamp(end, s, G2);
  if (model === 'Preußische G 4.1')
    return (end: number, s: number) => s1Lamp(end, s, G41);
  if (model === 'Preußische G 4.2')
    return (end: number, s: number) => s1Lamp(end, s, G42);
  if (model === 'Preußische G 4.3')
    return (end: number, s: number) => s1Lamp(end, s, G43);
  if (model === 'Preußische G 5.1')
    return (end: number, s: number) => s1Lamp(end, s, G51);
  if (model === 'Preußische G 5.4')
    return (end: number, s: number) => s1Lamp(end, s, G54);
  if (model === 'Preußische P 1')
    return (end: number, s: number) => s1Lamp(end, s, P1);
  if (model === 'Preußische P 2')
    return (end: number, s: number) => s1Lamp(end, s, P2);
  if (model === 'Mecklenburgische P 2')
    return (end: number, s: number) => s1Lamp(end, s, P2M);
  if (model === 'Preußische P 3.2')
    return (end: number, s: number) => s1Lamp(end, s, P32);
  return model === 'Preußische S 1' ||
    model === 'Preußische P 3.1' ||
    model === 'Mecklenburgische P 3.1'
    ? s1Lamp
    : g3LampPosition;
}
