import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import type { DomainEvent } from '../../shared/types';
import type { AppCtx } from '../app/derive';
import { RadioMessage } from './RadioMessage';
import type { RadioFilter } from './radio-view';
import { matchesFilter, RADIO_FILTERS } from './radio-view';

function FilterTabs({
  filter,
  onChange,
}: {
  filter: RadioFilter;
  onChange: (f: RadioFilter) => void;
}) {
  return (
    <div
      className="radio-filters"
      role="tablist"
      aria-label="Meldungen filtern"
    >
      {RADIO_FILTERS.map(([id, label]) => (
        <button
          key={id}
          type="button"
          role="tab"
          aria-selected={filter === id}
          onClick={() => onChange(id)}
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
      <button aria-label="Protokoll schließen" onClick={onClose}>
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
  const fresh = shown.filter((e) => e.radio && e.id > readAt);
  return (
    <div className="radio-log-list">
      <Entries ctx={ctx} events={fresh} title={`Neu · ${fresh.length}`} fresh />
      <Entries
        ctx={ctx}
        events={shown.filter((e) => !fresh.includes(e))}
        title="Früher"
      />
      {!shown.length && <p className="radio-empty">Keine Meldungen.</p>}
    </div>
  );
}

export function RadioLog({ ctx }: { ctx: AppCtx }) {
  const { panels } = ctx.ui;
  const [filter, setFilter] = useState<RadioFilter>('all');
  const [readAt] = useState(panels.radioRead ?? -1);
  const lastId = ctx.state.events.at(-1)?.id ?? -1;
  const { setRadioRead } = panels;
  useEffect(() => setRadioRead(lastId), [lastId, setRadioRead]);
  const shown = ctx.state.events
    .filter((e) => matchesFilter(e, filter))
    .toReversed();
  return (
    <aside className="radio-log" aria-label="Funkprotokoll">
      <LogHead onClose={() => panels.setLogOpen(false)} />
      <FilterTabs filter={filter} onChange={setFilter} />
      <LogList ctx={ctx} shown={shown} readAt={readAt} />
    </aside>
  );
}
