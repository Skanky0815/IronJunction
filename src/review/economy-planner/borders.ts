import {
  cardHeight,
  CARD_WIDTH,
  COLUMN,
  overlaps,
  rowsAt,
  type Box,
} from './map-geometry';
import type { Draft, Point, Region } from './model';
import { regionAt, type SceneNode } from './regions';
import type { SectionLoad, StationLoad } from './traffic';

type Link = { id: string; at: Point; from: Box };

const HEIGHT = cardHeight(1);
const REACH = 100;
const ASIDE = { x: CARD_WIDTH + 20, y: HEIGHT + 20 };
const SIDES = [
  { x: -1, y: 0 },
  { x: 1, y: 0 },
  { x: 0, y: 1 },
  { x: 0, y: -1 },
];
const SHIFTS = [0, 1, -1, 2, -2];

function candidates({ from, at }: Link, centre: Point) {
  const away = { x: at.x - centre.x, y: at.y - centre.y };
  const far = Math.hypot(away.x, away.y) || 1;
  const down = (from.height + HEIGHT) / 2 + REACH;
  return SIDES.flatMap((side) =>
    SHIFTS.map((shift) => {
      const aside = { x: side.y * side.y * shift, y: side.x * side.x * shift };
      const toward = (side.x + aside.x / 4) * away.x;
      const along = (side.y + aside.y / 4) * away.y;
      return {
        x: from.x + side.x * COLUMN + aside.x * ASIDE.x,
        y: from.y + side.y * down + aside.y * ASIDE.y,
        height: HEIGHT,
        score: (toward + along) / far - Math.abs(shift) * 0.3,
      };
    }),
  ).sort((a, b) => b.score - a.score);
}

function linksOf(draft: Draft, own: Map<string, Box>, shown: SectionLoad[]) {
  const links = new Map<string, Link>();
  for (const { line } of shown) {
    const [near, other] = own.has(line.a) ? [line.a, line.b] : [line.b, line.a];
    if (own.has(other)) continue;
    const region = regionAt(draft, other);
    const id = region?.hub ?? other;
    const from = own.get(near)!;
    const at = region?.at ?? draft.positions[other] ?? from;
    if (!links.has(id)) links.set(id, { id, at, from });
  }
  return [...links.values()];
}

export function bordersOf(
  draft: Draft,
  region: Region,
  loads: StationLoad[],
  shown: SectionLoad[],
): SceneNode[] {
  const box = ({ station: { id, x, y }, local }: StationLoad): Box => {
    return { x, y, height: cardHeight(rowsAt(draft.sites, id, local)) };
  };
  const own = new Map(loads.map((l) => [l.station.id, box(l)]));
  const taken = [...own.values()];
  return linksOf(draft, own, shown).map((link) => {
    const options = candidates(link, region.at);
    const free = options.find(
      (o) => o.x >= 85 && o.y >= 30 && !taken.some((t) => overlaps(o, t)),
    );
    const { x, y } = free ?? options[0];
    taken.push({ x, y, height: HEIGHT });
    const { id } = link;
    const other = draft.regions?.find((r) => r.hub === id);
    const name = draft.stations.find((s) => s.id === id)?.name ?? id;
    return { id, name: other?.name ?? name, region: other, border: true, x, y };
  });
}
