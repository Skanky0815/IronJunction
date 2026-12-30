import { X } from 'lucide-react';
import type { AppCtx } from '../app/derive';
import { RadioMessage } from './RadioMessage';
import type { RadioToast } from './radio-feed';
import {
  cabCall,
  crewWarning,
  TOAST_LIMIT,
  TOAST_MS,
  useRadioFeed,
} from './radio-feed';

function CloseButton({ onClose }: { onClose: () => void }) {
  return (
    <button
      type="button"
      className="radio-close icon-button compact"
      aria-label="Meldung schließen"
      onClick={onClose}
    >
      <X size={16} />
    </button>
  );
}

function ToastCard({
  ctx,
  toast,
  onClose,
}: {
  ctx: AppCtx;
  toast: RadioToast;
  onClose: () => void;
}) {
  return (
    <article className="radio-toast">
      <RadioMessage
        ctx={ctx}
        event={toast.event}
        count={toast.count}
        onJump={() => ctx.ui.panels.markRadioSeen(toast.ids)}
      />
      <CloseButton onClose={onClose} />
      <span
        className="radio-timer"
        style={{ animationDuration: `${TOAST_MS}ms` }}
      />
    </article>
  );
}

function MoreButton({ more, onOpen }: { more: number; onOpen: () => void }) {
  if (more <= 0) return null;
  return (
    <button
      type="button"
      className="radio-more primary compact"
      onClick={onOpen}
    >
      +{more} weitere {more === 1 ? 'Meldung' : 'Meldungen'} · Protokoll öffnen
    </button>
  );
}

function visibleCalls(ctx: AppCtx, toasts: RadioToast[]) {
  const cab = ctx.state.consists.find((c) => c.cab);
  if (!cab) return toasts;
  return toasts.filter(
    ({ event }) =>
      cabCall(cab, event) ||
      crewWarning(cab, event) ||
      event.radio?.role === 'inspector',
  );
}

export function RadioToasts({ ctx }: { ctx: AppCtx }) {
  const { panels } = ctx.ui;
  const feed = useRadioFeed(ctx.state, panels.setRadioRead);
  const calls = visibleCalls(ctx, feed.toasts);
  const visible = panels.logOpen ? [] : calls.slice(0, TOAST_LIMIT);
  const more = calls.length - visible.length;
  if (!visible.length) return null;
  return (
    <section
      className="radio-toasts"
      aria-label="Betriebsmeldungen"
      aria-live="polite"
      ref={feed.region}
      onMouseLeave={feed.resume}
    >
      {visible.map((t) => (
        <ToastCard
          key={`${t.event.id}-${t.count}`}
          ctx={ctx}
          toast={t}
          onClose={() => (panels.markRadioSeen(t.ids), feed.dismiss(t))}
        />
      ))}
      <MoreButton
        more={more}
        onOpen={() => (feed.clear(), panels.setLogOpen(true))}
      />
    </section>
  );
}
