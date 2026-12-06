import { applyCommand, tick } from '../simulation/engine';
import { wagonClasses } from '../simulation/wagon-classes';
import { visitingFleet } from '../simulation/world-fleet';
import {
  CURVE_RADIUS,
  curvedSiding,
  falkenriedFleet,
  levelState,
  parked,
} from './kit';
import { delivered, fleetVehicles } from './kit-vehicles-b';

export const CURVE = 'bogen';
export const CURVE_RUN = 80;
const SWEEP = Math.PI / 3;
export { CURVE_RADIUS };
export const CURVE_ARC = CURVE_RADIUS * SWEEP;

export const curveTrack = () => curvedSiding(CURVE_RUN, SWEEP);

export function personnelCurveState(wagon: 'c3' | 'pw3') {
  const fleet = falkenriedFleet();
  const s = levelState(curveTrack(), fleetVehicles(fleet, CURVE_CREW), []);
  const guest = visitingFleet(
    [{ classKey: 'omk', brakeCab: false }],
    1,
    s.seed,
  )['zug-wagen-1'];
  s.vehicles[guest.id] = guest;
  const model = wagonClasses.find((c) => c.key === wagon)!.model;
  const bought = delivered(s, ['Sml (Ru) · Rungenwagen', model]);
  const train = [...CURVE_CREW, guest.id, ...bought];
  const head = CURVE_RUN + CURVE_ARC - 10;
  s.consists = [parked('c1', train, CURVE, head, 'Bereit')];
  pushThroughCurve(s);
  return s;
}

const CURVE_CREW = ['lok-01', 'wagen-04'];

function pushThroughCurve(s: ReturnType<typeof levelState>) {
  const consistId = 'c1';
  applyCommand(s, { type: 'reverse', consistId });
  const distance = CURVE_RUN + 20;
  applyCommand(s, { type: 'driveTo', consistId, edgeId: CURVE, distance });
  s.paused = false;
  for (let i = 0; i < 20; i++) tick(s);
  s.paused = true;
}
