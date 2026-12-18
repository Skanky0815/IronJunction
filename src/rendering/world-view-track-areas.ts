import { slagPitSpan } from '../simulation/slag-pit';
import type { Graphics } from './scene';
import type { Network } from '../shared/types';
import { railPoint as sample } from './track-projection';
import { pullOutZones, type PullOutSpan } from '../simulation/pull-out-zones';
import {
  localPullOutSpans,
  stationTrackSpans,
} from '../simulation/operating-track-spans';
import { serviceSpans } from '../simulation/service-spans';
import { TRACK_AREA_COLORS } from './track-area-colors';
import type { WorldContext } from './world-view-types';

const STEP = 2;

function drawSpan(g: Graphics, network: Network, span: PullOutSpan) {
  const geometry = network.edges[span.edgeId].geometry;
  for (let d = span.low; d <= span.high + 1e-6; d += STEP) {
    const p = sample(geometry, Math.min(d, span.high));
    if (d === span.low) g.moveTo(p.x, p.y);
    else g.lineTo(p.x, p.y);
  }
  const end = sample(geometry, span.high);
  g.lineTo(end.x, end.y);
}

function drawSpans(
  g: Graphics,
  network: Network,
  spans: PullOutSpan[],
  color: number,
  width = 8,
) {
  if (!spans.length) return;
  for (const span of spans) drawSpan(g, network, span);
  g.stroke({ color, width, alpha: 0.5 });
}

export function drawTrackAreas({ layers, network }: WorldContext) {
  const g = layers.trackAreas;
  drawSpans(
    g,
    network,
    stationTrackSpans(network),
    TRACK_AREA_COLORS.station,
    4,
  );
  const pullOuts = [
    ...pullOutZones(network).flatMap((zone) => zone.spans),
    ...localPullOutSpans(network),
  ];
  drawSpans(g, network, pullOuts, TRACK_AREA_COLORS.operation);
  const services = serviceSpans(network);
  const pit = slagPitSpan(network);
  if (pit) services.push(pit);
  drawSpans(g, network, services, TRACK_AREA_COLORS.service);
}
