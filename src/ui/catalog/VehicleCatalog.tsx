import { catalogSelection } from './selection';
import { WagonGoods } from '../common/WagonGoods';
import type { Railway } from '../../shared/railways';
import { RailwayFilter } from '../common/RailwayFilter';
import { useMemo, useState } from 'react';
import { Dialog } from '../common/Dialog';
import { Tabs } from '../common/Tabs';
import type { CatalogEntry, CatalogGroup } from './catalog-entries';
import { catalogEntries } from './catalog-source';
import { FamilyCatalogDetail } from './FamilyCatalogDetail';
import {
  groupCatalogFamilies,
  catalogMatches,
  exactCatalogMatch,
} from './catalog-families';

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

type ListProps = {
  entries: CatalogEntry[];
  selected?: CatalogEntry;
  query: string;
  choice?: Choice;
  showGroup: boolean;
  onSelect: (id: string) => void;
};
function EntryList(props: ListProps) {
  return (
    <ul className="catalog-list" aria-label="Bauarten">
      {props.entries.map((entry) => (
        <EntryRow key={entry.id} {...props} entry={entry} />
      ))}
    </ul>
  );
}
function EntryRow({
  entry,
  selected,
  choice,
  query,
  onSelect,
  showGroup,
}: ListProps & { entry: CatalogEntry }) {
  const picked = entry === selected ? choice : undefined;
  const view = catalogSelection(entry, query, picked?.member, picked?.variant);
  return (
    <li>
      <button
        aria-pressed={entry === selected}
        onClick={() => onSelect(entry.id)}
      >
        <b>{view.title}</b> <small>{view.subtitle}</small>
        <WagonGoods models={[view.current.portrait.model]} />
        {showGroup && <small>{groupTitle[entry.group]}</small>}
      </button>
    </li>
  );
}

function filteredEntries(
  catalog: CatalogEntry[],
  query: string,
  group: CatalogGroup,
) {
  const searching = !!query.trim();
  const entries = catalog.filter((e) =>
    searching ? catalogMatches(e, query) : e.group === group,
  );
  if (searching)
    entries.sort(
      (a, b) =>
        Number(exactCatalogMatch(b, query)) -
        Number(exactCatalogMatch(a, query)),
    );
  return entries;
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
  const entries = filteredEntries(catalog, query, group);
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

type Choice = { member: string; variant?: string };
function useChoice() {
  const f = useCatalogFilter();
  const [selectedId, setSelectedId] = useState('');
  const selected = f.entries.find((e) => e.id === selectedId) ?? f.entries[0];
  const [picked, setPicked] = useState<{ key: string; choice: Choice }>();
  const key = JSON.stringify([selected?.id, f.query, f.railway]);
  const choice = picked?.key === key ? picked.choice : undefined;
  const choose = (member: string, variant?: string) =>
    setPicked({ key, choice: { member, variant } });
  return { f, choice, selected, setSelectedId, choose };
}
function CatalogBody() {
  const { f, choice, selected, setSelectedId, choose } = useChoice();
  return (
    <div className="catalog-content">
      <CatalogTools {...f} />
      <div className="catalog-body">
        <EntryList
          entries={f.entries}
          selected={selected}
          query={f.query}
          choice={choice}
          showGroup={f.searching}
          onSelect={setSelectedId}
        />
        <CatalogSelection
          entry={selected}
          choice={choice}
          choose={choose}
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
  choice,
  choose,
  entry,
  query,
}: {
  entry?: CatalogEntry;
  choice?: Choice;
  choose: (member: string, variant?: string) => void;
  railway: Railway | null;
  query: string;
}) {
  return entry ? (
    <FamilyCatalogDetail
      key={entry.id}
      entry={entry}
      selected={catalogSelection(entry, query, choice?.member, choice?.variant)}
      choose={choose}
      administration={railway ?? undefined}
    />
  ) : (
    <p className="subtle">Keine passende Bauart gefunden.</p>
  );
}
