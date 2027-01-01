import { depotJob } from './depot-life';
import { cartLocation } from './town-carriage';
import { farmAt } from './town-life';
import { vehiclePoses } from '../simulation/track';
import { turnView } from './world-view-rotation';
import type { Camera } from './world-view-camera';
import type { WorldContext } from './world-view-types';

const angles = {
  coal: -1.16,
  sand: -1.54,
  water: -0.65,
  deslag: Math.PI + 0.3,
};
export function focusLife(ctx: WorldContext, camera: Camera, level: string) {
  if (!level.startsWith('leben-')) return false;
  const s = ctx.props.current.state;
  const job = s.consists[0] && depotJob(s, s.consists[0]);
  const spots: Record<string, { x: number; y: number }> = {
    'leben-fuhrwerk': cartLocation(s.time + 1),
    'leben-hofarbeit': farmAt,
    'leben-hafenweg': { x: 468, y: 89 },
  };
  const at = spots[level] ?? job?.origin ?? vehiclePoses(s)[0];
  if (!at) return false;
  const angle = job ? angles[job.kind] - job.angle : Math.PI + 0.3;
  const cart = level === 'leben-fuhrwerk';
  const tilt = job?.kind === 'sand' ? 0.95 : 0.64;
  const span = spots[level] ? 23 : 15;
  camera.focus(at, Math.min(64, ctx.element.clientWidth / span), true);
  turnView(
    ctx,
    camera,
    cart ? Math.PI + 0.08 : spots[level] ? 0.08 : angle,
    at,
    cart ? 0.55 : spots[level] ? 1.12 : tilt,
  );
  ctx.element.dataset.testLevel = level;
  return true;
}
