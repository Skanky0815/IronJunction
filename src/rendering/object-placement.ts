import type { LoaderSite } from './westhafen-grab';
import type { Network } from '../shared/types';
import { networkLevel, facilities } from '../levels/catalog';
import type { Location, LevelObject } from '../levels/objects';
import { quayWorld } from '../levels/quay';

export function resolveLocation(n: Network, site: Location) {
  const { x, y, origin = 'world', angle = 0, z = 0 } = site;
  if (origin === 'world') return { x, y, angle, z };
  if (typeof origin === 'object') {
    const p = n.nodes[origin.node]?.point;
    return p && { x: p.x + x, y: p.y + y, angle, z };
  }
  const q = n.quay;
  if (!q) return;
  const north = origin === 'northQuay';
  const p = quayWorld(
    q,
    north ? { x: -y, y: x } : { x: origin === 'quayEnd' ? q.length + x : x, y },
  );
  return { ...p, angle: angle + q.angle + (north ? Math.PI / 2 : 0), z };
}

export type BuildingSite = { x: number; y: number; angle: number; z: number };
export function levelObjects(n: Network): readonly LevelObject[] {
  return facilities(n)?.objects ?? [];
}
export function objectSite(
  n: Network,
  kind: Extract<LevelObject, { site: Location }>['kind'],
  building?: string,
) {
  const matches = levelObjects(n).filter(
    (o): o is Extract<LevelObject, { site: Location }> =>
      o.kind === kind &&
      (building === undefined || ('building' in o && o.building === building)),
  );
  if (matches.length !== 1 && (kind === 'sawmill' || kind === 'goodsShed'))
    return;
  const [obj] = matches;
  if (!obj || !('site' in obj)) return;
  return resolveLocation(n, obj.site);
}

export function loaderSite(
  n: Network,
  obj: Extract<LevelObject, { kind: 'structure' }>,
  p: Omit<LoaderSite, 'kind' | 'source'>,
): LoaderSite | undefined {
  const kind = obj.variant;
  if (kind !== 'coalFrame' && kind !== 'conveyor') return;
  const matches = networkLevel(n)?.stockDisplays.filter(
    (d) => d.id === obj.stockDisplay,
  );
  if (matches?.length !== 1) return;
  const display = matches[0];
  if (display.model !== 'piles' || display.material !== 'coal') return;
  return { ...p, kind, source: display.sources[0] };
}
