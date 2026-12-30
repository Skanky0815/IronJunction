import type { Underpass } from '../../../simulation/underpasses';

type XY = [x: number, y: number];
type Line = { id: string; xy: XY[] };

const HALF_GAP = 11;

function crossingShare([ax, ay]: XY, [bx, by]: XY, [c, d]: [XY, XY]) {
  const ux = bx - ax;
  const uy = by - ay;
  const vx = d[0] - c[0];
  const vy = d[1] - c[1];
  const det = ux * vy - uy * vx;
  if (Math.abs(det) < 1e-6) return null;
  const t = ((c[0] - ax) * vy - (c[1] - ay) * vx) / det;
  const s = ((c[0] - ax) * uy - (c[1] - ay) * ux) / det;
  return t > 0 && t < 1 && s > 0 && s < 1 ? t : null;
}

function crossingsAlong(under: XY[], over: XY[]) {
  let run = 0;
  return under.slice(1).flatMap((end, i) => {
    const start = under[i];
    const length = Math.hypot(end[0] - start[0], end[1] - start[1]);
    const from = run;
    run += length;
    return over.slice(1).flatMap((next, k) => {
      const share = crossingShare(start, end, [over[k], next]);
      return share === null ? [] : [from + share * length];
    });
  });
}

export function gapPattern(line: Line, lines: Line[], passes: Underpass[]) {
  const over = passes.filter((p) => p.under === line.id).map((p) => p.over);
  const at = lines
    .filter((other) => over.includes(other.id))
    .flatMap((other) => crossingsAlong(line.xy, other.xy))
    .sort((a, b) => a - b);
  if (!at.length) return undefined;
  let last = 0;
  const pattern = at.flatMap((distance) => {
    const dash = distance - HALF_GAP - last;
    last = distance + HALF_GAP;
    return [dash, 2 * HALF_GAP];
  });
  return [...pattern, 9999].map((v) => v.toFixed(1)).join(' ');
}
