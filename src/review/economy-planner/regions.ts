import type { Analysis } from './analysis';
import { bordersOf } from './borders';
import type { Draft, Point, Region } from './model';
import type { GoodsLoad, SectionLoad, StationLoad } from './traffic';
import { rounded } from './model';

export type SceneNode = Point & {
  id: string;
  name: string;
  load?: StationLoad;
  region?: Region;
  border?: boolean;
};
export type Scene = {
  nodes: SceneNode[];
  sections: SectionLoad[];
  nodeOf: (station: string) => string;
};

export function regionAt(draft: Draft, station: string) {
  return draft.regions?.find((r) => r.stations.includes(station));
}

function overview(
  draft: Draft,
  stations: StationLoad[],
  sections: SectionLoad[],
): Scene {
  const hubs = new Map(
    draft.regions?.flatMap((r) => r.stations.map((s) => [s, r.hub])),
  );
  const nodeOf = (station: string) => hubs.get(station) ?? station;
  const free = stations.filter((s) => !hubs.has(s.station.id));
  return {
    nodes: [
      ...(draft.regions ?? []).map((region) => ({
        id: region.hub,
        name: region.name,
        region,
        ...region.at,
      })),
      ...free.map((load) => ({ ...load.station, load })),
    ],
    sections: sections.filter((s) => nodeOf(s.line.a) !== nodeOf(s.line.b)),
    nodeOf,
  };
}

function inside(
  draft: Draft,
  region: Region,
  stations: StationLoad[],
  sections: SectionLoad[],
): Scene {
  const own = new Set(region.stations);
  const loads = stations.filter((s) => own.has(s.station.id));
  const shown = sections.filter((s) => own.has(s.line.a) || own.has(s.line.b));
  const nodes = loads.map((load) => ({ ...load.station, load }));
  return {
    nodes: [...nodes, ...bordersOf(draft, region, loads, shown)],
    sections: shown,
    nodeOf: (id) => (own.has(id) ? id : (regionAt(draft, id)?.hub ?? id)),
  };
}

export function sceneOf(
  draft: Draft,
  open: string | null,
  stations: StationLoad[],
  sections: SectionLoad[],
): Scene {
  const region = draft.regions?.find((r) => r.hub === open);
  return region
    ? inside(draft, region, stations, sections)
    : overview(draft, stations, sections);
}

export function regionExports({ flows }: Analysis, region: Region) {
  const own = new Set(region.stations);
  const goods = new Map<string, GoodsLoad>();
  for (const f of flows) {
    if (!own.has(f.from.station) || own.has(f.to.station)) continue;
    if (f.assigned <= 0) continue;
    const { commodity, assigned, wagons } = f;
    const known = goods.get(commodity);
    goods.set(commodity, {
      commodity,
      tonnes: rounded(assigned + (known?.tonnes ?? 0)),
      wagons: wagons + (known?.wagons ?? 0),
    });
  }
  return [...goods.values()].sort((a, b) => b.tonnes - a.tonnes);
}
