import { HALF_GAUGE, SLIP, SLIP_ANGLE, routePoint } from './slip-routes';
import type { RouteId, SlipRoute } from './slip-routes';
import { gaugeLine, routeById } from './slip-bands';
import type { Band, Side } from './slip-bands';
import { CHECK, WING, buildProfiles, guideBand } from './slip-profiles';
import type { JunctionModel } from './slip-profiles';
import { switchTongues, tongueHeel } from './slip-tongues';
import type { SlipSwitch } from './slip-tongues';
import { DWW, DWW_ARC, curveRoute, straightRoute } from './dww-routes';

type Rail = { route: SlipRoute; side: Side };
export type Frog = { a: Rail; b: Rail; sa: number; sb: number };

const S1: SlipSwitch = {
  id: 'S1',
  stock: { route: 'A', at: 0, dir: 1 },
  curve: { route: 'C1', at: 0, dir: 1 },
  side: 1,
};

function curveLength(x0: number, end: number) {
  return (
    DWW_ARC +
    (end - x0 - SLIP.radius * Math.sin(SLIP_ANGLE)) / Math.cos(SLIP_ANGLE)
  );
}

export function dwwStagger() {
  const probe = [straightRoute('A', -DWW.lead, 40), curveRoute('C1', 0, 1, 40)],
    heels = switchTongues(S1, probe).map((t) => tongueHeel(t));
  return Math.ceil((Math.max(...heels) + 0.3) * 10) / 10;
}

export function dwwRoutes(stagger: number) {
  const frog = Math.sqrt(4 * HALF_GAUGE * SLIP.radius) + 1,
    end = stagger + frog + WING.nose + DWW.tail;
  return [
    straightRoute('A', -DWW.lead, end),
    curveRoute('C1', 0, 1, curveLength(0, end)),
    curveRoute('C2', stagger, -1, curveLength(stagger, end)),
  ];
}

export function findFrog(a: Rail, b: Rail): Frog | null {
  const gap = (s: number) => {
    const f = b.route.frame(routePoint(a.route, s, gaugeLine(a.side)));
    return { s: f.s, d: f.offset - gaugeLine(b.side) };
  };
  const end = a.route.start + a.route.length;
  let last = gap(a.route.start + 0.5);
  for (let s = a.route.start + 0.52; s <= end; s += 0.02) {
    const now = gap(s);
    if (last.d * now.d <= 0 && now.s > b.route.start + 0.5) {
      const t = last.d / (last.d - now.d);
      return {
        a,
        b,
        sa: s - 0.02 + 0.02 * t,
        sb: last.s + (now.s - last.s) * t,
      };
    }
    last = now;
  }
  return null;
}

function mergeBands(bands: Band[]): Band[] {
  const merged: { route: SlipRoute; side: Side; from: number; to: number }[] =
    [];
  for (const b of bands) {
    const side = (b.high(b.from) > 0 ? 1 : -1) as Side,
      same = merged.find(
        (m) =>
          m.route === b.route &&
          m.side === side &&
          m.from <= b.to &&
          b.from <= m.to,
      );
    if (same)
      Object.assign(same, {
        from: Math.min(same.from, b.from),
        to: Math.max(same.to, b.to),
      });
    else merged.push({ route: b.route, side, from: b.from, to: b.to });
  }
  return merged.map((m) => guideBand(m.route, m.side, m.from, m.to));
}

export function frogGuides(frogs: Frog[]) {
  const { nose, throat } = WING,
    r = CHECK.reach;
  const ends = frogs.flatMap((f) => [
    { rail: f.a, s: f.sa },
    { rail: f.b, s: f.sb },
  ]);
  return {
    wing: ends.map((e) =>
      guideBand(e.rail.route, e.rail.side, e.s - throat, e.s + nose),
    ),
    check: mergeBands(
      ends.map((e) =>
        guideBand(e.rail.route, -e.rail.side as Side, e.s - r, e.s + r),
      ),
    ),
  };
}

export function dwwFrogs(routes: SlipRoute[]) {
  const [A, C1, C2] = (['A', 'C1', 'C2'] as RouteId[]).map((id) =>
    routeById(routes, id),
  );
  return [
    findFrog({ route: C1, side: -1 }, { route: C2, side: 1 }),
    findFrog({ route: C1, side: -1 }, { route: A, side: 1 }),
    findFrog({ route: C2, side: 1 }, { route: A, side: -1 }),
  ].filter((f): f is Frog => !!f);
}

export function dwwModel(): JunctionModel {
  const stagger = dwwStagger(),
    routes = dwwRoutes(stagger),
    S2: SlipSwitch = {
      id: 'S2',
      stock: { route: 'A', at: stagger, dir: 1 },
      curve: { route: 'C2', at: 0, dir: 1 },
      side: -1,
    },
    switches = [S1, S2],
    tongues = switches.flatMap((sw) => switchTongues(sw, routes)),
    curveOf = (id: string) => switches.find((sw) => sw.id === id)!.curve.route;
  return {
    variant: 'dww',
    routes,
    switches,
    tongues,
    profiles: buildProfiles(routes, tongues, frogGuides(dwwFrogs(routes))),
    axis: 0,
    grid: { start: -DWW.lead + 0.3, spacing: 0.65 },
    curved: (id, route) => route === curveOf(id),
    closed: (t, route) =>
      (route === curveOf(t.switchId)) === (t.route.id === curveOf(t.switchId)),
  };
}
