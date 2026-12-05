import { Container, Graphics } from 'pixi.js';
import type { Point } from '../../../shared/types';
import type { MaterialPalette } from '../../coal-materials';
import { paintAssemblyInOrder } from '../../modular/drawing';
import { STUDY_RAIL_COLORS } from '../trackwork';
import { SLIP, SLIP_ANGLE, routePoint } from './slip-routes';
import type { RouteId, SlipRoute, SlipVariant } from './slip-routes';
import { slipModel, tongueClosed } from './slip-profiles';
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

const BISECTOR = SLIP_ANGLE / 2;
const ROUTE_COLOR: Record<RouteId, number> = {
  A: 0x3f7fbf,
  B: 0x4f9a52,
  C1: 0xc9862f,
  C2: 0xb14a7a,
};
const models = new Map<SlipVariant, ReturnType<typeof slipModel>>();
const modelOf = (v: SlipVariant) => {
  if (!models.has(v)) models.set(v, slipModel(v));
  return models.get(v)!;
};

export function createSlipStudy(
  variant: SlipVariant,
  route: RouteId,
  materials: MaterialPalette,
  angle = 0,
  guides = true,
) {
  const model = modelOf(variant),
    root = new Container({ label: `slip-study:${variant}:${route}` }),
    equipment = slipEquipment(model, route),
    body = trackBody(model, route, materials, guides),
    yaw = angle - BISECTOR;
  for (const e of equipment)
    drawStretcher(body.getChildAt(1) as Graphics, e.stretcher);
  body.rotation = yaw;
  root.addChild(
    body,
    ...equipment.flatMap((e) => equipmentViews(e, yaw, materials)),
  );
  return root;
}

function trackBody(
  model: ReturnType<typeof slipModel>,
  route: RouteId,
  materials: MaterialPalette,
  guides: boolean,
) {
  const body = new Container(),
    wood = new Graphics(),
    rods = new Graphics(),
    rails = new Graphics(),
    paths = new Graphics();
  paintAssemblyInOrder(wood, slipSleepers(model.routes), materials);
  drawRods(
    rods,
    slipRods(model, route).filter((r) => !r.drive),
  );
  for (const p of model.profiles) railShape(rails, p.outline);
  for (const t of model.tongues)
    railShape(rails, tongueOutline(t, tongueClosed(t, route)));
  if (guides)
    drawRoute(
      paths,
      model.routes.find((r) => r.id === route)!,
    );
  body.addChild(wood, rods, rails, paths);
  return body;
}

function equipmentViews(
  e: SlipEquipment,
  yaw: number,
  materials: MaterialPalette,
) {
  const view = { yaw, pivot: point(), side: e.drive.side, elapsed: null },
    drive = new Graphics(),
    lantern = createSwitchLantern(
      e.lantern.side,
      e.lantern.yaw + yaw,
      materials,
      false,
      true,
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

function drawRoute(g: Graphics, r: SlipRoute) {
  const count = Math.ceil(r.length / 0.5);
  const at = (i: number) => r.point(r.start + (r.length * i) / count);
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
