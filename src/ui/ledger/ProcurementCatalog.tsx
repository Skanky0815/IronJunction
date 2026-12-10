import { useState } from 'react';
import { ChevronDown, ChevronRight, Info, Search } from 'lucide-react';
import type { Command, GameState } from '../../shared/types';
import {
  offers,
  purchaseReason,
  type Offer,
} from '../../simulation/procurement';
import { Tabs } from '../common/Tabs';
import { mark } from './format';
import { OfferDetailDialog } from './OfferDetailDialog';
import type { OfferFamily } from './offer-families';
import { catalogFamilies, OFFER_KINDS, type OfferKind } from './catalog-search';

type Props = { state: GameState; command: (c: Command) => void };
type ItemProps = Props & { onDetail: (model: string) => void };

function DetailButton({
  offer,
  onDetail,
}: Pick<ItemProps, 'onDetail'> & { offer: Offer }) {
  return (
    <button
      type="button"
      className="catalog-variant-name"
      aria-label={`Details zu ${offer.label}`}
      onClick={() => onDetail(offer.model)}
    >
      <Info size={13} aria-hidden="true" />
      {offer.label}
    </button>
  );
}

function VariantRow({
  state,
  command,
  offer,
  onDetail,
}: ItemProps & { offer: Offer }) {
  const reason = purchaseReason(state, offer.model);
  return (
    <li className="catalog-variant">
      <DetailButton offer={offer} onDetail={onDetail} />
      <span>{mark(offer.price, 0)}</span>
      <span>{mark(offer.upkeep)} / Tag</span>
      <button
        type="button"
        className="secondary compact"
        disabled={!!reason}
        aria-label={`${offer.label} kaufen`}
        onClick={() => command({ type: 'buyVehicle', model: offer.model })}
      >
        Kaufen
      </button>
      {reason && <small className="catalog-reason">{reason}</small>}
    </li>
  );
}

function familyPrice(family: OfferFamily) {
  const from = mark(Math.min(...family.offers.map((o) => o.price)), 0);
  const n = family.offers.length;
  return n > 1 ? `${n} Varianten · ab ${from}` : from;
}

function FamilyItem(
  props: ItemProps & {
    family: OfferFamily;
    open: boolean;
    onToggle: () => void;
  },
) {
  const { family, open, onToggle } = props;
  const Chevron = open ? ChevronDown : ChevronRight;
  return (
    <li className="catalog-family">
      <button type="button" aria-expanded={open} onClick={onToggle}>
        <Chevron size={14} aria-hidden="true" />
        <b>{family.title}</b>
        <small>{familyPrice(family)}</small>
      </button>
      {open && (
        <ul aria-label={`Varianten ${family.title}`}>
          {family.offers.map((o) => (
            <VariantRow key={o.model} offer={o} {...props} />
          ))}
        </ul>
      )}
    </li>
  );
}

function SearchField(props: { search: string; onSearch: (s: string) => void }) {
  return (
    <label className="catalog-search">
      <Search size={14} aria-hidden="true" />
      <input
        type="search"
        aria-label="Fahrzeuge suchen"
        placeholder="Bauart, Kürzel oder Variante"
        value={props.search}
        onChange={(e) => props.onSearch(e.target.value)}
      />
    </label>
  );
}

function FamilyList(
  props: ItemProps & {
    families: OfferFamily[];
    expanded: (id: string) => boolean;
    onToggle: (id: string) => void;
  },
) {
  const { families, expanded, onToggle, ...rest } = props;
  if (!families.length)
    return <p className="subtle">Keine passenden Fahrzeuge gefunden.</p>;
  return (
    <ul className="catalog-families">
      {families.map((f) => (
        <FamilyItem
          key={f.id}
          family={f}
          open={expanded(f.id)}
          onToggle={() => onToggle(f.id)}
          {...rest}
        />
      ))}
    </ul>
  );
}

function CatalogFilter(props: {
  kind: OfferKind | null;
  search: string;
  onKind: (k: OfferKind) => void;
  onSearch: (s: string) => void;
}) {
  return (
    <div className="catalog-filter">
      <Tabs
        label="Fahrzeugart"
        items={OFFER_KINDS}
        value={props.kind}
        onChange={props.onKind}
      />
      <SearchField search={props.search} onSearch={props.onSearch} />
    </div>
  );
}

function useCatalogState() {
  const [kind, setKind] = useState<OfferKind>('locomotive'),
    [search, setSearch] = useState(''),
    [open, setOpen] = useState<string | null>(null),
    [detail, setDetail] = useState<string | null>(null);
  const families = catalogFamilies(offers(), kind, search);
  const expanded = (id: string) =>
    open === id || (!!search && families.length === 1);
  return {
    kind,
    setKind,
    search,
    setSearch,
    open,
    setOpen,
    detail,
    setDetail,
    families,
    expanded,
  };
}

export function ProcurementCatalog(props: Props) {
  const c = useCatalogState();
  return (
    <section
      className="procurement-catalog"
      aria-label="Fahrzeugkatalog Beschaffung"
    >
      <CatalogFilter
        kind={c.search ? null : c.kind}
        search={c.search}
        onKind={(k) => (c.setKind(k), c.setSearch(''), c.setOpen(null))}
        onSearch={c.setSearch}
      />
      <FamilyList
        {...props}
        families={c.families}
        expanded={c.expanded}
        onToggle={(id) => c.setOpen(c.open === id ? null : id)}
        onDetail={c.setDetail}
      />
      {c.detail && (
        <OfferDetailDialog model={c.detail} onClose={() => c.setDetail(null)} />
      )}
    </section>
  );
}
