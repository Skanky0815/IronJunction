import { coalCraneSites } from '../simulation/coal-sites';
import { tableCenter } from '../simulation/turntable';
import { focusLife } from './life-focus';
import { vehiclePoses } from '../simulation/track';
import { paddocks } from '../levels/westhafen/fields';
import { quayWorld } from '../levels/quay';
import { COAL_PIVOTS } from '../levels/westhafen/stock-displays';
import { setViewAngle } from './modular/assembly';
import { turnView } from './world-view-rotation';
import type { Camera } from './world-view-camera';
import type { WorldContext } from './world-view-types';

export function focusHarbour(ctx: WorldContext, camera: Camera, level: string) {
  if (level === 'westhafen-lokschuppen')
    return focusRoundhouse(ctx, camera, level);
  if (
    level === 'westhafen-lokleitung' ||
    level === 'e2e-westhafen-dreiwegeweiche'
  )
    return focusDepot(ctx, camera, level);
  if (
    /^umschlag-(petroleum|teer|vieh|rinder|pferde|schotter|schienen|profile|kalkstein|kalk)(-gedreht)?$/.test(
      level,
    )
  )
    return focusMaterials(ctx, camera, level);
  if (level === 'westhafen-kohleanlieferung')
    return focusCoaling(ctx, camera, level);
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
function focusRoundhouse(ctx: WorldContext, camera: Camera, level: string) {
  const { x, y } = tableCenter(ctx.network);
  const center = { x: x - 36, y };
  const { clientWidth, clientHeight } = ctx.element;
  camera.focus(center, Math.min(clientWidth / 39, clientHeight / 23));
  turnView(ctx, camera, Math.PI / 2, center, 0.44);
  ctx.element.dataset.testLevel = level;
  return true;
}
function focusCoaling(ctx: WorldContext, camera: Camera, level: string) {
  const [{ ground }] = coalCraneSites(ctx.network);
  const center = { x: ground.x + 2, y: ground.y + 2 };
  const { clientWidth, clientHeight } = ctx.element;
  camera.focus(center, Math.min(42, clientWidth / 29, clientHeight / 23));
  turnView(ctx, camera, Math.PI + 0.34, center, 0.78);
  ctx.element.dataset.testLevel = level;
  return true;
}
function focusDepot(ctx: WorldContext, camera: Camera, level: string) {
  const office = level === 'westhafen-lokleitung';
  const { x, y } = ctx.network.nodes[office ? 'bwe' : 'bws'].point;
  const center = office ? { x, y: y + 36 } : { x: x - 5, y };
  const { clientWidth: w, clientHeight: h } = ctx.element;
  camera.focus(
    center,
    office ? Math.min(w / 49, h / 33) : Math.min(42, w / 24, h / 15),
  );
  turnView(
    ctx,
    camera,
    office ? Math.PI - 0.21 : 0.16,
    center,
    office ? 0.44 : 1,
  );
  setViewAngle(camera.view.rotation, camera.view.elevation);
  ctx.element.dataset.testLevel = level;
  return true;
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

function transferView(level: string) {
  const kind = level.split('-')[1];
  if (kind === 'pferde')
    return [level.endsWith('-gedreht') ? 0 : -1, -5.1, 19, 18];
  if (kind === 'rinder' || kind === 'vieh') return [0.6, -4.2, 19, 15];
  if (kind === 'teer' || kind === 'petroleum') return [0.85, -2.05, 13, 11];
  if (kind === 'schotter' || kind === 'kalkstein') return [-3.1, -2.05, 19, 15];
  if (kind === 'kalk') return [-0.8, 0.6, 19, 19];
  return kind === 'profile' ? [0, 0.5, 20, 20] : [0, 0.65, 24, 21];
}
function focusMaterials(ctx: WorldContext, camera: Camera, level: string) {
  const wagon = vehiclePoses(ctx.props.current.state)[0];
  if (!wagon) return false;
  const [x, y, width, height] = transferView(level);
  const center = { x: wagon.x + x, y: wagon.y + y };
  const { clientWidth: w, clientHeight: h } = ctx.element;
  camera.focus(center, Math.min(64, w / width, h / height), true);
  turnView(
    ctx,
    camera,
    Math.PI + (level.split('-')[1] === 'kalk' ? -0.55 : 0.26),
    center,
    0.64,
  );
  ctx.element.dataset.testLevel = level;
  return true;
}
