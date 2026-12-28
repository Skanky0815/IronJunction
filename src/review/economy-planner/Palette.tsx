import { useState } from 'react';
import type { Commodity } from '../../shared/types';
import { CommodityIcon } from '../../ui/common/CommodityIcon';
import { BASE_STATIONS } from './base-network';
import { BASE_SITES } from './base-sites';
import { addStation, nextId } from './draft';
import { CATEGORY_NAMES, TEMPLATES, type Category } from './templates';
import type { DragItem, StartDrag } from './use-drag';
import type { Planner } from './use-planner';

type Props = {
  planner: Planner;
  start: StartDrag;
  place: (item: DragItem, station: string) => void;
};

function Item(props: Props & { item: DragItem; icon: Commodity }) {
  const { planner, start, place, item, icon } = props;
  const { selection } = planner;
  return (
    <button
      className="palette-item"
      onPointerDown={start(item)}
      onKeyDown={(e) => {
        if (e.key !== 'Enter' || selection?.kind !== 'station') return;
        e.preventDefault();
        place(item, selection.id);
      }}
    >
      <CommodityIcon id={icon} size={20} preview />
      {item.name}
    </button>
  );
}

function Group(props: Props & { category: Category }) {
  const { category } = props;
  return (
    <section aria-label={CATEGORY_NAMES[category]}>
      <h2>{CATEGORY_NAMES[category]}</h2>
      {TEMPLATES.filter((t) => t.category === category).map((t) => (
        <Item
          key={t.id}
          {...props}
          icon={t.icon}
          item={{ kind: 'template', id: t.id, name: t.name }}
        />
      ))}
    </section>
  );
}

function stationName(id: string) {
  return BASE_STATIONS.find((s) => s.id === id)?.name ?? id;
}

function Removed(props: Props) {
  const { sites, standalone } = props.planner.draft;
  const missing = BASE_SITES.filter((b) => !sites.some((s) => s.id === b.id));
  if (standalone || !missing.length) return null;
  return (
    <details>
      <summary>Entfernter Bestand ({missing.length})</summary>
      {missing.map((s) => (
        <Item
          key={s.id}
          {...props}
          icon={s.icon}
          item={{
            kind: 'restore',
            id: s.id,
            name: `${s.name} · ${stationName(s.station)}`,
          }}
        />
      ))}
    </details>
  );
}

function StationForm({ planner }: { planner: Planner }) {
  const [name, setName] = useState('');
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (!name.trim()) return;
        const hub = planner.region?.hub ?? null;
        const id = nextId('knoten-', planner.draft.stations);
        planner.update((d) => addStation(d, name.trim(), hub));
        planner.select({ kind: 'station', id });
        setName('');
      }}
    >
      <input
        aria-label="Name der geplanten Station"
        placeholder="Geplante Station"
        value={name}
        maxLength={40}
        onChange={(e) => setName(e.target.value)}
      />
      <button disabled={!name.trim()}>Anlegen</button>
    </form>
  );
}

export function Palette(props: Props) {
  return (
    <aside className="palette" aria-label="Betriebspalette">
      <p>
        Betrieb auf eine Station ziehen. Mit der Tastatur: Station wählen, dann
        Eingabetaste auf dem Betrieb.
      </p>
      <Group {...props} category="producer" />
      <Group {...props} category="processor" />
      <Group {...props} category="consumer" />
      <Group {...props} category="town" />
      <Removed {...props} />
      <section aria-label="Netz erweitern">
        <h2>Netz erweitern</h2>
        <StationForm planner={props.planner} />
        <p>Strecken verbindest du nach einem Klick auf die Station.</p>
      </section>
    </aside>
  );
}
