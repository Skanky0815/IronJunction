import { operatingRegion } from '../../../levels/regions';
import { travelSeconds } from '../../../levels/regions/network';
import { tickProduction } from '../../../simulation/economy-production';
import {
  industryState,
  storeState,
  transfer,
} from '../../../simulation/economy-state';
import { industry } from '../../../simulation/industries';
import { cargoSpec, wagonClasses } from '../../../simulation/wagon-classes';
import { transferEngine } from '../../../simulation/district-deliveries';
import type { GameState } from '../../../shared/types';
import type { Run } from './plan';

function freeSlot(runs: Run[], start: number, seconds: number) {
  const line = ['lindenau', 'falkenried'];
  const slots = runs
    .flatMap((r) =>
      r.calls.slice(1).flatMap((b, i) => {
        const a = r.calls[i];
        return line.includes(a.id) && line.includes(b.id)
          ? [{ from: a.departure!, to: b.arrival! }]
          : [];
      }),
    )
    .sort((a, b) => a.from - b.from);
  for (const slot of slots)
    if (start < slot.to && start + seconds > slot.from) start = slot.to;
  return start;
}

function logRun(s: GameState, runs: Run[], ready: number): Run {
  const r = operatingRegion(s);
  const a = 'lindenau',
    b = 'falkenried';
  const travel = travelSeconds(r, a, b, r.distribution.transferSpeed);
  const start = freeSlot(runs, ready + r.distribution.wait, travel);
  return {
    id: 'timber',
    label: 'Üb Holz',
    category: 'Beispielfahrt mit Rundholz',
    cars: 1,
    engine: transferEngine(r).model,
    calls: [
      { id: a, arrival: null, departure: start },
      { id: b, arrival: start + travel, departure: null },
    ],
  };
}

function delivery(s: GameState) {
  const wagon = wagonClasses.find((w) => w.key === 'smlru')!;
  const raw = storeState(s, 'saw', 'Rundholz')!,
    boards = storeState(s, 'saw', 'Schnittholz')!;
  const timber = storeState(s, 'lindenau', 'Rundholz')!;
  const load = Math.min(
    timber.amount,
    wagon.capacity,
    cargoSpec(wagon.model, 'Rundholz')!.amount,
  );
  return { raw, boards, timber, load, wagon };
}
export function millScenario(source: GameState, runs: Run[]) {
  const s = { ...source, economy: structuredClone(source.economy) };
  const recipe = industry('saw', s).recipes.find((r) =>
    r.inputs.some((i) => i.commodity === 'Rundholz'),
  )!;
  const input = recipe.inputs.find((i) => i.commodity === 'Rundholz')!.amount;
  const { raw, boards, timber, load, wagon } = delivery(s);
  const shortage = s.time + recipe.duration;
  const run = logRun(s, runs, shortage);
  const arrival = run.calls[1].arrival!;
  s.economy.industries = [industryState(s, 'saw')];
  raw.amount = input;
  tickProduction(s, recipe.duration);
  const before = boards.amount;
  s.time = arrival;
  transfer(timber, -load);
  transfer(raw, load);
  tickProduction(s, recipe.duration);
  const finish = arrival + recipe.duration,
    after = boards.amount,
    mark = wagon.mark;
  return { run, shortage, input, load, before, after, finish, mark };
}
