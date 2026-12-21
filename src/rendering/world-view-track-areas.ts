import { networkLevel } from '../levels/catalog';
import { portalNodeId } from '../simulation/portals';
import { nodeHeight } from '../simulation/track-height';
import { loadingZone } from '../simulation/loading-zones';
import { loadingLayout } from './loading-layout';
import { RAIL_LEVEL } from './track-style';
import { liftedGround } from './camera-transform';
import { memoByNetwork } from './tracks/track3d/track3d-network-memo';
import { slagPitSpans } from '../simulation/slag-pit';
import type { Graphics } from './scene';
import type { Network } from '../shared/types';
import { railAnchor } from './track-projection';
import { pullOutZones, type PullOutSpan } from '../simulation/pull-out-zones';
import {
  localPullOutSpans,
  stationTrackSpans,
} from '../simulation/operating-track-spans';
import { serviceSpans } from '../simulation/service-spans';
import { TRACK_AREA_COLORS } from './track-area-colors';
import type { CameraView, WorldContext } from './world-view-types';

const angles = new WeakMap<WorldContext, CameraView>();

export function trackEndPoints(n: Network) {
  const excluded = new Set(networkLevel(n)?.map.markings?.openEnds);
  for (const portal of n.portals) excluded.add(portalNodeId(n, portal));
  for (const sw of n.switches) excluded.add(sw.nodeId);
  for (const m of n.stopMarkers ?? []) {
    if (m.kind !== 'bufferStop') continue;
    const e = n.edges[m.position.edgeId];
    excluded.add(m.position.direction === 1 ? e.to : e.from);
  }
  const degree = new Map<string, number>();
  for (const e of Object.values(n.edges))
    for (const id of [e.from, e.to]) degree.set(id, (degree.get(id) ?? 0) + 1);
  return Object.values(n.nodes)
    .filter((node) => degree.get(node.id) === 1 && !excluded.has(node.id))
    .map((node) => ({ ...node.point, z: nodeHeight(n, node.id) + RAIL_LEVEL }));
}

export function spanPoints(network: Network, span: PullOutSpan) {
  const g = network.edges[span.edgeId].geometry;
  const steps = Math.max(1, Math.ceil((span.high - span.low) / 2));
  return Array.from({ length: steps + 1 }, (_, i) =>
    railAnchor(g, span.low + ((span.high - span.low) * i) / steps),
  );
}

const markings = memoByNetwork((n: Network) => {
  const services = serviceSpans(n);
  services.push(...slagPitSpans(n));
  const zones = loadingLayout(n).map(({ site }) => ({
    ...loadingZone(n, site),
    edgeId: site,
  }));
  const operation = [
    ...pullOutZones(n).flatMap((zone) => zone.spans),
    ...localPullOutSpans(n),
  ];
  const paths = (spans: PullOutSpan[]) =>
    spans.map((span) => spanPoints(n, span));
  return {
    zones: paths(zones),
    station: paths(stationTrackSpans(n)),
    operation: paths(operation),
    service: paths(services),
    ends: trackEndPoints(n),
  };
});

function drawSpans(
  g: Graphics,
  view: CameraView,
  paths: ReturnType<typeof spanPoints>[],
  color: number,
  width = 8,
  alpha = 0.5,
) {
  if (!paths.length) return;
  for (const path of paths)
    path.forEach((point, i) => {
      const p = liftedGround(view, point);
      if (!i) g.moveTo(p.x, p.y);
      else g.lineTo(p.x, p.y);
    });
  g.stroke({ color, width, alpha });
}

export function drawTrackAreas(ctx: WorldContext, view: CameraView) {
  const last = angles.get(ctx);
  if (
    last &&
    last.rotation === view.rotation &&
    last.elevation === view.elevation
  )
    return;
  angles.set(ctx, { ...view });
  const { trackAreas: g, zones, trackEnds } = ctx.layers;
  const m = markings(ctx.network);
  g.clear();
  zones.clear();
  trackEnds.clear();
  drawSpans(zones, view, m.zones, TRACK_AREA_COLORS.connection, 8, 0.6);
  drawSpans(g, view, m.station, TRACK_AREA_COLORS.station, 4);
  drawSpans(g, view, m.operation, TRACK_AREA_COLORS.operation);
  drawSpans(g, view, m.service, TRACK_AREA_COLORS.service);
  for (const end of m.ends) {
    const p = liftedGround(view, end);
    trackEnds.rect(p.x - 2, p.y - 6, 4, 12).fill(0x6a4c39);
  }
}
