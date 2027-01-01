import { focusLife } from './life-focus';
import { vehiclePoses } from '../simulation/track';
import { paddocks } from '../levels/westhafen/fields';
import { quayWorld } from '../levels/quay';
import { COAL_PIVOTS } from '../levels/westhafen/stock-displays';
import { turnView } from './world-view-rotation';
import type { Camera } from './world-view-camera';
import type { WorldContext } from './world-view-types';

export function focusHarbour(ctx: WorldContext, camera: Camera, level: string) {
  if (
    /^umschlag-(vieh|schotter|schienen|kalkstein|kalk)(-gedreht)?$/.test(level)
  )
    return focusMaterials(ctx, camera, level);
  if (focusLife(ctx, camera, level)) return true;
  if (level.startsWith('weide-')) return focusPasture(ctx, camera, level);
  if (level.startsWith('hof-')) {
    const wagon = vehiclePoses(ctx.props.current.state)[0];
    if (!wagon) return false;
    const center = { x: wagon.x, y: wagon.y + 1 };
    camera.focus(center, Math.min(58, ctx.element.clientWidth / 20));
    turnView(ctx, camera, Math.PI + 0.24, center, 0.68);
    ctx.element.dataset.testLevel = level;
    return true;
  }
  return focusQuay(ctx, camera, level);
}
function focusQuay(ctx: WorldContext, camera: Camera, level: string) {
  const quay = ctx.network.quay;
  const dock = level.startsWith('betrieb-kaikran');
  if (!quay || (!dock && level !== 'betrieb-k2' && level !== 'betrieb-k3'))
    return false;
  const p = ctx.network.nodes.k2e.point;
  const center = dock
    ? quayWorld(quay, { x: quay.cranes[0] + 5, y: -10 })
    : { x: p.x + COAL_PIVOTS[1], y: p.y - 10 };
  camera.focus(
    center,
    Math.min(
      ctx.element.clientHeight / (dock ? 36 : 32),
      ctx.element.clientWidth / (dock ? 44 : 38),
    ),
  );
  turnView(ctx, camera, dock ? 0.35 - quay.angle : 0.78, center, 0.5);
  ctx.element.dataset.testLevel = level;
  return true;
}

function focusPasture(ctx: WorldContext, camera: Camera, level: string) {
  const horse = level === 'weide-pferde';
  const [x, y, w, d] = paddocks[horse ? 1 : 0];
  const center = {
    x: x + w * (horse ? 0.29 : 0.23),
    y: y + d * (horse ? 0.29 : 0.32),
  };
  camera.focus(center, Math.min(64, ctx.element.clientWidth / 16));
  turnView(ctx, camera, horse ? -0.6 : Math.PI / 4, center, 0.36);
  ctx.element.dataset.testLevel = level;
  return true;
}

function focusMaterials(ctx: WorldContext, camera: Camera, level: string) {
  const wagon = vehiclePoses(ctx.props.current.state)[0];
  if (!wagon) return false;
  const kind = level.split('-')[1];
  const rails = kind === 'schienen';
  const yard = kind === 'vieh';
  const center = {
    x: wagon.x + (yard ? 2.5 : rails || kind === 'kalk' ? 0 : 2.6),
    y: wagon.y + (yard ? -4.4 : 0.6),
  };
  const { clientWidth: w, clientHeight: h } = ctx.element;
  camera.focus(
    center,
    Math.min(64, w / (rails ? 23 : 19), h / (rails ? 18 : 15)),
    true,
  );
  turnView(
    ctx,
    camera,
    Math.PI - (yard ? -0.26 : rails ? 0.21 : 0.51),
    center,
    0.64,
  );
  ctx.element.dataset.testLevel = level;
  return true;
}
