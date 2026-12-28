import type { Commodity } from '../../shared/types';
import type { Point, Site } from './model';
import type { SectionLoad } from './traffic';

export const CARD_WIDTH = 164;
export const COLUMN = 250;
export const ROW_GAP = 84;
const HEADER = 26;
const ROW = 21;
const FOOTER = 8;
const LANE = 13;
const LABEL = 18;

export type Box = Point & { height: number };
const SPACE = 12;

export function overlaps(a: Box, b: Box) {
  return (
    Math.abs(a.x - b.x) < CARD_WIDTH + SPACE &&
    Math.abs(a.y - b.y) < (a.height + b.height) / 2 + SPACE
  );
}

export type Lane = {
  key: string;
  commodity: Commodity;
  tonnes: number;
  wagons: number;
  start: Point;
  end: Point;
  label: Point;
};

export function cardHeight(rows: number) {
  return HEADER + Math.max(1, rows) * ROW + FOOTER;
}

export function rowsAt(sites: Site[], station: string, local: number) {
  const own = sites.filter((s) => s.station === station).length;
  return own + (local > 0 ? 1 : 0);
}

function leave(from: Point, to: Point, height: number): Point {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const reach = Math.min(
    dx ? (CARD_WIDTH / 2 + 4) / Math.abs(dx) : Infinity,
    dy ? (height / 2 + 4) / Math.abs(dy) : Infinity,
    0.5,
  );
  return { x: from.x + dx * reach, y: from.y + dy * reach };
}

function between(a: Point, b: Point, t: number): Point {
  return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
}

function course(a: Point, b: Point) {
  const [dx, dy] = [b.x - a.x, b.y - a.y];
  const length = Math.hypot(dx, dy) || 1;
  const normal = { x: -dy / length, y: dx / length };
  return { normal, flat: Math.abs(dx) > 2 * Math.abs(dy) };
}

export function lanes(
  section: SectionLoad,
  place: (station: string) => Point & { height: number },
  shown: (id: Commodity) => boolean,
): Lane[] {
  const { a, b } = section.line;
  const [pa, pb] = [place(a), place(b)];
  const { normal, flat } = course(pa, pb);
  const loads = section.directions.flatMap((d) =>
    d.goods.filter((g) => shown(g.commodity)).map((g) => ({ ...g, d })),
  );
  return loads.map(({ d, ...goods }, i) => {
    const shift = (i - (loads.length - 1) / 2) * (flat ? LABEL : LANE);
    const moved = (p: Point) => ({
      x: p.x + normal.x * shift,
      y: p.y + normal.y * shift,
    });
    const nearA = moved(leave(pa, pb, pa.height));
    const nearB = moved(leave(pb, pa, pb.height));
    const forward = d.from === a;
    return {
      key: `${section.line.id}:${d.from}:${goods.commodity}`,
      ...goods,
      start: forward ? nearA : nearB,
      end: forward ? nearB : nearA,
      label: between(nearA, nearB, flat ? 0.5 : (i + 1) / (loads.length + 1)),
    };
  });
}

export function arrowHead({ start, end }: Lane, size = 9) {
  const angle = Math.atan2(end.y - start.y, end.x - start.x);
  const corner = (turn: number) =>
    `${end.x - size * Math.cos(angle + turn)},${end.y - size * Math.sin(angle + turn)}`;
  return `${end.x},${end.y} ${corner(0.45)} ${corner(-0.45)}`;
}
