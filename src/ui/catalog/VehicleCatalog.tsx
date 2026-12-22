import { WagonGoods } from '../common/WagonGoods';
import type { Railway } from '../../shared/railways';
import { RailwayFilter } from '../common/RailwayFilter';
import { useMemo, useState } from 'react';
import { Dialog } from '../common/Dialog';
import { Tabs } from '../common/Tabs';
import type { CatalogEntry, CatalogGroup } from './catalog-entries';
import { catalogEntries } from './catalog-source';
import { FamilyCatalogDetail } from './FamilyCatalogDetail';
import { groupCatalogFamilies, catalogMatches } from './catalog-families';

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
      items={groups.filter(([group]) =>
        catalogEntries().some((e) => e.group === group),
      )}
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

function EntryGoods({ entry }: { entry: CatalogEntry }) {
  const models = (entry.members ?? [entry]).map((e) => e.portrait.model);
  return <WagonGoods models={models} />;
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
            <EntryGoods entry={entry} />
            {showGroup && <small>{groupTitle[entry.group]}</small>}
          </button>
        </li>
      ))}
    </ul>
  );
}

function useCatalogFilter() {
  const [group, setGroup] = useState<CatalogGroup>('T');
  const [query, setQuery] = useState('');
  const searching = query.trim().length > 0;
  const [railway, setRailway] = useState<Railway | null>(null);
  const catalog = useMemo(() => {
    const entries = catalogEntries();
    return groupCatalogFamilies(
      railway ? entries.filter((e) => e.suppliers.includes(railway)) : entries,
    );
  }, [railway]);
  const entries = catalog.filter((e) =>
    searching ? catalogMatches(e, query) : e.group === group,
  );
  const chooseGroup = (g: CatalogGroup) => {
    setGroup(g);
    setQuery('');
  };
  return {
    group,
    chooseGroup,
    query,
    setQuery,
    searching,
    entries,
    railway,
    setRailway,
  };
}

function CatalogTools(f: ReturnType<typeof useCatalogFilter>) {
  return (
    <>
      <div className="catalog-toolbar">
        <GroupTabs
          value={f.group}
          active={!f.searching}
          onChange={f.chooseGroup}
        />
      </div>
      <div className="catalog-tools">
        <RailwayFilter railway={f.railway} onRailway={f.setRailway} />
        <SearchField query={f.query} onChange={f.setQuery} />
      </div>
    </>
  );
}

function CatalogBody() {
  const f = useCatalogFilter();
  const [selectedId, setSelectedId] = useState('');
  const selected = f.entries.find((e) => e.id === selectedId) ?? f.entries[0];
  return (
    <div className="catalog-content">
      <CatalogTools {...f} />
      <div className="catalog-body">
        <EntryList
          entries={f.entries}
          selected={selected}
          showGroup={f.searching}
          onSelect={setSelectedId}
        />
        <CatalogSelection
          entry={selected}
          query={f.query}
          railway={f.railway}
        />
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
      className="vehicle-catalog-dialog"
      onClose={onClose}
    >
      <CatalogBody />
    </Dialog>
  );
}

function CatalogSelection({
  railway,
  entry,
  query,
}: {
  entry?: CatalogEntry;
  railway: Railway | null;
  query: string;
}) {
  return entry ? (
    <FamilyCatalogDetail
      key={entry.id}
      entry={entry}
      query={query}
      administration={railway ?? undefined}
    />
  ) : (
    <p className="subtle">Keine passende Bauart gefunden.</p>
  );
}
