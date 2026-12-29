import { GoodsLabel } from '../common/WagonGoods';
import { useState } from 'react';
import type { NeighbourWagonRequest, WagonNeed } from '../../shared/types';
import { validWagonNeed } from '../../simulation/transfer-wagon-need';
import { requestedWagons } from '../../simulation/neighbour-wagon-requests';
import { stockTransferReason } from '../../simulation/neighbour-stock-dispatch';
import type { AppCtx } from '../app/derive';
import { WagonNeedFields } from '../transfers/WagonNeedFields';

type Props = { ctx: AppCtx; neighbourId: NeighbourWagonRequest['neighbourId'] };

function RequestTransfer(p: Props & { request: NeighbourWagonRequest }) {
  const { ctx, neighbourId, request } = p;
  const wagonIds = requestedWagons(ctx.state, request);
  if (wagonIds.length < request.need.count) return null;
  const reason = stockTransferReason(ctx.state, neighbourId, wagonIds);
  return (
    <button
      className="secondary compact"
      disabled={!!reason}
      title={reason ?? undefined}
      onClick={() =>
        ctx.command({ type: 'requestStockTransfer', neighbourId, wagonIds })
      }
    >
      Übergabe dafür anfordern
    </button>
  );
}

function WaitingRequests({ ctx, neighbourId }: Props) {
  const requests = ctx.state.transfers.wagonRequests.filter(
    (r) => r.neighbourId === neighbourId,
  );
  return requests.map((request) => (
    <WaitingRequest key={request.id} {...{ ctx, neighbourId, request }} />
  ));
}

function WaitingRequest(p: Props & { request: NeighbourWagonRequest }) {
  const { ctx, request } = p;
  const { id, need } = request;
  const ready = requestedWagons(ctx.state, request).length;
  return (
    <div className="neighbour-wagon-request">
      <span>
        {ready}/{need.count} bereit · {need.classKey.toUpperCase()} ·{' '}
        <GoodsLabel id={need.loaded ? need.commodity : null} />
      </span>
      <RequestTransfer {...p} />
      <button
        className="secondary compact"
        onClick={() =>
          ctx.command({ type: 'cancelNeighbourWagonRequest', requestId: id })
        }
      >
        Stornieren
      </button>
    </div>
  );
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
