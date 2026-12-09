import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import type { DomainEvent } from '../../shared/types';
import type { AppCtx } from '../app/derive';
import { RadioMessage } from './RadioMessage';
import type { RadioCategory } from './radio-view';
import { categoryOf, RADIO_CATEGORIES } from './radio-view';
import {
  storedRadioCategories,
  storeRadioCategories,
} from './radio-filter-store';

function CategoryToggles({
  shown,
  onChange,
}: {
  shown: RadioCategory[];
  onChange: (categories: RadioCategory[]) => void;
}) {
  const toggle = (id: RadioCategory) =>
    onChange(
      shown.includes(id) ? shown.filter((c) => c !== id) : [...shown, id],
    );
  return (
    <div className="radio-filters" role="group" aria-label="Kategorien">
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

function LogHead({ onClose }: { onClose: () => void }) {
  return (
    <div className="radio-log-head">
      <h2>FUNKPROTOKOLL</h2>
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

function LogList({
  ctx,
  shown,
  readAt,
}: {
  ctx: AppCtx;
  shown: DomainEvent[];
  readAt: number;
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
      {!shown.length && (
        <p className="radio-empty">Keine Meldungen in diesen Kategorien.</p>
      )}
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
  const shown = ctx.state.events
    .filter((e) => categories.includes(categoryOf(e)))
    .toReversed();
  return (
    <aside className="radio-log" aria-label="Funkprotokoll">
      <LogHead onClose={() => panels.setLogOpen(false)} />
      <CategoryToggles
        shown={categories}
        onChange={(next) => (setCategories(next), storeRadioCategories(next))}
      />
      <LogList ctx={ctx} shown={shown} readAt={readAt} />
    </aside>
  );
}
