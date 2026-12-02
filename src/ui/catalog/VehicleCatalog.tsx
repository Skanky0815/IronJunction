import { useState } from 'react';
import { Dialog } from '../common/Dialog';
import { Tabs } from '../common/Tabs';
import type { CatalogEntry, CatalogGroup } from './catalog-entries';
import { catalogEntries } from './catalog-source';
import { CatalogDetail } from './CatalogDetail';

const groups: (readonly [CatalogGroup, string])[] = [
  ['S', 'Loks · S'],
  ['P', 'Loks · P'],
  ['G', 'Loks · G'],
  ['T', 'Loks · T'],
  ['Güter', 'Wagen · Güter'],
  ['Person', 'Wagen · Person'],
];

function GroupTabs({
  value,
  active,
  onChange,
}: {
  value: CatalogGroup;
  active: boolean;
  onChange: (g: CatalogGroup) => void;
}) {
  return (
    <Tabs
      label="Fahrzeuggruppe"
      items={groups}
      value={active ? value : null}
      onChange={onChange}
    />
  );
}

function SearchField({
  query,
  onChange,
}: {
  query: string;
  onChange: (q: string) => void;
}) {
  return (
    <input
      className="catalog-search"
      type="search"
      placeholder="Bauart suchen"
      aria-label="Bauart suchen"
      value={query}
      onChange={(e) => onChange(e.target.value)}
    />
  );
}

const groupTitle = Object.fromEntries(groups);

function matches(entry: CatalogEntry, query: string) {
  const q = query.trim().toLowerCase();
  return `${entry.title} ${entry.subtitle}`.toLowerCase().includes(q);
}

function EntryList({
  entries,
  selected,
  showGroup,
  onSelect,
}: {
  entries: CatalogEntry[];
  selected?: CatalogEntry;
  showGroup: boolean;
  onSelect: (id: string) => void;
}) {
  return (
    <ul className="catalog-list" aria-label="Bauarten">
      {entries.map((entry) => (
        <li key={entry.id}>
          <button
            aria-pressed={entry === selected}
            onClick={() => onSelect(entry.id)}
          >
            <b>{entry.title}</b>
            <small>{entry.subtitle}</small>
            {showGroup && <small>{groupTitle[entry.group]}</small>}
          </button>
        </li>
      ))}
    </ul>
  );
}

function useCatalogFilter() {
  const [group, setGroup] = useState<CatalogGroup>('S');
  const [query, setQuery] = useState('');
  const searching = query.trim().length > 0;
  const entries = catalogEntries().filter((e) =>
    searching ? matches(e, query) : e.group === group,
  );
  const chooseGroup = (g: CatalogGroup) => {
    setGroup(g);
    setQuery('');
  };
  return { group, chooseGroup, query, setQuery, searching, entries };
}

function CatalogBody() {
  const f = useCatalogFilter();
  const [selectedId, setSelectedId] = useState('');
  const selected = f.entries.find((e) => e.id === selectedId) ?? f.entries[0];
  return (
    <div className="catalog-content">
      <div className="catalog-toolbar">
        <GroupTabs
          value={f.group}
          active={!f.searching}
          onChange={f.chooseGroup}
        />
        <SearchField query={f.query} onChange={f.setQuery} />
      </div>
      <div className="catalog-body">
        <EntryList
          entries={f.entries}
          selected={selected}
          showGroup={f.searching}
          onSelect={setSelectedId}
        />
        {selected ? (
          <CatalogDetail key={selected.id} entry={selected} />
        ) : (
          <p className="subtle">Keine passende Bauart gefunden.</p>
        )}
      </div>
    </div>
  );
}

export function VehicleCatalog({ onClose }: { onClose: () => void }) {
  return (
    <Dialog
      label="Fahrzeugkatalog"
      title="Fahrzeugkatalog"
      size="large"
      onClose={onClose}
    >
      <CatalogBody />
    </Dialog>
  );
}
