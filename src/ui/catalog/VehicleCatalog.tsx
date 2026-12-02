import { useState } from 'react';
import { X } from 'lucide-react';
import type { CatalogEntry, CatalogGroup } from './catalog-entries';
import { catalogEntries } from './catalog-source';
import { CatalogDetail } from './CatalogDetail';

const groups: [CatalogGroup, string][] = [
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
    <div className="catalog-tabs" role="tablist" aria-label="Fahrzeuggruppe">
      {groups.map(([id, title]) => (
        <button
          key={id}
          role="tab"
          aria-selected={active && value === id}
          onClick={() => onChange(id)}
        >
          {title}
        </button>
      ))}
    </div>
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

function CloseButton({ onClose }: { onClose: () => void }) {
  return (
    <button
      className="modal-close icon-button"
      data-shortcut="close"
      aria-keyshortcuts="Escape"
      aria-label="Fahrzeugkatalog schließen"
      onClick={onClose}
    >
      <X size={20} />
    </button>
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
    <>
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
    </>
  );
}

export function VehicleCatalog({ onClose }: { onClose: () => void }) {
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <section
        className="catalog-dialog"
        role="dialog"
        aria-modal="true"
        aria-label="Fahrzeugkatalog"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={(e) => {
          if (e.key === 'Escape') onClose();
        }}
      >
        <CloseButton onClose={onClose} />
        <h2>Fahrzeugkatalog</h2>
        <CatalogBody />
      </section>
    </div>
  );
}
