import { catalogSelection } from './selection';
import { WagonGoods } from '../common/WagonGoods';
import type { Railway } from '../../shared/railways';
import { RailwayFilter } from '../common/RailwayFilter';
import { useMemo, useState } from 'react';
import { Dialog } from '../common/Dialog';
import { Tabs } from '../common/Tabs';
import type { CatalogEntry } from './catalog-entries';
import {
  cardsBySection,
  catalogCards,
  type CatalogCard,
} from './catalog-groups';
import {
  CATALOG_DIVISIONS,
  CATALOG_SECTIONS,
  type CatalogDivisionId,
  type CatalogSectionId,
} from './catalog-taxonomy';
import { catalogEntries } from './catalog-source';
import { FamilyCatalogDetail } from './FamilyCatalogDetail';
import { catalogMatches, exactCatalogMatch } from './catalog-families';

type CatalogTab = 'S' | 'P' | 'G' | 'T' | CatalogDivisionId;

type TabSpec = {
  id: CatalogTab;
  title: string;
  sections: readonly CatalogSectionId[];
};
const tabs = CATALOG_DIVISIONS.flatMap(({ id, title, sections }): TabSpec[] =>
  id === 'locomotives'
    ? sections.map((s) => ({
        id: s.id,
        title: 'Loks · ' + s.id,
        sections: [s.id],
      }))
    : [{ id, title, sections: sections.map((s) => s.id) }],
);
const usedTabs = (catalog: CatalogCard[]) =>
  tabs.filter((t) => catalog.some((c) => t.sections.includes(c.section)));

function GroupTabs({
  available,
  value,
  active,
  onChange,
}: {
  available: TabSpec[];
  value: CatalogTab;
  active: boolean;
  onChange: (g: CatalogTab) => void;
}) {
  return (
    <Tabs
      label="Fahrzeuggruppe"
      items={available.map(({ id, title }) => [id, title] as const)}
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

const sectionTitle = Object.fromEntries(
  CATALOG_SECTIONS.map(({ id, title }) => [id, title]),
);

type ListProps = {
  entries: CatalogCard[];
  selected?: CatalogCard;
  query: string;
  choice?: Choice;
  showGroup: boolean;
  onSelect: (id: string) => void;
};
function EntryList(props: ListProps) {
  const sections = props.showGroup ? [] : cardsBySection(props.entries);
  return (
    <ul className="catalog-list" aria-label="Bauarten">
      {sections.length > 1 ? (
        sections.map((section) => (
          <li key={section.id} className="catalog-section">
            <h4>{section.title}</h4>
            <ul aria-label={section.title}>
              <EntryRows {...props} entries={section.cards} />
            </ul>
          </li>
        ))
      ) : (
        <EntryRows {...props} />
      )}
    </ul>
  );
}
function EntryRows(props: ListProps) {
  return props.entries.map((entry) => (
    <EntryRow key={entry.id} {...props} entry={entry} />
  ));
}
function EntryRow({
  entry,
  selected,
  choice,
  query,
  onSelect,
  showGroup,
}: ListProps & { entry: CatalogCard }) {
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
        {showGroup && <small>{sectionTitle[entry.section]}</small>}
      </button>
    </li>
  );
}

function filteredEntries(
  catalog: CatalogCard[],
  query: string,
  group: CatalogTab,
) {
  const searching = !!query.trim();
  const { sections } = tabs.find((t) => t.id === group)!;
  const entries = catalog.filter((e) =>
    searching ? catalogMatches(e, query) : sections.includes(e.section),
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
  const [chosen, setGroup] = useState<CatalogTab>('T');
  const [query, setQuery] = useState('');
  const searching = query.trim().length > 0;
  const [railway, setRailway] = useState<Railway | null>(null);
  const catalog = useMemo(
    () => catalogCards(catalogEntries(), railway),
    [railway],
  );
  const available = usedTabs(catalog);
  const { id: group } = available.find((t) => t.id === chosen) ?? available[0];
  const entries = filteredEntries(catalog, query, group);
  const chooseGroup = (g: CatalogTab) => {
    setGroup(g);
    setQuery('');
  };
  return {
    available,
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
          available={f.available}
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
