import { PLATFORM_HEIGHT } from './platform-deck';
import type { Network } from '../shared/types';
import { stationPlatform, placedPlatformParts } from './platform-model';
import { point, assemblyAnchor } from './modular/assembly';
import type { PlacedPart, Vec3 } from './modular/assembly';
import { platformWaitingSlots, waitingPeople } from './platform-waiting-slots';
import type { WaitingSlot } from './platform-waiting-slots';
import { placedStationPerson } from './station-people-model';
import { placedSeatedPerson } from './station-seated-model';
const layouts = new WeakMap<Network, ReturnType<typeof createLayout>>();
function createLayout(network: Network) {
  const placements = stationPlatform(network);
  const decks = placements.filter(
    (p) => p.kind === 'gravel' || p.kind === 'paved',
  );
  const master = masterPosition(decks);
  if (!master) return;
  const slots = platformWaitingSlots(placements).filter((s) =>
    clearOfMaster(s.position, master),
  );
  const seats = placements
    .filter((p) => p.kind === 'bench')
    .flatMap((p, i) => {
      const parts = placedPlatformParts(p);
      return [-1, 1].map((j) => ({
        id: `bench:${i}:${j}`,
        position: assemblyAnchor(parts, 'bench', `seat:${j}`)!,
        angle: p.angle + Math.PI / 2,
      }));
    });
  return { master, slots, seats };
}
function clearOfMaster(p: Vec3, master: Vec3) {
  return Math.hypot(p.x - master.x, p.y - master.y) > 1.4;
}
export type StationFigure = { id: string; parts: () => PlacedPart[] };
function layoutOf(network: Network) {
  let layout = layouts.get(network);
  if (!layout) {
    layout = createLayout(network);
    layouts.set(network, layout);
  }
  return layout;
}
export function stationPeople(network: Network, count: number, seed: string) {
  const layout = layoutOf(network);
  if (!layout) return { standing: 0, seated: 0, people: [] as StationFigure[] };
  const seated = Math.min(layout.seats.length, Math.ceil(count / 4));
  const standing = waitingPeople(layout.slots, count - seated, seed);
  const master: StationFigure = {
    id: 'master',
    parts: () =>
      placedStationPerson('stationmaster', layout.master, Math.PI / 2, false),
  };
  return {
    standing: standing.length,
    seated,
    people: [
      master,
      ...standing.map((p) => ({
        id: `stand:${p.id}`,
        parts: () =>
          placedStationPerson(
            p.kind,
            p.position,
            p.angle,
            p.luggage,
            p.palette,
          ),
      })),
      ...seatedPeople(layout.seats, seated, seed),
    ],
  };
}
export function stationPassengerParts(
  network: Network,
  count: number,
  seed: string,
) {
  const { standing, seated, people } = stationPeople(network, count, seed);
  return { standing, seated, parts: people.flatMap((p) => p.parts()) };
}
function seatedPeople(
  slots: WaitingSlot[],
  count: number,
  seed: string,
): StationFigure[] {
  return waitingPeople(slots, count, seed).map((p) => ({
    id: `seat:${p.id}`,
    parts: () =>
      placedSeatedPerson(
        p.kind,
        p.position,
        slots.find((s) => s.id === p.id)!.angle,
        p.palette,
      ),
  }));
}

function masterPosition(decks: ReturnType<typeof stationPlatform>) {
  const first = decks[0]?.origin;
  if (!first) return;
  const row = decks.filter(
    (p) => p.origin.y === first.y && p.origin.z === first.z,
  );
  const center = row.reduce((n, p) => n + p.origin.x, 0) / row.length;
  const target = center - 3;
  const near = row.reduce((best, p) =>
    Math.abs(p.origin.x - target) < Math.abs(best.origin.x - target) ? p : best,
  );
  const x = Math.max(near.origin.x - 4, Math.min(near.origin.x + 4, target));
  return point(x, first.y + 0.65, first.z + PLATFORM_HEIGHT);
}
