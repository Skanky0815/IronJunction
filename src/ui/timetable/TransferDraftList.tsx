import type { GameState } from '../../shared/types';
import { stationById } from '../../simulation/neighbour-stock';
import { clock } from '../../simulation/special-trains';

type Props = { state: GameState; open?: (locomotiveId: string) => void };

export function TransferDraftList({ state, open }: Props) {
  const drafts = [...state.transfers.drafts].sort(
    (a, b) => a.departure - b.departure,
  );
  return drafts.length ? (
    <ul aria-label="Entwürfe für eigene Übergaben">
      {drafts.map((draft) => {
        const station = stationById(state.network, draft.neighbourId);
        const label = `Entwurf · ${station?.name ?? draft.neighbourId} · ${clock(draft.departure)}`;
        return (
          <li key={draft.locomotiveId}>
            {open ? (
              <button
                className="secondary"
                onClick={() => open(draft.locomotiveId)}
              >
                {label}
              </button>
            ) : (
              label
            )}
            {draft.returnDeparture !== null && (
              <span> · zurück ${clock(draft.returnDeparture)}</span>
            )}
          </li>
        );
      })}
    </ul>
  ) : null;
}
