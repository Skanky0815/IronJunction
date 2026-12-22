import { WagonGoods } from '../common/WagonGoods';
import { RailwayBadge } from '../common/RailwayBadge';
import {
  RailwayFilter,
  type RailwayFilterProps,
} from '../common/RailwayFilter';
import { railways, type Railway } from '../../shared/railways';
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
import { offerName, offerVariant, type OfferFamily } from './offer-families';
import { catalogFamilies, OFFER_KINDS, type OfferKind } from './catalog-search';

type Props = { state: GameState; command: (c: Command) => void };
type Choice = { model: string; administration?: Railway };
type ItemProps = Props & {
  railway: Railway | null;
  onDetail: (choice: Choice) => void;
};

function DetailButton({
  offer,
  onDetail,
  choice,
}: Pick<ItemProps, 'onDetail'> & { offer: Offer; choice: Choice }) {
  return (
    <button
      type="button"
      className="catalog-variant-name"
      aria-label={`Details zu ${offerName(offer)}`}
      onClick={() =>
        onDetail({
          ...choice,
          administration:
            offer.kind === 'locomotive'
              ? choice.administration
              : (choice.administration ?? offer.suppliers[0]),
        })
      }
    >
      <Info size={13} aria-hidden="true" />
      {offerVariant(offer)}
      <WagonGoods models={[offer.model]} />
    </button>
  );
}

function Supplier({
  offer,
  value,
  change,
}: {
  offer: Offer;
  value: Railway;
  change: (id: Railway) => void;
}) {
  const { suppliers } = offer;
  if (suppliers.length === 1)
    return <small>Nur bei {railways[suppliers[0]]}</small>;
  return (
    <label>
      Verwaltung{' '}
      <select
        aria-label={'Verwaltung für ' + offerName(offer)}
        value={value}
        onChange={(event) => change(event.target.value as Railway)}
      >
        {suppliers.map((id) => (
          <option key={id} value={id}>
            {railways[id]}
          </option>
        ))}
      </select>
    </label>
  );
}

function choiceFor(offer: Offer, id: Railway): Choice {
  if (id === offer.suppliers[0]) return { model: offer.model };
  return { model: offer.model, administration: id };
}

function VariantRow(props: ItemProps & { offer: Offer }) {
  const { state, command, offer, onDetail, railway } = props;
  const [value, change] = useState<Railway>(offer.suppliers[0]);
  const purchase = choiceFor(offer, railway ?? value);
  const reason = purchaseReason(state, offer.model, purchase.administration);
  return (
    <li className="catalog-variant">
      <div className="catalog-order">
        <DetailButton choice={purchase} offer={offer} onDetail={onDetail} />
        {!railway && <Supplier offer={offer} value={value} change={change} />}
      </div>
      <span>{mark(offer.price, 0)}</span>
      <span>{mark(offer.upkeep)} / Tag</span>
      <button
        type="button"
        className="secondary compact"
        disabled={!!reason}
        aria-label={`${offerName(offer)} kaufen`}
        onClick={() => command({ type: 'buyVehicle', ...purchase })}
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

function FamilyTitle({ family }: { family: OfferFamily }) {
  const [offer] = family.offers;
  return (
    <>
      {offer.kind === 'locomotive' && (
        <span
          className="loco-origin"
          data-railway={offer.suppliers[0]}
          aria-hidden="true"
        >
          <RailwayBadge railway={offer.suppliers[0]} />
        </span>
      )}
      <b>
        {family.title} <WagonGoods models={family.offers.map((o) => o.model)} />
      </b>
    </>
  );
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
        <FamilyTitle family={family} />
        {family.offers.length === 1 &&
          family.offers[0].kind !== 'locomotive' && (
            <span>{offerVariant(family.offers[0])}</span>
          )}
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
    empty: string;
    families: OfferFamily[];
    expanded: (id: string) => boolean;
    onToggle: (id: string) => void;
  },
) {
  const { families, expanded, onToggle, empty, ...rest } = props;
  if (!families.length)
    return (
      <p className="subtle" role="status">
        {empty}
      </p>
    );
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

function CatalogFilter(
  props: RailwayFilterProps & {
    kind: OfferKind | null;
    search: string;
    onKind: (k: OfferKind) => void;
    onSearch: (s: string) => void;
  },
) {
  return (
    <div className="catalog-filter">
      <Tabs
        label="Fahrzeugart"
        items={OFFER_KINDS}
        value={props.kind}
        onChange={props.onKind}
      />
      <div className="catalog-tools">
        <RailwayFilter {...props} />
        <SearchField search={props.search} onSearch={props.onSearch} />
      </div>
    </div>
  );
}

function useCatalogState() {
  const [kind, setKind] = useState<OfferKind>('locomotive'),
    [search, setSearch] = useState(''),
    [open, setOpen] = useState<string | null>(null),
    [detail, setDetail] = useState<Choice | null>(null);
  const [railway, setRailway] = useState<Railway | null>(null);
  const families = catalogFamilies(offers(), kind, search, railway);
  const expanded = (id: string) =>
    open === id || (!!search && families.length === 1);
  return {
    kind,
    setKind,
    railway,
    onRailway: setRailway,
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

function emptyMessage({
  kind,
  railway,
  search,
}: ReturnType<typeof useCatalogState>) {
  if (railway && kind === 'locomotive' && !search.trim())
    return `Für ${railways[railway]} werden derzeit keine Lokomotiven angeboten.`;
  return 'Keine passenden Fahrzeuge gefunden.';
}

export function ProcurementCatalog(props: Props) {
  const c = useCatalogState();
  return (
    <section
      className="procurement-catalog"
      aria-label="Fahrzeugkatalog Beschaffung"
    >
      <CatalogFilter
        railway={c.railway}
        onRailway={c.onRailway}
        kind={c.search ? null : c.kind}
        search={c.search}
        onKind={(k) => (c.setKind(k), c.setSearch(''), c.setOpen(null))}
        onSearch={c.setSearch}
      />
      <FamilyList
        empty={emptyMessage(c)}
        railway={c.railway}
        {...props}
        families={c.families}
        expanded={c.expanded}
        onToggle={(id) => c.setOpen(c.open === id ? null : id)}
        onDetail={c.setDetail}
      />
      {c.detail && <PurchaseDetail {...props} catalog={c} choice={c.detail} />}
    </section>
  );
}

type DetailProps = Props & {
  catalog: ReturnType<typeof useCatalogState>;
  choice: Choice;
};
function PurchaseDetail(props: DetailProps) {
  const { catalog, choice } = props;
  const { model, administration } = choice;
  const choices = catalog.families.find((f) =>
    f.offers.some((o) => o.model === model),
  )!.offers;
  const offer = choices.find((o) => o.model === model)!;
  const close = () => catalog.setDetail(null);
  const select = (o: Offer) =>
    catalog.setDetail({
      model: o.model,
      administration:
        administration && o.suppliers.includes(administration)
          ? administration
          : o.suppliers[0],
    });
  return (
    <OfferDetailDialog
      {...choice}
      choices={choices}
      onChange={select}
      onClose={close}
    >
      {offer.kind !== 'locomotive' && (
        <DetailBuy {...props} offer={offer} close={close} />
      )}
    </OfferDetailDialog>
  );
}

function DetailBuy({
  state,
  command,
  offer,
  choice,
  close,
}: DetailProps & { offer: Offer; close: () => void }) {
  const { model, administration } = choice;
  const purchase = choiceFor(offer, administration ?? offer.suppliers[0]);
  const reason = purchaseReason(state, model, purchase.administration);
  return (
    <button
      type="button"
      className="secondary compact"
      disabled={!!reason}
      title={reason ?? undefined}
      onClick={() => {
        command({ type: 'buyVehicle', ...purchase });
        close();
      }}
    >
      {offerName(offer)} kaufen
    </button>
  );
}
