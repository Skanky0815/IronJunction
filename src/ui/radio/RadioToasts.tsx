import { X } from 'lucide-react';
import type { AppCtx } from '../app/derive';
import { RadioMessage } from './RadioMessage';
import type { RadioToast } from './radio-feed';
import { TOAST_LIMIT, TOAST_MS, useRadioFeed } from './radio-feed';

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

function CabCall({ toasts }: { toasts: RadioToast[] }) {
  const call = toasts.find((t) => t.event.radio?.line?.id === 'shunt-distance');
  if (!call) return null;
  return (
    <div className="cab-distance" role="status">
      <span>{call.event.radio?.from}</span>
      <strong>{call.event.message}</strong>
    </div>
  );
}

export function RadioToasts({ ctx, inCab }: { ctx: AppCtx; inCab?: boolean }) {
  const { panels } = ctx.ui;
  const feed = useRadioFeed(ctx.state, panels.setRadioRead);
  if (inCab) return <CabCall toasts={feed.toasts} />;
  const visible = panels.logOpen ? [] : feed.toasts.slice(0, TOAST_LIMIT);
  const more = feed.toasts.length - visible.length;
  if (!visible.length) return null;
  return (
    <section
      className="radio-toasts"
      aria-label="Funkmeldungen"
      aria-live="polite"
      onMouseEnter={() => feed.hold(true)}
      onMouseLeave={() => feed.hold(false)}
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
