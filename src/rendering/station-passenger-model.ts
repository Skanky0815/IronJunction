import type { Network } from '../shared/types';
import { stationPlatform, placedPlatformParts } from './platform-model';
import { point, assemblyAnchor } from './modular/assembly';
import type { Vec3 } from './modular/assembly';
import { platformWaitingSlots, waitingPeople } from './platform-waiting-slots';
import type { WaitingSlot } from './platform-waiting-slots';
import { placedStationPerson } from './station-people-model';
import { placedSeatedPerson } from './station-seated-model';
const layouts = new WeakMap<Network, ReturnType<typeof createLayout>>();
function createLayout(network: Network) {
  const placements = stationPlatform(network);
  const decks = placements.filter((p) => p.kind === 'gravel');
  const center =
    decks.reduce((n, p) => n + p.origin.x, 0) / Math.max(1, decks.length);
  const master = point(center - 3, (decks[0]?.origin.y ?? 354) + 0.65, 0.38);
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
export function stationPassengerParts(
  network: Network,
  count: number,
  seed: string,
) {
  let layout = layouts.get(network);
  if (!layout) {
    layout = createLayout(network);
    layouts.set(network, layout);
  }
  const seated = Math.min(layout.seats.length, Math.ceil(count / 4));
  const standing = waitingPeople(layout.slots, count - seated, seed);
  return {
    standing: standing.length,
    seated,
    parts: [
      ...placedStationPerson(
        'stationmaster',
        layout.master,
        Math.PI / 2,
        false,
      ),
      ...standing.flatMap((p) =>
        placedStationPerson(p.kind, p.position, p.angle, p.luggage, p.palette),
      ),
      ...seatedPeople(layout.seats, seated, seed),
    ],
  };
}
function seatedPeople(slots: WaitingSlot[], count: number, seed: string) {
  return waitingPeople(slots, count, seed).flatMap((p) =>
    placedSeatedPerson(
      p.kind,
      p.position,
      slots.find((s) => s.id === p.id)!.angle,
      p.palette,
    ),
  );
}
