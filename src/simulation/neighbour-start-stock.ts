import { requireNeighbourPortal } from './neighbour-connection';
import type { GameState } from '../shared/types';
import { neighbourStations } from './neighbour-stock';
import { offstageAt } from './portals';
import { wagonClasses } from './wagon-classes';
import { wagonVehicle } from './wagon-vehicles';
import { standardVariant } from './vehicle-variants';

import type { Reserve as Entry } from '../levels/network/rail-network';
import { stateLevel, stationLevels } from '../levels/catalog';
type Station = ReturnType<typeof neighbourStations>[number];

function reserveWagon(station: Station, entry: Entry) {
  const wagonClass = wagonClasses.find((c) => c.key === entry.key)!;
  const id = `reserve-${station.id}-${entry.number}`;
  return wagonVehicle(
    wagonClass,
    {
      id,
      number: `${wagonClass.mark} ${entry.number}`,
      owner: `Wagenbestand ${station.name}`,
    },
    {
      ...standardVariant,
      brakeCab: wagonClass.cab !== 'none' && wagonClass.cab !== undefined,
    },
  );
}

function placeWagon(s: GameState, station: Station, entry: Entry) {
  const vehicle = {
    ...reserveWagon(station, entry),
    homeStation: station.name,
  };
  const { id } = vehicle;
  s.vehicles[id] = vehicle;
  const portal = requireNeighbourPortal(s.network, station.id, 'inbound');
  s.consists.push({
    id: `abgestellt-${id}`,
    ...offstageAt(portal, vehicle.length),
    vehicleIds: [id],
    movementMode: 'shunt',
    speed: 0,
    acceleration: 0,
    target: null,
    stopReason: 'destination',
    status: `Abgestellt · ${station.name} · ${entry.track}`,
  });
  s.transfers.parkedWagons.push({
    neighbourId: station.id,
    track: entry.track,
    vehicleId: id,
  });
}

export function placeInitialNeighbourStock(s: GameState) {
  for (const station of neighbourStations(s.network)) {
    const origin = stateLevel(s)?.id;
    const target = stationLevels.find((l) => l.id === station.id);
    const wagons = origin ? (target?.neighbour.reserves?.[origin] ?? []) : [];
    for (const wagon of wagons) placeWagon(s, station, wagon);
  }
}
