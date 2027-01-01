import { kilometerSpot, type MapScene, type Spot } from './map-scene';
import type { OverviewLine, OverviewTrain } from './line-overview-view';

const INSET = 34;
const CLEAR = 75;

export type Course = {
  line: OverviewLine;
  from: Spot;
  to: Spot;
  length: number;
  along: Spot;
  flat: boolean;
};

export function courseOf(line: OverviewLine, from: Spot, to: Spot): Course {
  const length = Math.hypot(to.x - from.x, to.y - from.y);
  const along = { x: (to.x - from.x) / length, y: (to.y - from.y) / length };
  const flat = Math.abs(along.x) > Math.abs(along.y);
  return { line, from, to, length, along, flat };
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

type Area = Spot & { width: number; height: number };

export function plateWidth(train: OverviewTrain) {
  return train.label.length * 10 + (train.waiting ? 48 : 32);
}

function free(at: Spot, width: number, used: Area[], { box }: MapScene) {
  if (
    at.x - width / 2 < box.x ||
    at.x + width / 2 > box.x + box.width ||
    at.y < box.y + 18 ||
    at.y > box.y + box.height - 18
  )
    return false;
  return !used.some(
    (r) =>
      Math.abs(at.x - r.x) < (width + r.width) / 2 + 6 &&
      Math.abs(at.y - r.y) < (30 + r.height) / 2 + 6,
  );
}

function choose(
  course: Course,
  t: OverviewTrain,
  used: Area[],
  scene: MapScene,
) {
  const { length, flat } = course;
  const distance = INSET + t.fromHome * (length - 2 * INSET);
  const at = step(course, Math.min(length - CLEAR, Math.max(CLEAR, distance)));
  const width = plateWidth(t);
  const side = at.x > scene.box.x + scene.box.width / 2 ? -1 : 1;
  for (let n = 0; n < 8; n++) {
    for (const sign of [1, -1]) {
      const p = flat
        ? { x: at.x, y: at.y - sign * (36 + n * 38) }
        : {
            x: at.x + side * sign * (width / 2 + 34),
            y: at.y + (n % 2 ? 1 : -1) * Math.ceil(n / 2) * 38,
          };
      if (free(p, width, used, scene)) return p;
    }
  }
  return { x: at.x, y: at.y - 36 };
}

export function placePlates(courses: Course[], scene: MapScene) {
  const used: Area[] = scene.places.map((p) => ({
    x: p.x,
    y: p.y + 12,
    width: 130,
    height: 64,
  }));
  for (const l of scene.lines)
    used.push({ ...kilometerSpot(l), width: 54, height: 23 });
  const plates = new Map<OverviewTrain, Spot>();
  for (const course of courses)
    for (const t of course.line.trains)
      used.push({ ...pointOn(course, t.fromHome), width: 14, height: 14 });
  for (const course of courses)
    for (const t of course.line.trains) {
      const at = choose(course, t, used, scene);
      used.push({ ...at, width: plateWidth(t), height: 30 });
      plates.set(t, at);
    }
  return plates;
}

export function arrowOf(course: Course, { direction }: OverviewTrain) {
  const { along, flat } = course;
  const outbound = direction === 'outbound';
  if (flat) return along.x > 0 === outbound ? '▶' : '◀';
  return along.y > 0 === outbound ? '▼' : '▲';
}
