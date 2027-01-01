import type { GameState, StopMarker } from '../shared/types';
import { locomotiveClass } from './locomotive-classes';
import { locomotiveVehicle } from './locomotive-vehicle';
import { wagonClasses } from './wagon-classes';
import { wagonVehicle } from './wagon-vehicles';
import { OWN_FLEET } from './prices';
import { consistLength, occupancy } from './track';
import { parked } from './level-kit';
import { levelData } from '../levels/catalog';
export function receivingYard(s: GameState) {
  const yard = s.levelId && levelData(s.levelId).regional?.receiving;
  if (!yard) throw Error('Keine Einfahrgruppe für ' + s.levelId);
  return yard;
}
export function addLineEngine(s: GameState, model = 'Preußische G 12.1') {
  const { home } = receivingYard(s);
  const spec = locomotiveClass(model)!;
  const engine = locomotiveVehicle(spec, 'streckenlok', spec.number);
  s.vehicles[engine.id] = engine;
  s.consists.push(
    parked(engine.id, [engine.id], home.edgeId, home.distance, 'Bereit im Bw'),
  );
  s.transfers.lineEngines = {
    engines: [{ locomotiveId: engine.id, home }],
    jobs: [],
  };
}

function yardHalt(edgeId: string, distance: number): StopMarker {
  return {
    id: `H-${edgeId}`,
    kind: 'stop',
    name: `Halt ${edgeId.toUpperCase()}`,
    board: false,
    platform: false,
    position: { edgeId, distance, direction: -1 },
  };
}

function placeVans(s: GameState) {
  const plan = receivingYard(s).guardVans;
  if (!plan?.numbers.length) return;
  const { edgeId, distance, numbers } = plan;
  const track = s.network.edges[edgeId];
  const pwg = wagonClasses.find((c) => c.key === 'pwg')!;
  const vans = numbers.map((number, i) =>
    wagonVehicle(pwg, { id: 'reserve-pwg-' + i, number, owner: OWN_FLEET }),
  );
  const c = parked(
    'reserve-pwg',
    vans.map((v) => v.id),
    edgeId,
    distance,
    'Begleitwagen in Reserve',
  );
  for (const v of vans) s.vehicles[v.id] = v;
  if (
    !track ||
    distance > track.geometry.length ||
    distance < consistLength(s, c) ||
    occupancy(s).some((p) => p.edgeId === edgeId)
  )
    throw Error('Kein freies Abstellgleis für die Begleitwagen.');
  s.consists.push(c);
}

export function openYard(s: GameState) {
  if (s.region) placeVans(s);
  const { tracks, halt } = receivingYard(s);
  s.network = {
    ...s.network,
    stations: s.network.stations!.map((station) => ({
      ...station,
      freightTrackIds: [...tracks],
    })),
    stopMarkers: [
      ...s.network.stopMarkers,
      ...tracks.map((id) => yardHalt(id, halt)),
    ],
  };
}
