import type { GameState } from '../../src/shared/types';
import { activeIndustries } from '../../src/simulation/industries';
import { ownConsist, type Player } from './player';

const ACTIVITIES = {
  moving: 'fährt oder kuppelt',
  loading: 'wartet auf Verladung',
  route: 'wartet auf freien Fahrweg',
  idle: 'ohne Auftrag',
};

type Activity = keyof typeof ACTIVITIES;
type Good = {
  site: string;
  commodity: string;
  start: number;
  target: number;
  emptyMinutes: number;
};
export type Diary = {
  minutes: Record<Activity, number>;
  goods: Good[];
};

export function startDiary(s: GameState): Diary {
  const goods = activeIndustries(s)
    .filter((i) => !i.external)
    .flatMap((i) =>
      i.stores.map((x) => ({
        site: i.id as string,
        commodity: x.commodity as string,
        start: storeOf(s, i.id, x.commodity).amount,
        target: x.target,
        emptyMinutes: 0,
      })),
    );
  return { minutes: { moving: 0, loading: 0, route: 0, idle: 0 }, goods };
}

function storeOf(s: GameState, site: string, commodity: string) {
  return s.economy.industries
    .find((i) => i.id === site)!
    .stores.find((x) => x.commodity === commodity)!;
}

function activity(s: GameState, p: Player): Activity {
  const order = s.shunting.find((o) => o.locomotiveId === p.locomotiveId);
  const c = ownConsist(s, p);
  if (c.speed !== 0 || c.uncoupling) return 'moving';
  if (order?.status !== 'running') return 'idle';
  const { kind } = order.steps[order.current];
  return kind === 'load' || kind === 'unload' ? 'loading' : 'route';
}

export function writeDiary(s: GameState, p: Player, diary: Diary) {
  diary.minutes[activity(s, p)]++;
  for (const g of diary.goods)
    if (storeOf(s, g.site, g.commodity).amount < 0.1) g.emptyMinutes++;
}

const tonnes = (n: number) => n.toFixed(1).padStart(7);

function movedOf(s: GameState, g: Good) {
  const x = storeOf(s, g.site, g.commodity);
  return x.amount - g.start - x.produced + x.consumed;
}

export function belowMinimum(
  s: GameState,
  diary: Diary,
  minimum: Record<string, number>,
) {
  return Object.entries(minimum).flatMap(([name, least]) => {
    const good = diary.goods.find((g) => `${g.site} ${g.commodity}` === name)!;
    const moved = Math.abs(movedOf(s, good));
    return moved < least ? [`${name}: ${moved.toFixed(1)} von ${least} t`] : [];
  });
}

function goodLine(s: GameState, g: Good) {
  const x = storeOf(s, g.site, g.commodity);
  const moved = movedOf(s, g);
  return [
    `${g.site} ${g.commodity}`.padEnd(26),
    tonnes(g.start),
    tonnes(x.produced),
    tonnes(x.consumed),
    tonnes(Math.max(0, moved)),
    tonnes(Math.max(0, -moved)),
    tonnes(x.amount),
    `${g.emptyMinutes}`.padStart(9),
  ].join(' ');
}

export function dayReport(s: GameState, p: Player, diary: Diary) {
  const head = [
    'Ware'.padEnd(26),
    ...['Beginn', 'erzeugt', 'Bedarf', 'gebracht', 'geholt', 'Ende'].map((x) =>
      x.padStart(7),
    ),
    'leer min'.padStart(9),
  ].join(' ');
  const engine = (Object.keys(ACTIVITIES) as Activity[]).map(
    (key) => `Lok ${ACTIVITIES[key]}: ${diary.minutes[key]} min`,
  );
  return [
    head,
    ...diary.goods.map((g) => goodLine(s, g)),
    ...engine,
    `Übergaben angefordert: ${p.requested}`,
    `Nach Stillstand neu geplant: ${p.gaveUp}`,
  ].join('\n');
}
