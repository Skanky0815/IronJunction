import { journeyMarkerRadius } from './map-markers';
import { railPoint as sample } from './track-projection';
import { journeyTargetForSelection } from '../simulation/journey-target';
import type { FrameDraw } from './world-view-overlays';

const TARGET_COLOR = 0xd8a637;
const TARGET_RIM = 0x5c482a;

export function drawJourneyTarget({ g, s, props, scale, element }: FrameDraw) {
  const vehicleId =
    props.selection?.kind === 'vehicle' ? props.selection.id : null;
  const target = journeyTargetForSelection(s, vehicleId);
  element.dataset.journeyTarget = target
    ? `${target.edgeId}:${target.distance.toFixed(1)}`
    : '';
  element.dataset.journeyTargetKind = target?.kind ?? '';
  element.dataset.journeyTargetsVisible = String(props.showJourneyTargets);
  element.dataset.journeyTargetHighlighted = String(
    !!target && props.showJourneyTargets,
  );
  if (!target || !props.showJourneyTargets) return;
  const p = sample(s.network.edges[target.edgeId].geometry, target.distance);
  const radius = journeyMarkerRadius(scale);
  drawHalo(g, p, radius, scale);
  drawFlag(g, p, radius, scale);
}

function drawHalo(
  g: FrameDraw['g'],
  p: { x: number; y: number },
  radius: number,
  scale: number,
) {
  g.circle(p.x, p.y, radius)
    .fill({ color: TARGET_COLOR, alpha: 0.2 })
    .stroke({ color: TARGET_COLOR, width: 1.25 / scale });
  g.circle(p.x, p.y, radius + 1.5 / scale).stroke({
    color: TARGET_RIM,
    width: 1 / scale,
    alpha: 0.7,
  });
  g.moveTo(p.x - 3 / scale, p.y)
    .lineTo(p.x + 3 / scale, p.y)
    .moveTo(p.x, p.y - 3 / scale)
    .lineTo(p.x, p.y + 3 / scale)
    .stroke({ color: TARGET_RIM, width: 1 / scale });
}

function drawFlag(
  g: FrameDraw['g'],
  p: { x: number; y: number },
  radius: number,
  scale: number,
) {
  const top = p.y - radius - 6 / scale,
    width = 4 / scale,
    height = 3 / scale;
  g.moveTo(p.x, p.y - radius)
    .lineTo(p.x, top)
    .stroke({ color: TARGET_RIM, width: 1.2 / scale });
  g.poly([p.x, top, p.x + width, top + height / 2, p.x, top + height]).fill(
    TARGET_COLOR,
  );
}
