import type { Consist, GameState, Vehicle } from '../shared/types';
import { wearVehicles } from './engine-tick';
import { book } from './ledger';
import type { LineRun } from './line-run';
import { ownVehicle } from './prices';
import { radio } from './radio';

export const COAL_PER_METER = 0.01;
export const WATER_PER_METER = 0.08;
export const EMPTY_RUN_FINE = 50;

const ownLocos = (s: GameState, c: Consist) =>
  c.vehicleIds
    .map((id) => s.vehicles[id])
    .filter((v) => v.kind === 'locomotive' && ownVehicle(v));

export function runSupplies(v: Vehicle, meters: number) {
  const fuel = v.fuel - meters * COAL_PER_METER,
    water = v.water - meters * WATER_PER_METER;
  return { fuel, water, short: fuel < 0 || water < 0 };
}

export function driveOffstage(
  s: GameState,
  c: Consist,
  run: LineRun,
  where: string,
) {
  const locos = ownLocos(s, c);
  if (!locos.length) return;
  const short = locos.filter((v) => runSupplies(v, run.meters).short);
  wearVehicles(s, c, run.meters, run.seconds);
  for (const v of short) fineEmptyRun(s, v, where);
}

function fineEmptyRun(s: GameState, v: Vehicle, where: string) {
  const what = v.fuel <= 0 ? 'ohne Kohle' : 'ohne Wasser';
  const facts = `Lok ${v.number} ist auf der Strecke ${where} ${what} liegen geblieben und musste nachgeschleppt werden. Dafür wurden ${EMPTY_RUN_FINE} M Strafe im Kassenbuch gebucht.`;
  const entry = book(
    s,
    'Strafen',
    -EMPTY_RUN_FINE,
    `Lok ${v.number} · Vorräte auf der Strecke erschöpft`,
  );
  if (!entry) return;
  radio(
    s,
    {
      line: { id: 'fine' as const, vars: { facts, code: 'supplies' } },
      role: 'inspector' as const,
      from: 'Albrecht von Hagen · Bahnaufsicht',
      speaker: 'albrecht-von-hagen' as const,
      targets: [{ kind: 'vehicle' as const, id: v.id }],
    },
    facts,
    'warning',
  );
}
