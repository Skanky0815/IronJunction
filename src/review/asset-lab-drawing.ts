import { drawLabSml } from './asset-lab-sml';
import { drawLabG81 } from './asset-lab-g81';
import { drawLabT11 } from './asset-lab-t11';
import { drawModularAnchors } from './asset-lab-modular-anchors';
import { drawLabT3 } from './asset-lab-t3';
import { drawLabPw3 } from './asset-lab-pw3';
import { placeLabInfrastructure } from './asset-lab-infrastructure';
import { drawLabBed } from './asset-lab-bed';
import { drawLabCompartmentCoach } from './asset-lab-compartment-coach';
import { drawDepthLegacy } from './asset-lab-wagon-depth-legacy';
import { drawLabOmk } from './asset-lab-omk-drawing';
import { omkSetup, omkCaption } from './asset-lab-omk';
import { drawLabG10 } from './asset-lab-g10-drawing';
import {
  drawLabOverhead,
  isOverheadSilo,
  overheadVehicle,
} from './asset-lab-overhead';
import { markTurnoutAnchors } from './asset-lab-turnout-anchors';
import {
  prepareNatureCache,
  restoreNature,
  retainNature,
  publishNatureCache,
} from './asset-lab-nature-cache';
import { bannerSetup, drawBannerTitle } from './asset-lab-banner';
import { waterGround } from '../rendering/ground-fringe';
import { clearLabLayers } from './asset-lab-cleanup';
import type { MaterialPalette } from '../rendering/coal-materials';
import { drawLabCoal } from './asset-lab-coal';
import { coalFillingAnchors } from '../shared/coal-service-anchors';
import { objectPreview } from './asset-lab-preview-model';
import { drawFallbackVehicle } from '../rendering/world-view-vehicle-fallback';
import { drawLabObject } from './asset-lab-objects';
import {
  definition,
  isWaterCrane,
  isRailVehicle,
  labVehicle,
} from './asset-lab-catalogue';
import {
  addSceneryArtwork,
  loadSceneryArtwork,
} from '../rendering/scenery-art';
import { drawRigidG81 } from '../rendering/vehicle-part-art';
import { waterFillingAnchors } from '../rendering/vehicle-service-anchors';
import { Application, Container, Graphics, Text } from 'pixi.js';
import type { LabAsset, LabState } from './asset-lab-state';
import { coalSetup, LABELS, localTarget } from './asset-lab-state';
import { craneTimeline } from '../rendering/water-crane-state';
import type { CraneFrame } from '../rendering/water-crane-state';
import {
  CRANE_REACH,
  CRANE_OVERHEAD_PARTS,
} from '../rendering/water-crane-model';
import {
  craneParts,
  paintCraneParts,
  paintCraneWater,
} from '../rendering/water-crane-drawing';
import { assemblyAnchor, project } from '../rendering/modular/assembly';
import { drawVehicleArtwork } from '../rendering/vehicle-art';
import type { VehicleArtwork } from '../rendering/vehicle-art';
import { uprightArtworkTransform } from '../rendering/vehicle-art-layout';
export const assetVehicle = labVehicle;
export type LabView = {
  app: Application;
  world: Container;
  bed: Graphics;
  bedding: Container;
  channels: Container;
  below: Container;
  cars: Container;
  above: Container;
  marks: Container;
  art: VehicleArtwork | null;
  scenery: Awaited<ReturnType<typeof loadSceneryArtwork>>;
  hits: Map<string, Container>;
  coalMaterials: MaterialPalette;
  platformMaterials: MaterialPalette;
};
export function labCraneFrame(a: LabAsset, state: LabState): CraneFrame {
  const rest: CraneFrame = {
    phase: 'rest',
    angle: a.angle,
    engagement: 0,
    target: null,
    water: false,
  };
  const preview = objectPreview(state, a);
  if (preview.elapsed === null) return rest;
  const cars = craneVehicles(a, state);
  if (!cars[0]) return { ...rest, phase: 'unreachable' };
  const target = localTarget(a, cars[0]);
  if (!target) return { ...rest, phase: 'unreachable' };
  if (Math.abs(Math.hypot(target.x, target.y) - CRANE_REACH) > 0.6)
    return { ...rest, phase: 'unreachable' };
  return {
    ...craneTimeline(
      45 - preview.elapsed,
      a.angle,
      target,
      preview.swingDirection,
    ),
    trackAngle: 0,
  };
}
function craneVehicles(a: LabAsset, state: LabState) {
  return state.assets
    .filter(
      (v) =>
        isRailVehicle(v.kind) &&
        waterFillingAnchors(labVehicle(v.kind).model, { x: 0, y: 0, angle: 0 })
          .length > 0,
    )
    .sort(
      (x, y) =>
        Math.hypot(x.x - a.x, x.y - a.y) - Math.hypot(y.x - a.x, y.y - a.y),
    );
}
function addMarker(view: LabView, a: LabAsset, state: LabState) {
  const marker = new Container(),
    g = new Graphics();
  marker.position.set(a.x, a.y);
  marker.addChild(g);
  view.marks.addChild(marker);
  if (a.id === state.selected)
    g.circle(0, 0, 0.42).stroke({ color: 0xb18a3d, width: 0.07 });
  if (!state.anchors && !omkSetup()) return;
  if (state.anchors) drawModularAnchors(view, a, state);
  if (state.anchors) markTurnoutAnchors(marker, a);
  g.moveTo(-0.2, 0)
    .lineTo(0.2, 0)
    .moveTo(0, -0.2)
    .lineTo(0, 0.2)
    .stroke({ color: 0xa36f38, width: 0.035 });
  marker.addChild(assetLabel(a));
  if (isWaterCrane(a.kind)) markCrane(g, labCraneFrame(a, state));
  else if (
    state.anchors &&
    isRailVehicle(a.kind) &&
    !['t3', 't11', 'g81'].includes(definition(a.kind).object?.type ?? '')
  ) {
    markLength(g, assetVehicle(a.kind).length, a.angle);
    markFillingAnchors(g, a);
  }
}
function assetLabel(a: LabAsset) {
  const label = new Text({
    text: omkSetup() ? omkCaption(a) : `${a.id} · ${LABELS[a.kind]}`,
    style: { fontSize: 12, fill: 0x405744 },
  });
  label.scale.set(coalSetup() ? 0.035 : 0.025);
  label.position.set(
    omkSetup() ? -4.4 : -0.4,
    a.kind === 'coal-track' ? 3 : 1.6,
  );
  return label;
}
function markFillingAnchors(g: Graphics, a: LabAsset) {
  const pose = { x: 0, y: 0, angle: a.angle },
    model = assetVehicle(a.kind).model;
  for (const anchor of waterFillingAnchors(model, pose))
    markServiceAnchor(g, anchor.position, false);
  for (const anchor of coalFillingAnchors(model, pose))
    markServiceAnchor(g, anchor.position, true);
}
function markServiceAnchor(
  g: Graphics,
  position: { x: number; y: number; z: number },
  coal: boolean,
) {
  const p = project(position),
    color = coal ? 0x9a6337 : 0xc99742;
  if (coal)
    g.poly([
      p.x,
      p.y - 0.2,
      p.x + 0.2,
      p.y,
      p.x,
      p.y + 0.2,
      p.x - 0.2,
      p.y,
    ]).stroke({ color, width: 0.04 });
  else g.circle(p.x, p.y, 0.13).stroke({ color, width: 0.04 });
  g.moveTo(p.x - 0.18, p.y)
    .lineTo(p.x + 0.18, p.y)
    .moveTo(p.x, p.y - 0.18)
    .lineTo(p.x, p.y + 0.18)
    .stroke({ color, width: 0.02 });
}
function markCrane(g: Graphics, frame: CraneFrame) {
  const parts = craneParts(frame);
  for (const [id, anchor] of [
    ['column', 'pivot'],
    ['jib', 'outlet'],
    ['hose', 'water'],
  ]) {
    const p = assemblyAnchor(parts, id, anchor);
    if (!p) continue;
    const q = project(p);
    g.circle(q.x, q.y, 0.09).stroke({ color: 0xc99742, width: 0.025 });
  }
  if (frame.target) {
    const p = project(frame.target);
    g.circle(p.x, p.y, 0.13).stroke({ color: 0x4f8190, width: 0.04 });
  }
}
function markLength(g: Graphics, length: number, angle: number) {
  for (const sign of [-1, 1]) {
    const x = ((Math.cos(angle) * length) / 2) * sign,
      y = ((Math.sin(angle) * length) / 2) * sign;
    g.circle(x, y, 0.1).stroke({ color: 0xa36f38, width: 0.03 });
  }
}
function drawAsset(view: LabView, a: LabAsset, state: LabState) {
  if (drawSpecialAsset(view, a, state)) return;
  if (!isRailVehicle(a.kind)) return drawScenery(view, a, state);
  const v = overheadVehicle(assetVehicle(a.kind), a, state);
  const art =
    v.model === 'Preußische G 8.1' && view.art
      ? drawRigidG81(v, view.art)
      : drawVehicleArtwork(v, false, view.art);
  const car =
    art ??
    drawFallbackVehicle(v, false, {
      id: v.id,
      x: 0,
      y: 0,
      angle: 0,
      offstage: false,
    });
  if (!car) return;
  car.label = `vehicle:${a.kind}:${art ? 'art' : 'fallback'}`;
  car.position.set(a.x, a.y);
  const t = uprightArtworkTransform(a.angle);
  car.rotation = t.rotation;
  car.scale.x = t.scaleX;
  view.cars.addChild(car);
  view.hits.set(a.id, car);
  retainNature(view, a, car);
}
function drawCrane(view: LabView, a: LabAsset, state: LabState) {
  const frame = labCraneFrame(a, state),
    parts = craneParts(frame);
  const base = new Graphics(),
    head = new Graphics(),
    water = new Graphics();
  base.position.set(a.x, a.y);
  head.position.copyFrom(base.position);
  water.position.copyFrom(base.position);
  paintCraneParts(
    base,
    parts.filter((p) => !CRANE_OVERHEAD_PARTS.includes(p.id)),
  );
  paintCraneParts(
    head,
    parts.filter((p) => CRANE_OVERHEAD_PARTS.includes(p.id)),
  );
  paintCraneWater(water, parts, frame);
  const ground = waterGround();
  ground.position.copyFrom(base.position);
  view.below.addChild(ground, base);
  view.above.addChild(head, water);
  view.hits.set(a.id, base);
}
export function drawLab(view: LabView, state: LabState) {
  const started = performance.now();
  view.world.position.set(
    view.app.screen.width / 2 + state.panX,
    view.app.screen.height / 2 + state.panY,
  );
  view.world.scale.set(state.zoom);
  prepareNatureCache(view, state.assets);
  view.hits.clear();
  clearLabLayers([
    view.bedding,
    view.channels,
    view.below,
    view.cars,
    view.above,
    view.marks,
  ]);
  const track = new Graphics({ label: 'lab-base-track' });
  view.below.addChild(track);
  drawLabBed(view.bed, state.grid, track);
  state.assets.forEach((a) => drawAsset(view, a, state));
  state.assets.forEach((a) => addMarker(view, a, state));
  if (bannerSetup()) drawBannerTitle(view.marks);
  publishDrawn(view);
  view.app.render();
  publishNatureCache(view);
  document.documentElement.dataset.labDrawMs = (
    performance.now() - started
  ).toFixed(1);
}
function drawnLabels(layer: Container, prefix: string) {
  return layer.children
    .map((child) => child.label ?? '')
    .filter((label) => label.startsWith(prefix))
    .sort()
    .join(',');
}
function publishDrawn(view: LabView) {
  const { dataset } = document.documentElement;
  dataset.scenery = drawnLabels(view.below, 'scenery:');
  dataset.vehicles = drawnLabels(view.cars, 'vehicle:');
  dataset.groundSignalObjects = drawnLabels(view.below, 'ground-signal:');
  dataset.mainSignalObjects = drawnLabels(view.below, 'semaphore:');
  dataset.distantSignalObjects = drawnLabels(view.below, 'distant:');
  dataset.switchLanternObjects = drawnLabels(view.below, 'switch-lantern:');
}
function drawScenery(view: LabView, a: LabAsset, state: LabState) {
  if (restoreNature(view, a)) return;
  const d = definition(a.kind),
    car = new Container();
  if (d.object) {
    const preview = objectPreview(state, a);
    drawLabObject(car, view, d.object, preview, a.angle, a.stretcherSide);
    finishObject(view, a, car);
    return;
  }
  if (!d.scenery || !d.size) return;
  const [w, h] = d.size;
  const art = addSceneryArtwork(
    car,
    view.scenery,
    d.scenery,
    -w / 2,
    -h / 2,
    w,
    h,
  );
  if (!art)
    car.addChild(new Graphics().rect(-w / 2, -h / 2, w, h).fill(0x7d896d));
  car.label = `scenery:${d.scenery}:${art ? 'art' : 'fallback'}`;
  finishObject(view, a, car);
}
function finishObject(view: LabView, a: LabAsset, car: Container) {
  car.position.set(a.x, a.y);
  const t = uprightArtworkTransform(a.angle);
  const ground = definition(a.kind).object?.type === 'ground';
  const board = projectedObject(a);
  car.rotation = board ? 0 : ground ? a.angle : t.rotation;
  car.scale.x = ground || board ? 1 : t.scaleX;
  if (!placeLabInfrastructure(view, a, car)) view.below.addChild(car);
  view.hits.set(a.id, car);
  retainNature(view, a, car);
}
function projectedObject(a: LabAsset) {
  const object = definition(a.kind).object;
  return (
    [
      'sleeper',
      'bed',
      'board',
      'marker',
      'platform',
      'station',
      'blockPost',
      'signalBox',
      'sawmill',
      'quarry',
      'flowers',
      'switch',
      'tail',
      'tree',
      'forest',
    ].includes(object?.type ?? '') ||
    (object?.type === 'turnout' &&
      /^(study|drive|wire)-/.test(object.variant)) ||
    (object?.type === 'signal' &&
      (object.variant.startsWith('ground') ||
        object.variant.startsWith('semaphore') ||
        object.variant === 'distant'))
  );
}
function drawSpecialAsset(view: LabView, a: LabAsset, state: LabState) {
  if (drawDepthLegacy(view, a)) return true;
  if (definition(a.kind).object?.type === 'sml') drawLabSml(view, a, state);
  else if (definition(a.kind).object?.type === 'g81')
    drawLabG81(view, a, state);
  else if (definition(a.kind).object?.type === 't11')
    drawLabT11(view, a, state);
  else if (definition(a.kind).object?.type === 't3') drawLabT3(view, a, state);
  else if (definition(a.kind).object?.type === 'pw3')
    drawLabPw3(view, a, state);
  else if (definition(a.kind).object?.type === 'coach')
    drawLabCompartmentCoach(view, a, state);
  else if (definition(a.kind).object?.type === 'omk')
    drawLabOmk(view, a, state);
  else if (definition(a.kind).object?.type === 'g10')
    drawLabG10(view, a, state);
  else if (isOverheadSilo(a.kind)) drawLabOverhead(view, a, state);
  else if (a.kind === 'coal') drawLabCoal(view, a, state);
  else if (isWaterCrane(a.kind)) drawCrane(view, a, state);
  else return false;
  return true;
}
