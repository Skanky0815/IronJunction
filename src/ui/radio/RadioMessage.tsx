import type { DomainEvent } from '../../shared/types';
import type { AppCtx } from '../app/derive';
import { clock } from '../app/derive';
import { RadioAvatar } from './RadioAvatar';
import { dialectOf } from './voice-option';
import { avatarOf, jumpsFor, senderOf, spokenText } from './radio-view';

export function RadioJumps({
  ctx,
  event,
  onJump,
}: {
  ctx: AppCtx;
  event: DomainEvent;
  onJump?: () => void;
}) {
  const jumps = jumpsFor(ctx, event);
  if (!jumps.length) return null;
  return (
    <div className="radio-jumps">
      {jumps.map((j) => (
        <button
          key={j.label}
          type="button"
          className="secondary compact"
          onClick={() => (j.run(), onJump?.())}
        >
          {j.label}
        </button>
      ))}
    </div>
  );
}

export function RadioMessage({
  ctx,
  event,
  count = 1,
  onJump,
}: {
  ctx: AppCtx;
  event: DomainEvent;
  count?: number;
  onJump?: () => void;
}) {
  return (
    <>
      <RadioAvatar kind={avatarOf(event)} speaker={event.radio?.speaker} />
      <div className="radio-body">
        <div className="radio-head">
          <b>{senderOf(event)}</b>
          {count > 1 && <span className="radio-count">{count} Meldungen</span>}
          <time>{clock(event.time)}</time>
        </div>
        <p>
          {spokenText(event, dialectOf(ctx.state, ctx.ui.view.regionalVoice))}
        </p>
        <RadioJumps ctx={ctx} event={event} onJump={onJump} />
      </div>
    </>
  );
}
