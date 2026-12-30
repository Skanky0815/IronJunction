import type { Spot } from './map-scene';
import type { OverviewLine, OverviewTrain } from './line-overview-view';

const INSET = 34;
const CLEAR = 75;

export type Course = {
  line: OverviewLine;
  from: Spot;
  length: number;
  along: Spot;
  flat: boolean;
};

export function courseOf(line: OverviewLine, from: Spot, to: Spot): Course {
  const length = Math.hypot(to.x - from.x, to.y - from.y);
  const along = { x: (to.x - from.x) / length, y: (to.y - from.y) / length };
  const flat = Math.abs(along.x) > Math.abs(along.y);
  return { line, from, length, along, flat };
}

function step({ from, along }: Course, distance: number): Spot {
  return {
    x: from.x + along.x * distance,
    y: from.y + along.y * distance,
  };
}

export function pointOn(course: Course, share: number): Spot {
  return step(course, INSET + share * (course.length - 2 * INSET));
}

export function plateAt(course: Course, share: number, index: number): Spot {
  const { length, flat } = course;
  const distance = INSET + share * (length - 2 * INSET);
  const at = step(course, Math.min(length - CLEAR, Math.max(CLEAR, distance)));
  const lane = index % 2;
  if (flat) return { x: at.x, y: at.y - 34 - lane * 34 };
  return { x: at.x + (lane ? -86 : 86), y: at.y };
}

export function arrowOf(course: Course, { direction }: OverviewTrain) {
  const { along, flat } = course;
  const outbound = direction === 'outbound';
  if (flat) return along.x > 0 === outbound ? '▶' : '◀';
  return along.y > 0 === outbound ? '▼' : '▲';
}
