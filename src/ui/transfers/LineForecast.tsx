import { dutyOfTrain } from '../../simulation/district-duty';
import { distance } from '../../levels/regions/network';
import { operatingRegion } from '../../levels/regions';
import { requireNeighbourPortal } from '../../simulation/neighbour-connection';
import { lineLength } from '../../simulation/line-run';
import type { Consist, GameState } from '../../shared/types';
import { lineForecast } from '../../simulation/line-forecast';
import { EMPTY_RUN_FINE, runSupplies } from '../../simulation/line-supplies';
import { clock } from '../../simulation/special-trains';

const de = (n: number, digits = 1) =>
  n.toLocaleString('de-DE', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });

type Props = {
  state: GameState;
  consist: Consist;
  neighbourId: string;
  inbound: boolean;
  brakemen?: string[];
};

function legText(p: Props, f: ReturnType<typeof lineForecast>) {
  const minutes = Math.max(1, Math.round(f.seconds / 60)),
    speed = Math.round(f.peak * 3.6);
  const when = p.inbound
    ? `, Ankunft am Kartenrand gegen ${clock(p.state.time + f.seconds)}`
    : '';
  return `Außenstrecke ${de(f.meters / 1000, 0)} km: etwa ${minutes} min bei bis zu ${speed} km/h, begrenzt durch ${f.reason}${when}.`;
}

function supplyText(p: Props, meters: number) {
  const loco = p.consist.vehicleIds
    .map((id) => p.state.vehicles[id])
    .find((v) => v.kind === 'locomotive');
  if (!loco) return null;
  const t = !p.inbound && dutyOfTrain(p.state, p.consist);
  const route = t
    ? distance(
        operatingRegion(p.state),
        t.calls.map((c) => c.station),
      )
    : meters;
  const left = runSupplies(loco, route);
  const span = t
    ? 'Bei Ankunft in ' + t.calls[0].name
    : p.inbound
      ? 'Danach'
      : 'Nach Hin- und Rückfahrt';
  return {
    text: `${span} voraussichtlich ${de(Math.max(0, left.fuel) / 1000)} t Kohle und ${de(Math.max(0, left.water) / 1000)} m³ Wasser.`,
    short: left.short,
  };
}

export function LineForecast(p: Props) {
  const { network } = p.state;
  const entry = requireNeighbourPortal(network, p.neighbourId, 'inbound');
  const portal = p.inbound
    ? entry
    : requireNeighbourPortal(network, p.neighbourId, 'outbound');
  const f = lineForecast(p.state, p.consist, portal.id, p.inbound, p.brakemen);
  const meters = f.meters + (p.inbound ? 0 : lineLength(network, entry.id));
  const supply = f.supplies && supplyText(p, meters);
  return (
    <div className="line-forecast" aria-label="Außenstrecke">
      <p>{legText(p, f)}</p>
      {supply && <p>{supply.text}</p>}
      {supply?.short && (
        <p role="alert" className="line-forecast-warning">
          Die Vorräte reichen nicht. Bleibt die Lok auf der Strecke liegen,
          berechnet die Bahnaufsicht {EMPTY_RUN_FINE} M Strafe.
        </p>
      )}
    </div>
  );
}
