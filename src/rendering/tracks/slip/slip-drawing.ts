import { Graphics, Container } from '../../scene';
import { ModelLayer } from '../../model-layer';
import type { Point } from '../../../shared/types';
import type { MaterialPalette } from '../../coal-materials';
import { paintAssemblyInOrder } from '../../modular/drawing';
import { STUDY_RAIL_COLORS } from '../trackwork';
import { SLIP, routePoint } from './slip-routes';
import type { RouteId, SlipRoute, SlipVariant } from './slip-routes';
import type { JunctionModel } from './slip-profiles';
import { junctionModel, junctionTimbers } from './junction-model';
import { tongueOutline } from './slip-tongues';
import { slipSleepers } from './slip-sleepers';
import { slipRods } from './slip-rods';
import { slipEquipment } from './slip-equipment';
import type { SlipEquipment } from './slip-equipment';
import { drawStretcher } from '../tongue-drawing';
import { driveParts } from '../mechanical-drive-model';
import { placeDriveParts } from '../mechanical-drive-drawing';
import { createSwitchLantern } from '../../switch-lantern-drawing';
import { point, project, transform } from '../../modular/assembly';
import type { SlipRod } from './slip-rods';

const ROUTE_COLOR: Record<RouteId, number> = {
  A: 0x3f7fbf,
  B: 0x4f9a52,
  C1: 0xc9862f,
  C2: 0xb14a7a,
};

export function createSlipStudy(
  variant: SlipVariant,
  route: RouteId,
  materials: MaterialPalette,
  angle = 0,
  guides = true,
) {
  const model = junctionModel(variant),
    root = new Container({ label: `slip-study:${variant}:${route}` }),
    equipment = slipEquipment(model, route),
    yaw = angle - model.axis,
    turn = turnBy(yaw),
    body = trackBody(model, route, materials, guides, yaw);
  for (const e of equipment)
    drawStretcher(body.getChildAt(1) as Graphics, {
      a: turn(e.stretcher.a),
      b: turn(e.stretcher.b),
      end: turn(e.stretcher.end),
      driveAnchor: turn(e.stretcher.driveAnchor),
    });
  root.addChild(
    body,
    ...equipment.flatMap((e) => equipmentViews(e, yaw, materials)),
  );
  return root;
}

const turnBy = (yaw: number) => (p: Point) => {
  const q = transform(point(p.x, p.y), point(), yaw);
  return { x: q.x, y: q.y };
};

function trackBody(
  model: JunctionModel,
  route: RouteId,
  materials: MaterialPalette,
  guides: boolean,
  yaw: number,
) {
  const body = new Container(),
    wood = new ModelLayer(),
    rods = new Graphics(),
    rails = new Graphics(),
    paths = new Graphics(),
    turn = turnBy(yaw);
  paintAssemblyInOrder(wood, turnedSleepers(model, yaw), materials);
  drawRods(
    rods,
    slipRods(model, route)
      .filter((r) => !r.drive)
      .map((r) => ({ ...r, from: turn(r.from), to: turn(r.to) })),
  );
  drawRails(rails, model, route, turn);
  if (guides)
    drawRoute(
      paths,
      model.routes.find((r) => r.id === route)!,
      turn,
    );
  body.addChild(wood, rods, rails, paths);
  return body;
}

function drawRails(
  rails: Graphics,
  model: JunctionModel,
  route: RouteId,
  turn: (p: Point) => Point,
) {
  for (const p of model.profiles) railShape(rails, p.outline.map(turn));
  for (const t of model.tongues)
    railShape(rails, tongueOutline(t, model.closed(t, route)).map(turn));
}

function equipmentViews(
  e: SlipEquipment,
  yaw: number,
  materials: MaterialPalette,
) {
  const view = { yaw, pivot: point(), side: e.drive.side, elapsed: null },
    drive = new ModelLayer(),
    lantern = createSwitchLantern(
      e.lantern.side,
      e.lantern.yaw + yaw,
      materials,
      false,
      'slip',
    ),
    at = project(transform(e.lantern.point, point(), yaw));
  paintAssemblyInOrder(
    drive,
    placeDriveParts(
      { ...e.drive, parts: driveParts(e.drive.connection, false) },
      view,
    ),
    materials,
  );
  lantern.paint(e.lantern.branch ? Math.PI / 2 : 0);
  lantern.root.position.set(at.x, at.y);
  return [drive, lantern.root];
}

function railShape(g: Graphics, outline: Point[]) {
  g.poly(outline.flatMap((p) => [p.x, p.y]))
    .fill(STUDY_RAIL_COLORS.head)
    .stroke({ color: STUDY_RAIL_COLORS.side, width: 0.018, alignment: 0 });
}

function turnedSleepers(model: JunctionModel, yaw: number) {
  return slipSleepers(junctionTimbers(model)).map((p) => ({
    ...p,
    position: transform(p.position, point(), yaw),
    angle: p.angle + yaw,
  }));
}

function drawRoute(g: Graphics, r: SlipRoute, turn: (p: Point) => Point) {
  const count = Math.ceil(r.length / 0.5);
  const at = (i: number) => turn(r.point(r.start + (r.length * i) / count));
  g.moveTo(at(0).x, at(0).y);
  for (let i = 1; i <= count; i++) g.lineTo(at(i).x, at(i).y);
  g.stroke({ color: ROUTE_COLOR[r.id], width: 0.06, alpha: 0.85 });
}

function drawRods(g: Graphics, rods: SlipRod[]) {
  for (const r of rods) {
    g.moveTo(r.from.x, r.from.y)
      .lineTo(r.to.x, r.to.y)
      .stroke({ color: 0x48433c, width: r.drive ? 0.09 : 0.06 });
    g.moveTo(r.from.x, r.from.y - 0.015)
      .lineTo(r.to.x, r.to.y - 0.015)
      .stroke({ color: 0x99978c, width: 0.02 });
    for (const p of [r.from, r.to]) g.circle(p.x, p.y, 0.05).fill(0x48433c);
  }
}

export const slipRoutePoint = routePoint;
export const SLIP_ROUTE_COLORS = ROUTE_COLOR;
export const SLIP_LENGTH = SLIP.reach * 2;
