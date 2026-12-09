import type { GameState, IndustryId, TransportOrder } from '../../shared/types';
import { Dialog } from '../common/Dialog';
import { Tabs } from '../common/Tabs';
import { IndustryGreeting } from './IndustryGreeting';
import type { Dialect } from '../../shared/voice-lines';
import { productionLabels } from '../../simulation/economy-production';
import { industryState } from '../../simulation/economy-state';
import { finished, transportLabels } from '../../simulation/economy-transport';
import {
  INDUSTRIES,
  hoursLabel,
  industry,
  industryRoles,
} from '../../simulation/industries';
import { DayTimeline, RecipeCard, StoreGauge } from './IndustryGauges';
import { gangCapacity, gangStatus } from '../../simulation/unload-gangs';
import { waitingForGang } from '../../simulation/parked-cargo';
import {
  hoursState,
  readyForPickup,
  tonnes,
  transportBlocker,
} from './economy-view';

type Props = { state: GameState; id: IndustryId };
type DialogProps = Props & {
  dialect: Dialect;
  onClose: () => void;
  onChange: (id: IndustryId) => void;
};

function Tile({
  label,
  value,
  note,
}: {
  label: string;
  value: string;
  note?: string;
}) {
  return (
    <div className="kpi-tile">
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
  const config = industry(id);
  const work = hoursState(config.hours, state.time);
  const load = hoursState(config.loading, state.time);
  return (
    <div className="kpi-row">
      <Tile
        label="Zustand"
        value={industryStatus(state, id)}
        note={config.recipes[0]?.name ?? 'Kohle für Lokomotiven'}
      />
      <Tile
        label="Arbeitszeit"
        value={work.open ? 'Betrieb' : 'Ruhe'}
        note={work.text}
      />
      <Tile
        label="Verladung"
        value={load.open ? 'Offen' : 'Geschlossen'}
        note={load.text}
      />
      <TransportTile state={state} id={id} />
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

function GangTile({ state, id }: Props) {
  if (industry(id).unloadGangs === undefined) return null;
  const gangs = gangStatus(state, id, (o) => waitingForGang(state, o));
  const count = gangCapacity(id),
    total = `${count} ${count === 1 ? 'Kolonne' : 'Kolonnen'}`;
  if (gangs.closed)
    return <Tile label="Entladekolonnen" value="Feierabend" note={total} />;
  const waiting = gangs.waiting
    ? ` · ${gangs.waiting} Wagen ${gangs.waiting === 1 ? 'wartet' : 'warten'}`
    : '';
  return (
    <Tile
      label="Entladekolonnen"
      value={`${gangs.busy} im Einsatz · ${gangs.free} frei`}
      note={`${total}${waiting}`}
    />
  );
}

function FlowColumn({ state, id, role }: Props & { role: 'input' | 'output' }) {
  const stores = industry(id).stores.filter((x) => x.role === role);
  return (
    <div className="flow-column">
      <div className="section-title">
        {role === 'input' ? 'EINGANG' : 'AUSGANG'}
      </div>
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

function MaterialFlow({ state, id }: Props) {
  return (
    <div className="material-flow">
      <FlowColumn state={state} id={id} role="input" />
      <div className="flow-column">
        <div className="section-title">VERARBEITUNG</div>
        {industry(id).recipes.map((r, i) => (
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
        {tonnes(t.amount)} {t.commodity}
      </td>
      <td>{industry(inbound ? t.from : t.to).name}</td>
      <td>{transportLabels[t.status]}</td>
      <td>
        <progress
          max={t.amount || 1}
          value={t.delivered}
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
    <table className="transport-table">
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

function DialogIntro({ id }: { id: IndustryId }) {
  const config = industry(id);
  return (
    <p className="panel-description">
      <span className="type-pill">
        {config.external ? 'NACHBARBAHNHOF' : 'GLEISANSCHLUSS'} ·{' '}
        {industryRoles(config).join(', ').toUpperCase()}
      </span>{' '}
      {config.external
        ? 'Logisch simulierter Standort, bedient über die Übergabe Lindenau.'
        : `Arbeitszeit ${hoursLabel(config.hours)} Uhr, Verladung ${hoursLabel(config.loading)} Uhr.`}
    </p>
  );
}

function IndustryTabs({
  id,
  onChange,
}: {
  id: IndustryId;
  onChange: (id: IndustryId) => void;
}) {
  return (
    <Tabs
      label="Betriebe"
      items={INDUSTRIES.map((i) => [i.id, i.name] as const)}
      value={id}
      onChange={onChange}
    />
  );
}

export function IndustryDialog({
  state,
  id,
  dialect,
  onClose,
  onChange,
}: DialogProps) {
  return (
    <Dialog
      label="Betriebsübersicht"
      title={industry(id).name}
      size="large"
      className="industry-dialog"
      belowHeader
      onClose={onClose}
      toolbar={<IndustryTabs id={id} onChange={onChange} />}
    >
      <DialogIntro id={id} />
      <div className="industry-head">
        <IndustryGreeting state={state} id={id} dialect={dialect} />
        <Kpis state={state} id={id} />
      </div>
      <div className="section-title">TAGESABLAUF</div>
      <DayTimeline state={state} id={id} />
      <MaterialFlow state={state} id={id} />
      <div className="section-title">TRANSPORTE</div>
      <TransportTable state={state} id={id} />
    </Dialog>
  );
}

function industryStatus(state: GameState, id: IndustryId) {
  const run = industryState(state, id).recipes[0];
  return run ? productionLabels[run.status] : 'Versorgungsstand';
}
