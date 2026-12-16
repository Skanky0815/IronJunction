import type { GameState } from '../../shared/types';
import { neighbourYard } from '../../simulation/neighbour-yard-layout';
import { usesReceivingTrack } from '../../simulation/neighbour-yard';
import { trainLabel } from '../../simulation/train-numbers';

type Props = { state: GameState; neighbourId: string };

function trackContents({ state, neighbourId }: Props, track: string) {
  const wagonIds = state.transfers.parkedWagons
    .filter((w) => w.neighbourId === neighbourId && w.track === track)
    .map((w) => state.vehicles[w.vehicleId]?.number);
  const trains = state.transfers.trips
    .filter(
      (t) =>
        t.neighbourId === neighbourId &&
        t.tracks &&
        usesReceivingTrack(state, t),
    )
    .flatMap((t) => {
      if (t.tracks?.receiving === track) return [trainLabel(t.train)];
      return t.tracks?.setOut === track &&
        (t.phase === 'ordered' || t.phase === 'departed')
        ? [`Absetzen für ${trainLabel(t.train)}`]
        : [];
    });
  return [...trains, ...wagonIds].filter(Boolean).join(' · ');
}

export function NeighbourYardStatus(p: Props) {
  const used = neighbourYard(p.neighbourId).flatMap((g) => {
    const contents = trackContents(p, g.id);
    return contents
      ? [
          <li key={g.id}>
            {g.id} · {contents}
          </li>,
        ]
      : [];
  });
  return used.length ? (
    <details>
      <summary>Belegte und zugesagte Gleise</summary>
      <ul>{used}</ul>
    </details>
  ) : null;
}
