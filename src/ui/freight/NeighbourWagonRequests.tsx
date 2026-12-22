import { GoodsLabel } from '../common/WagonGoods';
import { useState } from 'react';
import type { NeighbourWagonRequest, WagonNeed } from '../../shared/types';
import { validWagonNeed } from '../../simulation/transfer-wagon-need';
import type { AppCtx } from '../app/derive';
import { WagonNeedFields } from '../transfers/WagonNeedFields';

type Props = { ctx: AppCtx; neighbourId: NeighbourWagonRequest['neighbourId'] };

function WaitingRequests({ ctx, neighbourId }: Props) {
  const requests = ctx.state.transfers.wagonRequests.filter(
    (r) => r.neighbourId === neighbourId,
  );
  return requests.map(({ id, need }) => (
    <div className="neighbour-wagon-request" key={id}>
      <span>
        Offen · {need.count} × {need.classKey.toUpperCase()} ·{' '}
        <GoodsLabel id={need.commodity} />
      </span>
      <button
        className="secondary compact"
        onClick={() =>
          ctx.command({ type: 'cancelNeighbourWagonRequest', requestId: id })
        }
      >
        Stornieren
      </button>
    </div>
  ));
}

export function NeighbourWagonRequests({ ctx, neighbourId }: Props) {
  const [need, setNeed] = useState<WagonNeed>();
  function send() {
    if (!need) return;
    ctx.command({ type: 'requestNeighbourWagons', neighbourId, need });
    setNeed(undefined);
  }
  return (
    <details className="neighbour-wagon-requests">
      <summary>Wagenbedarf melden</summary>
      <WaitingRequests {...{ ctx, neighbourId }} />
      {ctx.state.freight?.collectionOrigin === neighbourId &&
        ctx.state.freight.phase !== 'complete' && (
          <p>Übergabe für Wagenbedarf gebildet.</p>
        )}
      <WagonNeedFields
        {...{ ctx, neighbourId }}
        value={need}
        change={setNeed}
      />
      <button
        className="secondary"
        disabled={!need || !validWagonNeed(ctx.state, neighbourId, need)}
        onClick={send}
      >
        Bedarf melden
      </button>
    </details>
  );
}
