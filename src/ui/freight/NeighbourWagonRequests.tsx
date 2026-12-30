import { SubHeading } from '../common/DetailHeading';
import { GoodsLabel } from '../common/WagonGoods';
import { useState } from 'react';
import type { NeighbourWagonRequest, WagonNeed } from '../../shared/types';
import { validWagonNeed } from '../../simulation/transfer-wagon-need';
import { requestedWagons } from '../../simulation/neighbour-wagon-requests';
import type { AppCtx } from '../app/derive';
import { WagonNeedFields } from '../transfers/WagonNeedFields';

type Props = { ctx: AppCtx; neighbourId: NeighbourWagonRequest['neighbourId'] };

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

function RequestForm({ ctx, neighbourId }: Props) {
  const [need, setNeed] = useState<WagonNeed>();
  function send() {
    if (!need) return;
    ctx.command({ type: 'requestNeighbourWagons', neighbourId, need });
    setNeed(undefined);
  }
  return (
    <details>
      <summary>Wagenbedarf melden</summary>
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

export function NeighbourWagonRequests(p: Props & { name: string }) {
  return (
    <section className="neighbour-wagon-requests">
      <SubHeading>Fehlt dir ein Wagen?</SubHeading>
      <p>{p.name} stellt ihn bereit, sobald er frei ist.</p>
      <WaitingRequests {...p} />
      <RequestForm {...p} />
    </section>
  );
}
