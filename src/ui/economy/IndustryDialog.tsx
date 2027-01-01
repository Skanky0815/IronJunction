import { CargoAmount } from './CargoAmount';
import { commodityName } from '../../shared/commodity-name';
import { isCoalBunker } from '../../simulation/coal-bunkers';
import { sandSites } from '../../simulation/sand-service';
import {
  freightNeighbours,
  freightPlan,
  localDelivery,
} from '../../simulation/level-freight';
import { UiGuide } from '../tutorial/UiGuide';
import { industryGuide } from '../tutorial/interface-guides';
import { tutorialActive } from '../../test-levels/requested';
import { officeDoor } from '../sound/industry-voices';
import { works } from '../sound/industry-profiles';
import { useEffect, useRef, type ReactNode } from 'react';
import type { GameState, IndustryId, TransportOrder } from '../../shared/types';
import { Dialog } from '../common/Dialog';
import { SectionHeading } from '../common/DetailHeading';
import { Tabs } from '../common/Tabs';
import { IndustryGreeting } from './IndustryGreeting';
import type { Dialect } from '../../shared/voice-lines';
import { productionLabels } from '../../simulation/economy-production';
import { industryState } from '../../simulation/economy-state';
import { finished, transportLabels } from '../../simulation/economy-transport';
import { HOUR, industry, openAt } from '../../simulation/industries';
import { FlowTitle, IndustryTitle } from './IndustryDialogParts';
import { DayTimeline, RecipeCard, StoreGauge } from './IndustryGauges';
import { gangCapacity, gangStatus } from '../../simulation/unload-gangs';
import { waitingForGang } from '../../simulation/parked-cargo';
import { readyForPickup, tonnes, transportBlocker } from './economy-view';

type Props = { state: GameState; id: IndustryId };
type DialogProps = Props & {
  dialect: Dialect;
  serviceTile?: ReactNode;
  onFocus?: () => void;
  onClose: () => void;
  onChange: (id: IndustryId) => void;
};

function Tile({
  label,
  value,
  note,
  guideArea,
}: {
  label: string;
  value: string;
  note?: string;
  guideArea?: string;
}) {
  return (
    <div className="kpi-tile" data-guide-area={guideArea}>
      <span>{label}</span>
      <b>{value}</b>
      {note && <small>{note}</small>}
    </div>
  );
}

function openTransports(state: GameState, id: IndustryId) {
  return state.economy.transports.filter(
    (t) => (t.from === id || t.to === id) && !finished(t),
  );
}

function Kpis({ state, id }: Props) {
  const status = industryStatus(state, id);
  return (
    <div className="kpi-row">
      <Tile label="Zustand" value={status.value} note={status.note} />
      <TransportTile state={state} id={id} />
      {sandSites(state.network).some((site) => site.industry === id) && (
        <Tile
          label="Trockensand"
          value={`${state.workshop.sand} kg`}
          note="2 Pfennig je kg"
        />
      )}
      <GangTile state={state} id={id} />
    </div>
  );
}

function TransportTile({ state, id }: Props) {
  return (
    <Tile
      label="Offene Transporte"
      value={String(openTransports(state, id).length)}
      note={`${readyForPickup(state, id).length} Wagen abholbereit`}
    />
  );
}

function closedLabel({ state, id }: Props) {
  const hour = (state.time % 86400) / HOUR;
  const next = industry(id, state).loading.find(([start]) => start > hour);
  return next ? `Ab ${String(next[0]).padStart(2, '0')}:00 Uhr` : 'Feierabend';
}

function GangTile({ state, id }: Props) {
  const config = industry(id, state);
  if (config.unloadGangs === undefined && config.workGangs === undefined)
    return null;
  const label =
    config.workGangs === undefined ? 'Entladekolonnen' : 'Ladekolonnen';
  const gangs = gangStatus(state, id, (o) => waitingForGang(state, o));
  const count = gangCapacity(id, state),
    total = `${count} ${count === 1 ? 'Kolonne' : 'Kolonnen'}`;
  if (gangs.closed)
    return (
      <Tile
        label={label}
        value={closedLabel({ state, id })}
        note={total}
        guideArea="industry-gangs"
      />
    );
  const waiting = gangs.waiting
    ? ` · ${gangs.waiting} Wagen ${gangs.waiting === 1 ? 'wartet' : 'warten'}`
    : '';
  return (
    <Tile
      guideArea="industry-gangs"
      label={label}
      value={`${gangs.busy} im Einsatz · ${gangs.free} frei`}
      note={`${total}${waiting}`}
    />
  );
}

function FlowColumn({ state, id, role }: Props & { role: 'input' | 'output' }) {
  const stores = industry(id, state).stores.filter((x) => x.role === role);
  return (
    <div className="flow-column">
      <FlowTitle part={role} />
      {stores.length ? (
        stores.map((x) => (
          <StoreGauge key={x.commodity} state={state} id={id} x={x} />
        ))
      ) : (
        <p className="subtle">
          {role === 'input' ? 'Keine Rohstoffe nötig.' : 'Keine Erzeugnisse.'}
        </p>
      )}
    </div>
  );
}

export function MaterialFlow({ state, id }: Props) {
  return (
    <div className="material-flow" data-guide-area="industry-flow">
      <FlowColumn state={state} id={id} role="input" />
      <div className="flow-column">
        <FlowTitle part="process" />
        {industry(id, state).recipes.map((r, i) => (
          <RecipeCard key={r.name} state={state} id={id} i={i} />
        ))}
      </div>
      <FlowColumn state={state} id={id} role="output" />
    </div>
  );
}

function TransportRow({ state, id, t }: Props & { t: TransportOrder }) {
  const inbound = t.to === id;
  return (
    <tr data-status={t.status}>
      <td>{t.id}</td>
      <td>{inbound ? 'Eingang' : 'Versand'}</td>
      <td>
        <CargoAmount order={t} />
      </td>
      <td>{industry(inbound ? t.from : t.to, state).name}</td>
      <td>{transportLabels[t.status]}</td>
      <td>
        <progress
          max={t.amount || 1}
          value={
            (freightPlan(state).demand === 'manifest' ||
              localDelivery(state, t.to)) &&
            !inbound
              ? t.loaded
              : t.delivered
          }
          aria-label={`Lieferung ${t.id}`}
        />
        <small>
          {transportBlocker(state, t) ?? `geliefert ${tonnes(t.delivered)}`}
        </small>
      </td>
    </tr>
  );
}

function TransportTable({ state, id }: Props) {
  const list = state.economy.transports
    .filter((t) => t.from === id || t.to === id)
    .sort((a, b) => Number(finished(a)) - Number(finished(b)));
  if (!list.length) return <p className="subtle">Keine Transporte.</p>;
  return (
    <table className="transport-table" data-guide-area="industry-transports">
      <thead>
        <tr>
          <th>Nr.</th>
          <th>Richtung</th>
          <th>Ware</th>
          <th>Partner</th>
          <th>Status</th>
          <th>Fortschritt</th>
        </tr>
      </thead>
      <tbody>
        {list.map((t) => (
          <TransportRow key={t.id} state={state} id={id} t={t} />
        ))}
      </tbody>
    </table>
  );
}

function Transports({ state, id }: Props) {
  if (freightNeighbours(state).some((neighbour) => neighbour === id))
    return null;
  return (
    <>
      <SectionHeading>Transporte</SectionHeading>
      <TransportTable state={state} id={id} />
    </>
  );
}

export function IndustryTabs({
  state,
  id,
  onChange,
}: {
  state: GameState;
  id: IndustryId;
  onChange: (id: IndustryId) => void;
}) {
  return (
    <Tabs
      label="Betriebe"
      items={state.economy.industries
        .map((i) => industry(i.id, state))
        .filter((i) => !i.external)
        .map((i) => [i.id, i.name] as const)}
      value={id}
      onChange={onChange}
    />
  );
}

export function IndustryBody(
  props: Props & { dialect: Dialect; serviceTile?: ReactNode },
) {
  const { state, id, dialect } = props;
  return (
    <>
      <div className="industry-head">
        <IndustryGreeting state={state} id={id} dialect={dialect} />
        <Kpis state={state} id={id} />
      </div>
      {props.serviceTile}
      <SectionHeading>Tagesablauf</SectionHeading>
      <DayTimeline state={state} id={id} />
      <SectionHeading>Waren und Verarbeitung</SectionHeading>
      <MaterialFlow state={state} id={id} />
      <Transports state={state} id={id} />
    </>
  );
}

function useOfficeDoor(state: GameState, id: IndustryId) {
  const current = useRef<ReturnType<typeof works>>(null);
  useEffect(() => {
    const site = works(id);
    current.current = site;
    if (site)
      officeDoor(site, true, !openAt(industry(id, state).hours, state.time));
  }, [id]);
  useEffect(
    () => () => {
      if (current.current) officeDoor(current.current, false, false);
    },
    [],
  );
}

export function IndustryDialog(props: DialogProps) {
  const { state, id, onClose, onChange } = props;
  useOfficeDoor(state, id);
  const pages = tutorialActive() ? industryGuide(id, state) : [];
  return (
    <Dialog
      label="Betriebsübersicht"
      title={
        <IndustryTitle state={props.state} id={id} onFocus={props.onFocus} />
      }
      size="large"
      className="industry-dialog"
      belowHeader
      onClose={onClose}
      overlay={pages.length > 0 && <UiGuide key={id} pages={pages} />}
      toolbar={<IndustryTabs state={state} id={id} onChange={onChange} />}
    >
      <IndustryBody
        state={state}
        id={id}
        dialect={props.dialect}
        serviceTile={props.serviceTile}
      />
    </Dialog>
  );
}

function industryStatus(state: GameState, id: IndustryId) {
  const runs = industryState(state, id).recipes;
  const recipes = industry(id, state).recipes;
  if (!runs.length)
    return {
      value: 'Versorgungsstand',
      note: isCoalBunker(state, id) ? 'Kohle für Lokomotiven' : undefined,
    };
  const active = runs.filter((r) => r.status === 'active').length;
  const blocked = runs.findIndex((r) => r.status !== 'active');
  if (runs.length === 1) {
    const status = runs[0].status;
    const value =
      status === 'shortage' && recipes[0].inputs.length > 0
        ? 'Wartet auf ' + commodityName(recipes[0].inputs[0].commodity)
        : productionLabels[status];
    return { value, note: recipes[0].name };
  }
  if (runs.every((r) => r.status === 'closed' || r.status === 'interrupted'))
    return {
      value: 'Außerhalb der Arbeitszeit',
      note: industry(id, state).name,
    };
  const note =
    blocked < 0
      ? 'Alle Vorgänge laufen'
      : recipes[blocked].name + ' · ' + productionLabels[runs[blocked].status];
  return { value: active + ' von ' + runs.length + ' aktiv', note };
}
