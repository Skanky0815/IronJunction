import { useState } from 'react';
import { X } from 'lucide-react';
import type { CatalogEntry, CatalogGroup } from './catalog-entries';
import { catalogEntries } from './catalog-source';
import { CatalogDetail } from './CatalogDetail';

const groups: [CatalogGroup, string][] = [
  ['G', 'Loks · G'],
  ['P', 'Loks · P'],
  ['T', 'Loks · T'],
  ['Güter', 'Wagen · Güter'],
  ['Person', 'Wagen · Person'],
];

function GroupTabs({
  value,
  onChange,
}: {
  value: CatalogGroup;
  onChange: (g: CatalogGroup) => void;
}) {
  return (
    <div className="traffic-tabs" role="tablist" aria-label="Fahrzeuggruppe">
      {groups.map(([id, title]) => (
        <button
          key={id}
          role="tab"
          aria-selected={value === id}
          onClick={() => onChange(id)}
        >
          {title}
        </button>
      ))}
    </div>
  );
}

function EntryList({
  entries,
  selected,
  onSelect,
}: {
  entries: CatalogEntry[];
  selected?: CatalogEntry;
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

function CatalogBody() {
  const [group, setGroup] = useState<CatalogGroup>('G');
  const [selectedId, setSelectedId] = useState('');
  const entries = catalogEntries().filter((e) => e.group === group);
  const selected = entries.find((e) => e.id === selectedId) ?? entries[0];
  return (
    <>
      <GroupTabs value={group} onChange={setGroup} />
      <div className="catalog-body">
        <EntryList
          entries={entries}
          selected={selected}
          onSelect={setSelectedId}
        />
        {selected ? (
          <CatalogDetail key={selected.id} entry={selected} />
        ) : (
          <p className="subtle">Für diese Gruppe folgen die Bauarten.</p>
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
      >
        <CloseButton onClose={onClose} />
        <h2>Fahrzeugkatalog</h2>
        <CatalogBody />
      </section>
    </div>
  );
}
