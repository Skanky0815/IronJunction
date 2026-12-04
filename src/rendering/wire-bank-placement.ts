import type { Point } from '../shared/types';
import { point } from './modular/assembly';

export function wireBankSites(
  source: Point,
  lane: number,
  directions: number[],
  tracks: Point[][],
) {
  const counts = new Map<number, number>();
  const sites = directions.map((direction) => {
    const slot = counts.get(direction) ?? 0;
    counts.set(direction, slot + 1);
    return point(source.x + direction * 12, lane + 3.8 + slot * 1.4);
  });
  let shift = 0;
  for (let i = 0; i < 32; i++) {
    const blocked = sites.some((site) =>
      tracks.some((track) =>
        track.some(
          (p) =>
            Math.abs(p.x - site.x) < 3.5 &&
            Math.abs(p.y - site.y - shift) < 2.5,
        ),
      ),
    );
    if (!blocked) break;
    shift += 0.5;
  }
  return sites.map((site) => point(site.x, site.y + shift));
}
