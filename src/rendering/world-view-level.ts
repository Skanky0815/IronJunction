import { focusHarbour } from './harbour-focus';
import { focusExchange } from './world-view-platform';
import { quarryBuilding } from './quarry-placement';
import { objectSite } from './object-placement';
import { workplaces } from './work-life';
import { boardCraneOrder } from '../simulation/point-loading';
import { setViewAngle } from './modular/assembly';
import { handSwitchHandles } from './hand-switch-hit';
import { lanternBase } from './track-projection';
import { switchLanternPlacement } from './switch-lantern-placement';
import { EAST_ARCH } from '../levels/westhafen/landmarks';
import { tableCenter } from '../simulation/turntable';
import { natureScenes, natureView } from '../test-levels/nature-scenes';
import { isQuarry } from '../simulation/industries';
import { turnView } from './world-view-rotation';
import { focusTownStreet } from './world-view-town-street';
import type { VehiclePose } from './vehicle-layout';
import { vehiclePoses } from '../simulation/track';
import { requestedTestLevel } from '../test-levels/requested';
import type { Camera } from './world-view-camera';
import type { WorldContext } from './world-view-types';

export const runningGearLevel = () => requestedTestLevel() === 'e2e-triebwerke';

function focusRunningGear(
  ctx: WorldContext,
  camera: Camera,
  poses: VehiclePose[],
) {
  const tracks = [...poses].sort((a, b) => a.y - b.y);
  const target = tracks[Math.floor((tracks.length * 2) / 3)];
  const span = tracks[tracks.length - 1].y - tracks[0].y;
  const scale = Math.min(
    28,
    (ctx.element.clientWidth - 48) / 26,
    (ctx.element.clientHeight - 60) / (span * camera.view.squash + 7),
  );
  camera.focus(target, scale);
  camera.follow.set(target.id);
}

export function focusTestLevel(ctx: WorldContext, camera: Camera) {
  const level = requestedTestLevel();
  if (!level) return false;
  if (focusBusiness(ctx, camera, level) || focusTownStreet(ctx, camera))
    return true;
  const poses = vehiclePoses(ctx.props.current.state).filter(
    (p) => !p.offstage,
  );
  if (
    (level.split(':')[0] === 'ladepruefung' ||
      level === 'bretter-beladen' ||
      level === 'hoerprobe-schotterwerk') &&
    focusQuarryReview(ctx, camera, poses)
  )
    return true;
  if (focusExchange(ctx, camera, poses, level)) return true;
  if (focusHearing(ctx, camera, poses, level)) return true;
  if (poses.length && localLocoLevel(level)) {
    focusPtl(ctx, camera, poses, level);
  } else if (runningGearLevel() && poses.length)
    focusRunningGear(ctx, camera, poses);
  else if (ctx.props.current.state.consists.length === 1) {
    const x = poses.reduce((sum, p) => sum + p.x, 0) / poses.length,
      y = poses.reduce((sum, p) => sum + p.y, 0) / poses.length;
    if (level === 'bay-lokal') focusLocalTrain(ctx, camera, { x, y });
    else camera.focus({ x, y }, levelZoom(ctx, poses, x, y));
  } else camera.fit();
  ctx.element.dataset.testLevel = level;
  return true;
}

function focusQuarryReview(
  ctx: WorldContext,
  camera: Camera,
  poses: VehiclePose[],
) {
  const { state } = ctx.props.current;
  const order = state.orders.find(
    (o) => isQuarry(state, o.site) || boardCraneOrder(state, o),
  );
  const wagon = poses.find((pose) => pose.id === order?.vehicleId);
  if (!wagon) return false;
  const scale = Math.min(20, (ctx.element.clientWidth - 35) / 30);
  camera.focus(wagon, scale);
  turnView(ctx, camera, Math.PI / 10, wagon, Math.PI / 7);
  ctx.element.dataset.testLevel = requestedTestLevel()!;
  return true;
}

function levelZoom(
  ctx: WorldContext,
  poses: VehiclePose[],
  x: number,
  y: number,
) {
  const span =
    20 + 2 * Math.max(...poses.map((p) => Math.hypot(p.x - x, p.y - y)));
  if (poses.length <= 10 && span <= 60)
    return Math.min(16, (ctx.element.clientWidth - 35) / 40);
  return Math.min(
    16,
    (ctx.element.clientWidth - 50) / span,
    (ctx.element.clientHeight - 80) / span,
  );
}

const isLargeTenderLevel = (level: string) =>
  level === 's102' ||
  level === 's5el' ||
  level === 's101el' ||
  level === 's101b' ||
  level === 'p8-oldenburg' ||
  level === 'p8-mecklenburg' ||
  level === 'p31m' ||
  level === 'p2m' ||
  level === 'g3-mecklenburg' ||
  level === 'g81-mecklenburg' ||
  /^g(?:3|81|10|121?)-elsass$/.test(level) ||
  level.startsWith('xviiih') ||
  level === 'bay-p35n' ||
  /^bay-(g34h|g55)/.test(level);
function localLocoWidth(level: string) {
  if (/^(g83|g82|g73|g72|g71|g80|g9)/.test(level)) return 20;
  if (/^t(9|12)el-vergleich/.test(level)) return 30;
  if (level.startsWith('t20') || level === 't18el' || /^s[34]el$/.test(level))
    return 18;
  if (isLargeTenderLevel(level)) return 23;
  if (
    level.startsWith('t16') ||
    level.startsWith('t15') ||
    level.startsWith('t14') ||
    level.startsWith('t10') ||
    level.startsWith('t8') ||
    level.startsWith('t7') ||
    level.startsWith('t6') ||
    level.startsWith('t52') ||
    level.startsWith('t51') ||
    level.startsWith('t91')
  )
    return 15;
  if (level.startsWith('vib')) return 15;
  if (level.startsWith('wt5')) return 15;
  if (level === 'bay-gt44') return 21;
  if (level.startsWith('sax-itv')) return 14;
  return 10;
}

function focusPtl(
  ctx: WorldContext,
  camera: Camera,
  poses: VehiclePose[],
  level: string,
) {
  const target = poses.find((v) => localIds.includes(v.id)) ?? poses[0];
  if (level.startsWith('t0') && poses.length === 2)
    return focusOmnibus(ctx, camera, poses);
  const rear =
    level.endsWith('-hinten') ||
    new URLSearchParams(location.search).has('heck');
  const drive = level.startsWith('bay-gt44-fahrt');
  const width = drive ? 26 : localLocoWidth(level);
  camera.focus(target, Math.min(48, (ctx.element.clientWidth - 40) / width));
  turnView(
    ctx,
    camera,
    (rear ? Math.PI + 0.65 : 0.65) - target.angle,
    target,
    0.32,
  );
  if (drive || level.startsWith('bay-dii') || isLargeTenderLevel(level))
    camera.follow.set(target.id);
}

function focusLocalTrain(
  ctx: WorldContext,
  camera: Camera,
  target: { x: number; y: number },
) {
  const rear = new URLSearchParams(location.search).has('heck');
  camera.focus(target, Math.min(40, (ctx.element.clientWidth - 48) / 36));
  turnView(ctx, camera, (rear ? Math.PI : 0) + 0.105, target, 0.28);
}

function localLocoLevel(level: string) {
  if (
    /^(g83|g82|g73|g72|g71|g80|g9|t0|(?:t[123]|t9el|t12el|sivt|svt|xiht|t4[123m])(?:-|$)|t20)/.test(
      level,
    )
  )
    return true;
  return (
    /^s[34]el$/.test(level) ||
    level === 't18el' ||
    /^t(16|15|14|10|8|7|6|52|51|91)/.test(level) ||
    level.startsWith('vib') ||
    level.startsWith('wt5') ||
    level.startsWith('sax-itv') ||
    level.startsWith('e2e-ptl') ||
    level === 'ptl-vorn' ||
    level === 'ptl-hinten' ||
    isLargeTenderLevel(level) ||
    level.startsWith('bay-gt44') ||
    level === 'bay-dxi' ||
    level.startsWith('bay-dii') ||
    level === 'bay-r33'
  );
}

function focusHandSwitch(ctx: WorldContext, camera: Camera) {
  const sw = ctx.network.switches[0];
  const p = switchLanternPlacement(ctx.network, sw);
  setViewAngle(-Math.PI / 2, 0.72);
  const base = lanternBase(ctx.network, sw);
  const { pivot } = handSwitchHandles(p.side, 0, p.yaw, p.handSide);
  const center = { x: base.x + pivot.x, y: base.y + pivot.y };
  camera.focus(center, 48);
  turnView(ctx, camera, -Math.PI / 2, center, 0.72);
}

function focusHearing(
  ctx: WorldContext,
  camera: Camera,
  poses: VehiclePose[],
  level: string,
) {
  const scene = natureScenes.find((x) => x.id === level);
  const view = scene && natureView(ctx.network, scene.view);
  const coach =
    level === 'hoerprobe-bahnsteig' &&
    poses.find((p) => p.id === 'personenwagen-2');
  if (level === 'hoerprobe-strecke-bruecke') camera.focus(EAST_ARCH, 5);
  else if (level === 'hoerprobe-strecke-handweiche')
    focusHandSwitch(ctx, camera);
  else if (level === 'hoerprobe-strecke-weiche')
    camera.focus({ x: 161, y: 0 }, 9);
  else if (level === 'hoerprobe-strecke-schranke')
    camera.focus({ x: 155, y: 0 }, 15);
  else if (level === 'hoerprobe-strecke-herzstueck')
    camera.focus(ctx.network.turnouts[0].frog, 15);
  else if (level === 'hoerprobe-bw-drehscheibe')
    camera.focus(tableCenter(ctx.network), 14);
  else if (level === 'hoerprobe-kuppeln' && poses.length)
    camera.focus(poses[0], 24);
  else if (view) camera.focus(view, view.zoom);
  else if (coach) camera.focus(coach, 15);
  else return false;
  ctx.element.dataset.testLevel = level;
  return true;
}

const localIds = [
  'g72-4112',
  'g72-4113',
  'g73-4113',
  'g73-4114',
  'g82-5354',
  'g82-5355',
  'g83-5901',
  'g83-5902',
  'g71-4419',
  'g71-4420',
  'g9-4117',
  'g9-4118',
  'g80-4114',
  'g80-4115',
  't3-6101',
  't9el-7051',
  't9el-7052',
  't12el-7716',
  't12el-7717',
  't4m-714',
  't4m-715',
  'sivt-1767',
  'sivt-1768',
  'svt-616',
  'svt-617',
  'xiht-2001',
  'xiht-2002',
  't43-6401',
  't43-6402',
  't42-6501',
  't42-6502',
  't41-6411',
  't41-6412',
  't2-1504',
  't2-1505',
  't1-810',
  't1-811',
  't0-6001',
  't0-6002',
  't20-77 002',
  't20-77 003',
  't16-8115',
  't16-8116',
  't15-8004',
  't15-8005',
  't141-8930',
  't141-8931',
  't14-8504',
  't14-8505',
  't14el-8521',
  't14el-8522',
  't10-6213',
  't8-6210',
  't10-6214',
  't8-6211',
  't7-6209',
  't6-2201',
  't7-6210',
  't6-2202',
  't52-6207',
  't52-6209',
  't51o-185',
  't51o-186',
  't51-6206',
  't51-6208',
  't91-test',
  'vib-279',
  'wt5-1205',
  'dii-2419',
  'xviiih-201',
  'bay55-5801',
  'g34h-7055',
  'p35n-3801',
  'itv-1',
  'r33-4701',
  'ptl-4529',
  'dxi-2021',
];

function focusOmnibus(
  ctx: WorldContext,
  camera: Camera,
  [loco, coach]: VehiclePose[],
) {
  const center = {
    x: loco.x * 0.4 + coach.x * 0.6,
    y: loco.y * 0.4 + coach.y * 0.6,
  };
  const heading = Math.atan2(loco.y - coach.y, loco.x - coach.x);
  const rear = new URLSearchParams(location.search).has('heck');
  camera.focus(center, Math.min(48, (ctx.element.clientWidth - 70) / 18));
  turnView(ctx, camera, (rear ? Math.PI : 0) + 0.34 - heading, center, 0.255);
}

function focusYard(ctx: WorldContext, camera: Camera, level: string) {
  const quarry = level === 'werkhof-schotter';
  const site = quarry
    ? quarryBuilding(ctx.network)
    : objectSite(ctx.network, 'sawmill');
  if (!site) return false;
  const center = { x: site.x, y: site.y - (quarry ? 10 : 0) };
  camera.focus(
    center,
    Math.min(
      ctx.element.clientWidth / (quarry ? 74 : 88),
      ctx.element.clientHeight / 42,
    ),
  );
  turnView(ctx, camera, 0.22, center, 0.58);
  ctx.element.dataset.testLevel = level;
  return true;
}

const businessAngles: Record<string, number> = {
  sackkarre: 0.25,
  holzplatz: 0.86,
  holzruecken: 0.62,
  kohlehandel: Math.PI + 0.3,
  rundholz: 0.76,
  fisch: 1.65,
  holz: 0.08,
  kohle: Math.PI + 0.28,
  ladehof: -0.24,
};
function focusBusiness(ctx: WorldContext, camera: Camera, level: string) {
  if (focusHarbour(ctx, camera, level)) return true;
  if (level.startsWith('werkhof-')) return focusYard(ctx, camera, level);
  if (!level.startsWith('betrieb-')) return false;
  const place = workplaces(ctx.network).find(
    (p) => p.key === level.split('-')[1],
  );
  if (!place) return false;
  const width = place.radius === 19 ? 39 : 24;
  camera.focus(place.focus, Math.min(46, ctx.element.clientWidth / width));
  const angle = businessAngles[place.key] ?? 0.21;
  const low = ['holz', 'kartoffeln'].includes(place.key);
  turnView(
    ctx,
    camera,
    angle - place.anchor.angle,
    place.focus,
    place.key === 'kartoffelkarre' ? 0.41 : low ? 0.31 : 0.52,
  );
  ctx.element.dataset.testLevel = level;
  return true;
}
