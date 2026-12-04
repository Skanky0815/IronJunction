import type { CargoDemand, GameState, IndustryId } from '../../shared/types';
import { productionLabels } from '../../simulation/economy-production';
import {
  inboundTo,
  industryState,
  reservedAt,
} from '../../simulation/economy-state';
import {
  hoursLabel,
  industry,
  industryRoles,
  type RecipeConfig,
  type StoreConfig,
} from '../../simulation/industries';
import {
  demandProgress,
  industryOverview,
  readyForPickup,
  route,
  tonnes,
} from './economy-view';

type Props = { state: GameState; id: IndustryId };

function StoreRow({ state, id, x }: Props & { x: StoreConfig }) {
  const store = industryState(state, id).stores.find(
    (y) => y.commodity === x.commodity,
  )!;
  const extra =
    x.role === 'input'
      ? `Mindestbestand ${tonnes(x.minimum)} · erwartet ${tonnes(inboundTo(state, id, x.commodity))}`
      : `reserviert ${tonnes(reservedAt(state, id, x.commodity))}`;
  return (
    <div className="stock-row" data-commodity={x.commodity}>
      <span>
        <b>{x.commodity}</b> · {x.role === 'input' ? 'Eingang' : 'Ausgang'}
      </span>
      <span className="stock-amount">
        {tonnes(store.amount)} / {tonnes(x.capacity)}
      </span>
      <meter
        min={0}
        max={x.capacity}
        value={store.amount}
        aria-label={`Lager ${x.commodity}`}
      />
      <small>{extra}</small>
    </div>
  );
}

function recipeText(r: RecipeConfig) {
  const list = (items: RecipeConfig['inputs']) =>
    items.map((i) => `${tonnes(i.amount)} ${i.commodity}`).join(' + ');
  const yieldRate =
    r.inputs.length && r.outputs.length
      ? ` · Ausbeute ${Math.round((r.outputs[0].amount / r.inputs[0].amount) * 100)} %`
      : '';
  const per = r.duration === 3600 ? 'je Stunde' : `je ${r.duration / 60} min`;
  return `${list(r.inputs) || '–'} → ${list(r.outputs) || 'Verbrauch'} ${per}${yieldRate}`;
}

function RecipeRow({ state, id, i }: Props & { i: number }) {
  const r = industry(id).recipes[i],
    run = industryState(state, id).recipes[i];
  return (
    <div className="recipe-row" data-status={run.status}>
      <span>
        <b>{r.name}</b> · {productionLabels[run.status]}
      </span>
      <small>{recipeText(r)}</small>
      <progress
        max={r.duration}
        value={run.elapsed}
        aria-label={`Fortschritt ${r.name}`}
      />
    </div>
  );
}

function IndustryHead({ id }: { id: IndustryId }) {
  const config = industry(id);
  return (
    <>
      <span className="type-pill">
        {config.external ? 'NACHBARBAHNHOF' : 'GLEISANSCHLUSS'} ·{' '}
        {industryRoles(config).join(', ').toUpperCase()}
      </span>
      <h2>{config.name}</h2>
      <p className="panel-description">
        {config.external
          ? 'Logisch simulierter Wirtschaftsstandort. Wagen kommen und gehen mit der Übergabe Lindenau.'
          : id === 'mine'
            ? `Lok mit Schotterwagen auswählen und auf das Werk klicken. Verladung ${hoursLabel(config.loading)} Uhr; W11 auf Verladegleis stellen.`
            : `Ladezone am Anschlussgleis. Arbeitszeit ${hoursLabel(config.hours)} Uhr, Verladung ${hoursLabel(config.loading)} Uhr.`}
      </p>
    </>
  );
}

function DemandLine({ state, d }: { state: GameState; d: CargoDemand }) {
  const p = demandProgress(state, d);
  return (
    <p className="subtle">
      {d.kind === 'receive' ? 'Bedarf' : 'Abholbedarf'} {d.id}:{' '}
      {tonnes(d.amount)} {d.commodity} · disponiert {tonnes(p.matched)} ·
      geliefert {tonnes(p.delivered)}
    </p>
  );
}

function Flows({ state, id }: Props) {
  const view = industryOverview(state, id);
  const ready = readyForPickup(state, id);
  return (
    <section className="industry-flows">
      <div className="section-title">BEDARFE UND LIEFERUNGEN</div>
      {view.demands.map((d) => (
        <DemandLine key={d.id} state={state} d={d} />
      ))}
      {view.offers.map((o) => (
        <p key={o.commodity} className="subtle">
          Angebot: {tonnes(o.amount)} {o.commodity} frei verfügbar
        </p>
      ))}
      {[...view.inbound, ...view.outbound].map((t) => (
        <p key={t.id} className="subtle">
          {t.to === id ? 'Erwartet' : 'Versand'} {t.id}: {tonnes(t.amount)}{' '}
          {t.commodity} · {route(t)} · geliefert {tonnes(t.delivered)}
        </p>
      ))}
      {ready.length > 0 && (
        <p className="subtle">Abholbereit: {ready.length} beladene Wagen</p>
      )}
    </section>
  );
}

export function IndustryPanel({
  state,
  id,
  onOpen,
}: Props & { onOpen: () => void }) {
  const config = industry(id);
  return (
    <div className="panel-content industry-panel" data-industry={id}>
      <IndustryHead id={id} />
      <button className="primary full" onClick={onOpen}>
        Betriebsübersicht öffnen
      </button>
      <div className="section-title">LAGER</div>
      {config.stores.map((x) => (
        <StoreRow key={x.commodity} state={state} id={id} x={x} />
      ))}
      <div className="section-title">PRODUKTION</div>
      {config.recipes.map((r, i) => (
        <RecipeRow key={r.name} state={state} id={id} i={i} />
      ))}
      <Flows state={state} id={id} />
    </div>
  );
}
