import type { TrackRange } from './map-track-ranges';
import { SLEEPER } from './sleeper-model';

export type SleeperRun = TrackRange & { origin: number; spacing: number };

function freeRuns(length: number, occupied: TrackRange[]): SleeperRun[] {
  const blocks = [
    ...occupied,
    { low: length + SLEEPER.spacing / 2, high: length + SLEEPER.spacing / 2 },
  ].sort((a, b) => a.low - b.low);
  let end = -SLEEPER.spacing / 2;
  const runs: SleeperRun[] = [];
  for (const block of blocks) {
    if (block.low > end) {
      const intervals = Math.max(
        1,
        Math.round((block.low - end) / SLEEPER.spacing),
      );
      const spacing = (block.low - end) / intervals;
      if (intervals > 1)
        runs.push({
          low: Math.max(0, end + spacing / 2),
          high: Math.min(length, block.low - spacing / 2),
          origin: end + spacing / 2,
          spacing,
        });
    }
    end = Math.max(end, block.high);
  }
  return runs;
}

export function ordinarySleeperRuns(length: number, excluded: TrackRange[]) {
  const joints = Array.from(
    { length: Math.max(0, Math.floor((length - 1) / 15)) },
    (_, i) => (i + 1) * 15,
  ).filter((d) => !excluded.some((r) => d >= r.low - 1 && d <= r.high + 1));
  const half = (SLEEPER.width + SLEEPER.pairGap) / 2;
  const occupied = [
    ...excluded,
    ...joints.map((d) => ({
      low: d - half - SLEEPER.spacing / 2,
      high: d + half + SLEEPER.spacing / 2,
    })),
  ];
  return { runs: freeRuns(length, occupied), joints };
}
