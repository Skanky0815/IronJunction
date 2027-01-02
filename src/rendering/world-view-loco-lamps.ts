import { isG10 } from '../shared/vehicle-parts';
import { isT161 } from '../shared/t161-geometry';
import { DII } from '../shared/dii-geometry';
import { diiAnchors } from './dii-gear';
import { XVIIIH } from '../shared/xviiih-geometry';
import { BAY55 } from '../shared/bay55-geometry';
import { G34H } from '../shared/g34h-geometry';
import { P35N } from '../shared/p35n-geometry';
import { p42Models } from '../shared/p42-family';
import { ptlEntries } from '../shared/ptl-geometry';
import { isT18 } from '../shared/t18-geometry';
import { hasG12Chassis } from '../shared/g12-family';
import { VIB } from '../shared/vib-geometry';
import { WT5 } from '../shared/wt5-geometry';
import { VIC } from '../shared/vic-geometry';
import { vibAnchors } from './vib-anchors';
import { wt5Anchors } from './wt5-anchors';
import { vicAnchors } from './vic-anchors';
import { GT44 } from '../shared/gt44-geometry';
import { gt44Anchors } from './gt44-gear';
import { malletPose } from './gt44-track';
import { ITV } from '../shared/itv-geometry';
import { itvTrack } from './itv-track';
import { itvAnchors } from './itv-model';
import { r33Anchors } from './r33-gear';
import { dxiAnchors } from './dxi-gear';
import { ptlAnchors } from './ptl-gear';
import { lampPosition } from './t18-anchors';
import { t161Light } from './t161-anchors';
import type { GameState, Vehicle } from '../shared/types';
import { g81Lamps } from './g81-game-lamps';
import { isG81Vehicle } from './g81-vehicle';
import type { LightSet, LightSource } from './lights/light-sources';
import { isTailLocomotive, lampLight, locoLampSpots } from './loco-lamps';
import type { LampSink } from './loco-lamps';
import { point } from './modular/assembly';
import { p8Lamps } from './p8-game-lamps';
import { isP8Vehicle } from './p8-vehicle';
import type { renderVehiclePoses } from './render-vehicle-poses';
import { s9Lamps } from './s9-game-lamps';
import { g3Lamps } from './g3-game-lamps';
import { isG3Vehicle } from './g3-vehicle';
import { isS9Vehicle } from './s9-vehicle';
import { t11Lamps } from './t11-game-lamps';
import { isT11Vehicle } from './t11-vehicle';
import { t3Lamps } from './t3-game-lamps';
import { isT3Vehicle } from './t3-vehicle';
import { RAIL_LEVEL } from './track-style';
const tankLights: Record<string, ReturnType<typeof r33Anchors>> = {
  [VIB.model]: vibAnchors(),
  [WT5.model]: wt5Anchors(),
  [VIC.model]: vicAnchors(),
  [DII.model]: diiAnchors(),
  'Bayerische R 3/3': r33Anchors(),
  'Bayerische D XI': dxiAnchors(),
  ...ptlEntries(ptlAnchors(0)),
};
type Pose = ReturnType<typeof renderVehiclePoses>[number];
const FALLBACK_HEIGHT = 1.3;

function tankLamps(
  sink: LampSink,
  v: Vehicle,
  mode: string,
  pose: Pose,
  tail: boolean,
) {
  for (const spot of locoLampSpots(v.facing, mode, tail))
    lampLight(
      sink,
      pose,
      tankLights[v.model]['light:' + spot.end + ':' + spot.side],
      spot,
    );
}
function articulatedLamps(
  sink: LampSink,
  v: Vehicle,
  mode: string,
  pose: Pose,
  s: GameState,
  tail: boolean,
) {
  const mallet = v.model === GT44.model;
  const bend = mallet
    ? { front: malletPose(s, v).joint, rear: 0 }
    : itvTrack(s, v);
  const anchors = mallet ? gt44Anchors(0, bend.front) : itvAnchors(bend);
  for (const spot of locoLampSpots(v.facing, mode, tail)) {
    const yaw = spot.end > 0 ? bend.front : bend.rear;
    lampLight(
      (p, a, r) => sink(p, a + yaw, r),
      pose,
      anchors['light:' + spot.end + ':' + spot.side],
      spot,
    );
  }
}
const usesG81Lamps = (v: Vehicle) =>
  isG81Vehicle(v) || isG10(v.model) || hasG12Chassis(v.model);
const expressLamps = new Set([
  'Preußische P 3.1',
  'Mecklenburgische P 3.1',
  'Preußische G 1',
  'Preußische G 2',
  'Preußische G 4.1',
  'Preußische G 4.2',
  'Preußische G 4.3',
  'Preußische G 5.1',
  'Preußische G 5.4',
  'Preußische P 1',
  'Preußische P 2',
  'Mecklenburgische P 2',
  'Preußische P 3.2',
  'Preußische S 1',
  'Preußische S 3',
  'Elsaß-Lothringische S 3',
  'Elsaß-Lothringische S 4',
  'Preußische S 4',
  ...Object.values(p42Models),
  'Sächsische VIII V1',
  'Preußische S 2',
  'Preußische S 7',
  'Preußische P 7',
  'Preußische P 10',
  'Preußische P 6',
  'Sächsische XII H2',
  'Preußische P 4.1',
  'Oldenburgische P 4.1',
  'Oldenburgische S 5.2',
  'Oldenburgische S 3',
  'Preußische S 5.2',
  'Preußische S 6',
  'Preußische S 10',
  'Preußische S 10.2',
  'Preußische S 10.1',
  'Elsaß-Lothringische S 10.1',
  'Elsaß-Lothringische S 10.1 von Borries',
  'Preußische S 5.1',
  'Elsaß-Lothringische S 5',
]);
function t18Lamps(
  sink: LampSink,
  v: Vehicle,
  mode: string,
  pose: Pose,
  tail: boolean,
) {
  for (const spot of locoLampSpots(v.facing, mode, tail)) {
    const q = lampPosition(spot.end, spot.side);
    lampLight(sink, pose, { ...q, x: q.x + spot.end * 0.127 }, spot);
  }
}
const bavarianTender = new Set([
  'Bayerische S 3/6',
  P35N.model,
  XVIIIH.model,
  BAY55.model,
  G34H.model,
]);
function modularLamps(
  sink: LampSink,
  v: Vehicle,
  mode: string,
  pose: Pose,
  s: GameState,
  tail: boolean,
) {
  if (v.model === ITV.model || v.model === GT44.model)
    articulatedLamps(sink, v, mode, pose, s, tail);
  else if (tankLights[v.model]) tankLamps(sink, v, mode, pose, tail);
  else if (isS9Vehicle(v) || bavarianTender.has(v.model))
    s9Lamps(sink, v, mode, s, tail);
  else if (isG3Vehicle(v) || expressLamps.has(v.model))
    g3Lamps(sink, v, mode, s, tail);
  else if (isP8Vehicle(v)) p8Lamps(sink, v, mode, s, tail);
  else if (usesG81Lamps(v)) g81Lamps(sink, v, mode, s, tail);
  else if (isT18(v.model)) {
    t18Lamps(sink, v, mode, pose, tail);
  } else if (isT161(v.model)) {
    for (const spot of locoLampSpots(v.facing, mode, tail))
      lampLight(sink, pose, t161Light(spot.end, spot.side), spot);
  } else if (isT11Vehicle(v)) t11Lamps(sink, v, mode, pose, tail);
  else if (isT3Vehicle(v)) t3Lamps(sink, v, mode, pose, tail);
  else return false;
  return true;
}

function plainLamps(
  sink: LampSink,
  v: Vehicle,
  mode: string,
  pose: Pose,
  tail: boolean,
) {
  for (const spot of locoLampSpots(v.facing, mode, tail))
    lampLight(
      sink,
      pose,
      point(spot.end * (v.length / 2 - 0.18), spot.side * 0.8, FALLBACK_HEIGHT),
      spot,
    );
}

export function locoLampLights(s: GameState, poses: Pose[]) {
  const lights: LightSource[] = [];
  const sink: LampSink = (at, aim, red) =>
    lights.push({
      x: at.x,
      y: at.y,
      z: at.z + RAIL_LEVEL,
      tone: red ? 'tail' : 'oil',
      aim: { x: Math.cos(aim), y: Math.sin(aim) },
    });
  for (const pose of poses) {
    const v = s.vehicles[pose.id];
    if (pose.offstage || v.kind !== 'locomotive') continue;
    const consist = s.consists.find((c) => c.id === pose.consistId);
    if (!consist) continue;
    const mode = consist.movementMode,
      tail = isTailLocomotive(consist, v.id);
    if (!modularLamps(sink, v, mode, pose, s, tail))
      plainLamps(sink, v, mode, pose, tail);
  }
  return lights;
}

export const showLocoLamps = (set: LightSet, s: GameState, poses: Pose[]) =>
  set.move(locoLampLights(s, poses));
