import { Users } from 'lucide-react';
import { levelData } from '../../levels/catalog';
import { isStationKey } from '../../shared/district';
import type {
  LinkedClock,
  LinkedInfo,
  LinkedOffer,
} from '../../shared/linked-protocol';
import type { AppCtx } from '../app/derive';

function partnerName(info: LinkedInfo) {
  const { partner } = info;
  return isStationKey(partner) ? levelData(partner).station.name : partner;
}

function statusText(info: LinkedInfo) {
  const { clock } = info;
  const partner = partnerName(info);
  if (info.message) return info.message;
  if (!clock) return 'Verbindung wird aufgebaut.';
  if (!clock.partnerJoined) return `Wartet auf den Mitspieler in ${partner}.`;
  if (!clock.partnerOnline)
    return `${partner} ist nicht verbunden. Das Spiel wartet.`;
  if (clock.paused) return 'Pause.';
  return `Verbunden mit ${partner}.`;
}

function ClockWishes({ ctx, clock }: { ctx: AppCtx; clock: LinkedClock }) {
  const { own, partner } = clock;
  const { command } = ctx;
  return (
    <>
      {clock.paused && own.resume && !partner.resume && (
        <p>Fortsetzen vorgeschlagen. Der Mitspieler muss zustimmen.</p>
      )}
      {clock.paused && !own.resume && (
        <button
          type="button"
          className="secondary"
          onClick={() => command({ type: 'pause' })}
        >
          {partner.resume ? 'Fortsetzen zustimmen' : 'Fortsetzen vorschlagen'}
        </button>
      )}
      {own.speed && <p>Tempo {own.speed}× vorgeschlagen.</p>}
      {partner.speed && (
        <button
          type="button"
          className="secondary"
          onClick={() => command({ type: 'speed', speed: partner.speed! })}
        >
          Tempo {partner.speed}× zustimmen
        </button>
      )}
    </>
  );
}

type Answer = (kind: 'accept' | 'refuse') => void;
function OfferButtons({ answer }: { answer: Answer }) {
  return (
    <div className="button-row">
      <button
        type="button"
        className="primary"
        onClick={() => answer('accept')}
      >
        Annehmen
      </button>
      <button
        type="button"
        className="secondary"
        onClick={() => answer('refuse')}
      >
        Ablehnen
      </button>
    </div>
  );
}

function Offer({ ctx, offer }: { ctx: AppCtx; offer: LinkedOffer }) {
  const answer: Answer = (kind) =>
    ctx.answerLinked?.({ id: offer.id, answer: kind });
  return (
    <section className="linked-offer" aria-label={`Angebot ${offer.label}`}>
      <b>{offer.label} wird angeboten</b>
      <ul>
        {offer.wagons.map((wagon) => (
          <li key={wagon}>{wagon}</li>
        ))}
      </ul>
      {offer.answered ? (
        <p>Zusage wartet auf die freie Strecke.</p>
      ) : (
        <OfferButtons answer={answer} />
      )}
    </section>
  );
}

function Underway({ info }: { info: LinkedInfo }) {
  return info.underway.map((train) => (
    <p key={train.id}>
      {train.label} auf der Strecke ·{' '}
      {train.minutes ? `noch ${train.minutes} min` : 'wartet vor der Einfahrt'}
    </p>
  ));
}

export function LinkedPanel({ ctx }: { ctx: AppCtx }) {
  const info = ctx.linked;
  if (!info) return null;
  return (
    <aside className="linked-panel" aria-label="Gemeinsame Partie">
      <header>
        <Users size={16} aria-hidden="true" />
        <b>Partie {info.code}</b>
      </header>
      <p role="status">{statusText(info)}</p>
      {info.clock && <ClockWishes ctx={ctx} clock={info.clock} />}
      <Underway info={info} />
      {info.offers.map((offer) => (
        <Offer key={offer.id} ctx={ctx} offer={offer} />
      ))}
    </aside>
  );
}
