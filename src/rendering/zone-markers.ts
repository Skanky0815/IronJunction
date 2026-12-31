import { Container } from './scene';
import { ModelLayer } from './model-layer';
import type { LoadingSite, Network } from '../shared/types';
import { sample } from '../simulation/geometry';
import type { loadingZone } from '../simulation/loading-zones';
import { gpuLift } from './gpu/gpu-routing';
import { paintAssemblyParts } from './modular/drawing';
import { bedHeight } from './tracks/track3d/track3d-bed-height';
import { zoneEdgeMarkParts, zoneMarkerParts } from './zone-marker-model';
import type { LoadingSection } from '../levels/loading';
import { heightAt } from '../simulation/track-height';
import { loadingLayout, markerStyle, rampHeight } from './loading-layout';

export type ZoneMarkerStyle = 'stones' | 'ends' | 'edge' | 'none';
export const ZONE_MARKER_SPACING = 10;
export const ZONE_MARKER_OFFSET = 2.6;
const EDGE_INSET = 0.1;
export type ZoneMarkerPlacement = {
  site: LoadingSite;
  style: ZoneMarkerStyle;
  side: number;
  distance: number;
  x: number;
  y: number;
  angle: number;
  height: number;
  base: number;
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
  section: LoadingSection,
  zone: ReturnType<typeof loadingZone>,
  style: ZoneMarkerStyle,
): ZoneMarkerPlacement[] {
  const geometry = network.edges[site].geometry,
    side = zone.side || 1,
    edge = style === 'edge' ? section.ramp : undefined,
    offset =
      side * (edge?.offset ?? section.markerOffset ?? ZONE_MARKER_OFFSET);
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
      height: edge ? rampHeight(edge) : 0,
      base: heightAt(geometry, distance),
    };
  });
}

export function zoneMarkerPlacements(
  network: Network,
  styles: Partial<Record<LoadingSite, ZoneMarkerStyle>> = {},
) {
  return loadingLayout(network).flatMap(({ site, section, zone }) =>
    siteMarkers(
      network,
      site,
      section,
      zone,
      styles[site] ?? markerStyle(section),
    ),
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
  const height = m.height;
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
  if (m.style === 'edge') return gpuLift(m.base, () => createEdgeMark(m));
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
