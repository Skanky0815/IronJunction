import { Container } from './scene';
import { ModelLayer } from './model-layer';
import type { LoadingSite, Network } from '../shared/types';
import { sample } from '../simulation/geometry';
import { loadingZone, hasLoadingSite } from '../simulation/loading-zones';
import { gpuLift } from './gpu/gpu-routing';
import { paintAssemblyParts } from './modular/drawing';
import { bedHeight } from './tracks/track3d/track3d-bed-height';
import { zoneEdgeMarkParts, zoneMarkerParts } from './zone-marker-model';
import { GOODS_SHED } from './village-goods-shed';

export type ZoneMarkerStyle = 'stones' | 'ends' | 'edge' | 'none';
export const ZONE_MARKER_SPACING = 10;
export const ZONE_MARKER_OFFSET = 2.6;
const EDGE_INSET = 0.1;
export const ZONE_MARKER_SITES: LoadingSite[] = [
  'k1',
  'k1a',
  'f1',
  'f1a',
  'f2',
  'k2',
  'k3',
  'l1',
  'g4',
  'loading',
  'kwCoal',
  'kwRamp',
  'saw',
  'sawLogs',
  'mine',
  'goodsShed',
  'coal',
];
export const ZONE_MARKER_STYLES: Record<LoadingSite, ZoneMarkerStyle> = {
  k1: 'ends',
  k1a: 'ends',
  f1: 'ends',
  f1a: 'ends',
  f2: 'ends',
  l1: 'ends',
  k2: 'ends',
  k3: 'ends',
  g4: 'ends',
  loading: 'ends',
  kwCoal: 'ends',
  kwRamp: 'edge',
  saw: 'stones',
  sawLogs: 'stones',
  mine: 'ends',
  goodsShed: 'edge',
  coal: 'ends',
};

const ZONE_OFFSETS: Partial<Record<LoadingSite, number>> = { mine: 3.3 };

export const ZONE_EDGES: Partial<
  Record<LoadingSite, { offset: number; height: number }>
> = {
  kwRamp: { offset: 1.8, height: 1.6 },
  goodsShed: { offset: GOODS_SHED.trackGap, height: GOODS_SHED.floor },
};

export type ZoneMarkerPlacement = {
  site: LoadingSite;
  style: ZoneMarkerStyle;
  side: number;
  distance: number;
  x: number;
  y: number;
  angle: number;
};

export function zoneMarkerDistances(
  low: number,
  high: number,
  style: ZoneMarkerStyle,
) {
  if (style === 'none' || high <= low) return [];
  if (style === 'edge') return [low + EDGE_INSET, high - EDGE_INSET];
  if (style === 'ends') return [low, high];
  const distances: number[] = [];
  for (let d = low; d < high - 1; d += ZONE_MARKER_SPACING) distances.push(d);
  return [...distances, high];
}

function siteMarkers(
  network: Network,
  site: LoadingSite,
  style: ZoneMarkerStyle,
): ZoneMarkerPlacement[] {
  const zone = loadingZone(network, site),
    geometry = network.edges[site].geometry,
    side = zone.side || 1,
    edge = style === 'edge' ? ZONE_EDGES[site] : undefined,
    offset = side * (edge?.offset ?? ZONE_OFFSETS[site] ?? ZONE_MARKER_OFFSET);
  return zoneMarkerDistances(zone.low, zone.high, style).map((distance) => {
    const p = sample(geometry, distance);
    return {
      site,
      style,
      side,
      distance,
      x: p.x - Math.sin(p.angle) * offset,
      y: p.y + Math.cos(p.angle) * offset,
      angle: p.angle,
    };
  });
}

export function zoneMarkerPlacements(
  network: Network,
  styles: Partial<Record<LoadingSite, ZoneMarkerStyle>> = {},
) {
  return ZONE_MARKER_SITES.filter((site) =>
    hasLoadingSite(network, site),
  ).flatMap((site) =>
    siteMarkers(network, site, styles[site] ?? ZONE_MARKER_STYLES[site]),
  );
}

export function createZoneMarker(yaw = 0) {
  const root = new Container({ label: 'marker:zone' });
  const graphics = new ModelLayer();
  paintAssemblyParts(graphics, zoneMarkerParts(yaw), true, {}, true, false);
  root.addChild(graphics);
  return root;
}

function createEdgeMark(m: ZoneMarkerPlacement) {
  const root = new Container({ label: 'marker:zone-edge' });
  const graphics = new ModelLayer(),
    yaw = m.angle + (m.side < 0 ? Math.PI : 0);
  const height = ZONE_EDGES[m.site]?.height ?? 0;
  paintAssemblyParts(
    graphics,
    zoneEdgeMarkParts(yaw, height),
    true,
    {},
    true,
    false,
  );
  root.addChild(graphics);
  return root;
}

function placedMarker(network: Network, m: ZoneMarkerPlacement) {
  if (m.style === 'edge') return createEdgeMark(m);
  return gpuLift(bedHeight(network, m), () => createZoneMarker(m.angle));
}

export function createZoneMarkerArtwork(network: Network) {
  const root = new Container({
    label: 'zone-markers',
  });
  for (const m of zoneMarkerPlacements(network)) {
    const marker = placedMarker(network, m);
    marker.label = `marker:zone:${m.site}:${m.distance.toFixed(1)}`;
    marker.position.set(m.x, m.y);
    root.addChild(marker);
  }
  return root;
}
