import { pw4WheelLayers, pw4IsAxle } from './pw4-wheels';
import { registerPw4Motion, updatePw4Motion } from './pw4-motion';
import type { PlacedPart } from './modular/assembly';
import { Container, Text } from 'pixi.js';
import { coachLayer } from './compartment-coach-paint';
import { omkPalette } from './omk-paint';
import { placedPw4 } from './pw4-model';
import { point, project, transform } from './modular/assembly';
import { g10SideProject } from './g10-side-view';
import { gpuActive } from './gpu/gpu-routing';
import { liveDecal, wallSpec } from './live-decals';
import type { MaterialPalette } from './coal-materials';
import type { Pw4Variant } from './pw4-spec';
export function createPw4(
  v: Pw4Variant,
  materials: MaterialPalette,
  angle = 0,
  side = false,
  open = 0,
  loaded = false,
  separateBogies = false,
) {
  const object = new Container({ label: 'pw4:' + v });
  const palette = omkPalette(materials),
    parts = drawingParts(v, angle, separateBogies);
  const cargo = coachLayer(parts.filter(parcel), palette, side);
  const doors = parts
    .filter(door)
    .map((p) => doorObject(p, v, palette, angle, side));
  object.addChild(
    cargo,
    coachLayer(
      parts.filter((p) => body(p) && !pw4IsAxle(p)),
      palette,
      side,
    ),
    ...doors.map((d) => d.object),
  );
  const wheels = pw4WheelLayers(object, parts, palette, side);
  registerPw4Motion(object, { doors, cargo, angle, wheels });
  updatePw4Motion(object, { door: open, side: 0, loaded });
  return object;
}
function doorObject(
  p: PlacedPart,
  v: Pw4Variant,
  materials: MaterialPalette,
  angle: number,
  side: boolean,
) {
  const object = new Container();
  const tokens = p.id.split(':'),
    s = Number(tokens[2]),
    x = Number(tokens[3]) === 0 ? -4.15 : 4.15;
  object.addChild(coachLayer([p], materials, side));
  lettering(object, v, x, s, angle, side);
  return { object, side: s };
}

function lettering(
  root: Container,
  v: Pw4Variant,
  x: number,
  s: number,
  angle: number,
  side: boolean,
) {
  const text = new Text({
    text: v === 'gangway' ? 'Hannover 05106 Pü' : 'Hannover 05798 PPü',
    resolution: 2,
    style: { fontFamily: 'Arial', fontSize: 32, fill: 0xd9c589 },
  });
  text.anchor.set(0.5);
  root.addChild(text);
  if (gpuActive() && !side)
    liveDecal(text, wallSpec(point(x, s * 1.59, 2.55), angle, s, 0.12 / 32));
  else {
    const p = transform(point(x, s * 1.59, 2.55), point(), angle),
      q = side ? g10SideProject(p) : project(p);
    text.visible = s * Math.cos(angle) > 0;
    text.position.set(q.x, q.y);
    text.scale.set(0.12 / 32, ((side ? 1 : 0.7) * 0.12) / 32);
  }
}

const parcel = (p: PlacedPart) => p.id.includes(':parcel:');
const door = (p: PlacedPart) => p.id.includes(':sliding-door:');
const body = (p: PlacedPart) => !parcel(p) && !door(p);

function drawingParts(v: Pw4Variant, angle: number, separate: boolean) {
  return placedPw4(v, angle, 0, true).filter(
    (p) =>
      !separate ||
      (!p.id.startsWith('pw4:bogie:') && !p.id.startsWith('pw4:gangway:')),
  );
}
