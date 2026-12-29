import { UiGuide } from '../tutorial/UiGuide';
import { radioGuide } from '../tutorial/interface-guides';
import { tutorialActive } from '../../test-levels/requested';
import { useEffect, useState } from 'react';
import { Eraser, X } from 'lucide-react';
import type { DomainEvent } from '../../shared/types';
import type { AppCtx } from '../app/derive';
import { RadioMessage } from './RadioMessage';
import type { RadioCategory } from './radio-view';
import { loggedEvents, RADIO_CATEGORIES } from './radio-view';
import {
  storedRadioCategories,
  visibleRadioEvents,
  storeRadioCategories,
} from './radio-filter-store';

type CategoryTogglesProps = {
  shown: RadioCategory[];
  onChange: (categories: RadioCategory[]) => void;
};

function CategoryToggles({ shown, onChange }: CategoryTogglesProps) {
  const toggle = (id: RadioCategory) =>
    onChange(
      shown.includes(id) ? shown.filter((c) => c !== id) : [...shown, id],
    );
  return (
    <div
      className="radio-filters"
      data-guide-area="radio-messages"
      role="group"
      aria-label="Kategorien"
    >
      {RADIO_CATEGORIES.map(([id, label]) => (
        <button
          key={id}
          type="button"
          className="secondary compact"
          aria-pressed={shown.includes(id)}
          onClick={() => toggle(id)}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

function Entries({
  ctx,
  events,
  title,
  fresh = false,
}: {
  ctx: AppCtx;
  events: DomainEvent[];
  title: string;
  fresh?: boolean;
}) {
  if (!events.length) return null;
  return (
    <section
      className={`radio-group ${fresh ? 'fresh' : ''}`}
      aria-label={title}
    >
      <h3>{title}</h3>
      {events.map((e) => (
        <article key={e.id} className={`radio-entry ${e.kind}`}>
          <RadioMessage ctx={ctx} event={e} />
        </article>
      ))}
    </section>
  );
}

function LogHead({
  onClose,
  onClear,
}: {
  onClose: () => void;
  onClear?: () => void;
}) {
  return (
    <div className="radio-log-head">
      <h2>BETRIEBSMELDUNGEN</h2>
      <button
        type="button"
        className="secondary compact"
        disabled={!onClear}
        onClick={onClear}
      >
        <Eraser size={14} />
        Protokoll leeren
      </button>
      <button
        className="icon-button"
        aria-label="Protokoll schließen"
        onClick={onClose}
      >
        <X size={16} />
      </button>
    </div>
  );
}

function EmptyLog({ empty }: { empty: boolean }) {
  return (
    <p className="radio-empty">
      {empty ? 'Keine Meldungen.' : 'Keine Meldungen in diesen Kategorien.'}
    </p>
  );
}

function LogList({
  ctx,
  shown,
  readAt,
  empty,
}: {
  ctx: AppCtx;
  shown: DomainEvent[];
  readAt: number;
  empty: boolean;
}) {
  const seen = ctx.ui.panels.radioSeen;
  const fresh = shown.filter(
    (e) => e.radio && e.id > readAt && !seen.includes(e.id),
  );
  return (
    <div className="radio-log-list">
      <Entries ctx={ctx} events={fresh} title={`Neu · ${fresh.length}`} fresh />
      <Entries
        ctx={ctx}
        events={shown.filter((e) => !fresh.includes(e))}
        title="Früher"
      />
      {!shown.length && <EmptyLog empty={empty} />}
    </div>
  );
}

export function RadioLog({ ctx }: { ctx: AppCtx }) {
  const { panels } = ctx.ui;
  const [categories, setCategories] = useState(storedRadioCategories);
  const [readAt] = useState(panels.radioRead ?? -1);
  const lastId = ctx.state.events.at(-1)?.id ?? -1;
  const { setRadioRead } = panels;
  useEffect(() => setRadioRead(lastId), [lastId, setRadioRead]);
  const kept = loggedEvents(ctx.state);
  const shown = visibleRadioEvents(ctx.state, categories).toReversed();
  return (
    <aside className="radio-log" aria-label="Betriebsmeldungen">
      <LogHead
        onClose={() => panels.setLogOpen(false)}
        onClear={
          kept.length ? () => ctx.command({ type: 'clearRadioLog' }) : undefined
        }
      />
      <CategoryToggles
        shown={categories}
        onChange={(next) => (setCategories(next), storeRadioCategories(next))}
      />
      <LogList ctx={ctx} shown={shown} readAt={readAt} empty={!kept.length} />
      {shown.length > 0 && tutorialActive() && <UiGuide pages={radioGuide} />}
    </aside>
  );
}
