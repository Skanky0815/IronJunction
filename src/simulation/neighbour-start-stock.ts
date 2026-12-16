import type { GameState } from '../shared/types';
import { neighbourStations } from './neighbour-stock';
import { offstageAt, portalById } from './portals';
import { wagonClasses } from './wagon-classes';
import { wagonVehicle } from './wagon-vehicles';
import { standardVariant } from './vehicle-variants';

const stock = {
  westhafen: [
    { track: 'F1', key: 'nm', number: 60201 },
    { track: 'G4', key: 'ssml', number: 60202 },
    { track: 'G4', key: 'omk', number: 60203 },
  ],
  lindenau: [
    { track: 'L5', key: 'omk', number: 60301 },
    { track: 'L4', key: 'smlru', number: 60302 },
    { track: 'L4', key: 'g', number: 60303 },
  ],
} as const;

type Entry = (typeof stock)[keyof typeof stock][number];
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
  const portal = portalById(s.network, station.portalIds[0]);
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
    if (station.id !== 'westhafen' && station.id !== 'lindenau') continue;
    for (const wagon of stock[station.id]) placeWagon(s, station, wagon);
  }
}
