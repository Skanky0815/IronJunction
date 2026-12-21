import type { Network, Point } from '../../shared/types';
import { networkLevel, type LevelData } from '../../levels/catalog';
import { sample } from '../../simulation/geometry';
import { industryView } from '../../rendering/industry-focus';
import { interlockingFocusPoint } from '../../rendering/interlocking-building-placement';

export type JumpTarget = {
  id: string;
  label: string;
  key?: string;
  hidden?: boolean;
};

export function levelTargets(level: LevelData): JumpTarget[] {
  const { boxes, blocks = [], keys, depotSite } = level.camera;
  const sites = level.sites.filter((s) => !s.external);
  const industryTarget = (site: LevelData['sites'][number]) => ({
    id: site.id,
    label:
      level.station.navigation?.jumps?.find((j) => j.id === site.id)?.label ??
      site.name.split(' · ')[0],
    key: keys[site.id],
  });
  return [
    { id: 'station', label: 'Bahnhof', key: '1' },
    ...boxes.map((id) => ({ id, label: 'Stellwerk ' + id, key: keys[id] })),
    ...sites.filter((s) => s.id === depotSite).map(industryTarget),
    ...blocks.map((id) => ({
      id,
      label: 'Blockstelle ' + id,
      key: keys[id],
      hidden: true,
    })),
    ...sites.filter((s) => s.id !== depotSite).map(industryTarget),
  ];
}

const STATION_SCALE = 2.5;
const PLACE_SCALE = 6;

function stationPoint(network: Network): Point | null {
  const ids = network.stations?.[0]?.trackIds ?? [];
  const ends = ids
    .filter((id) => network.edges[id])
    .flatMap((id) => {
      const g = network.edges[id].geometry;
      return [sample(g, 0), sample(g, g.length)];
    });
  if (!ends.length) return null;
  const xs = ends.map((p) => p.x),
    ys = ends.map((p) => p.y);
  return {
    x: (Math.min(...xs) + Math.max(...xs)) / 2,
    y: (Math.min(...ys) + Math.max(...ys)) / 2,
  };
}

function boxPoint(network: Network, id: string): Point | null {
  const box = network.interlockings.find((b) => b.id === id);
  if (!box) return null;
  return interlockingFocusPoint(network, box);
}

export function jumpView(network: Network, id: string) {
  const level = networkLevel(network);
  if (!level) return null;
  if (id === 'station') {
    if (level.camera.overview) return level.camera.overview;
    const point = stationPoint(network);
    return point && { point, scale: STATION_SCALE };
  }
  if (level.camera.boxes.includes(id) || level.camera.blocks?.includes(id)) {
    const point = boxPoint(network, id);
    return point && { point, scale: PLACE_SCALE };
  }
  const site = level.sites.find((s) => s.id === id && !s.external);
  if (!site) return null;
  return industryView(network, site.id);
}
export function modalOpen() {
  return (
    typeof document !== 'undefined' &&
    !!document.querySelector('[aria-modal="true"]')
  );
}
