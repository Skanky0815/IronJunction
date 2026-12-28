import { saxDoorLabels } from './sax-baggage';
import { expressDoorDrives } from './express-coach-motion';
import { baggagePlate } from './bay-baggage';
import { bayBaggage } from '../shared/bay-baggage';
import { attachPost4 } from './post4-drawing';
import { coachPlates } from './coach-plates';
import { wagonLegends } from './goods-wagon-lettering';
import { pw4WheelLayers, pw4IsAxle } from './pw4-wheels';
import { registerPw4Motion, updatePw4Motion } from './pw4-motion';
import type { PlacedPart } from './modular/assembly';
import { Container } from './scene';
import { coachLayer, paintCoachLayer } from './compartment-coach-paint';
import { omkPalette } from './omk-paint';
import { placedPw4 } from './pw4-model';
import { point } from './modular/assembly';
import { wallSpec } from './lettering/lettering';
import type { MaterialPalette } from './coal-materials';
import { pw4Doors, type Pw4Variant } from './pw4-spec';
export function createPw4(
  v: Pw4Variant,
  materials: MaterialPalette,
  angle = 0,
  side = false,
  open = 0,
  loaded = false,
  separateBogies = false,
  number?: string,
) {
  const object = new Container({ label: 'pw4:' + v });
  const palette = omkPalette(materials),
    parts = drawingParts(v, angle, separateBogies);
  if (v === 'bay06')
    palette.coachPaint = materials.timber ?? materials.sawmillBoard;
  const cargo = coachLayer(parts.filter(parcel), palette, side);
  const doors = parts
    .filter(door)
    .map((p) => doorObject(p, v, palette, angle, side, number));
  const fixed = parts.filter((p) => body(p) && !pw4IsAxle(p));
  const shell = coachLayer(fixed, palette, side);
  if (side && Math.cos(angle) < 0) doors.reverse();
  object.addChild(cargo, shell, ...doors.map((d) => d.object));
  if (v === 'bay06') bayLabels(object, angle, side);
  const wheels = pw4WheelLayers(object, parts, palette, side);
  const hinged = attachDoors(v, object, parts, palette, angle, side);
  registerPw4Motion(object, { doors, cargo, angle, wheels, hinged });
  updatePw4Motion(object, { door: open, side: 0, loaded });
  return object;
}
function doorObject(
  p: PlacedPart,
  v: Pw4Variant,
  materials: MaterialPalette,
  angle: number,
  side: boolean,
  number?: string,
) {
  const object = new Container();
  const tokens = p.id.split(':'),
    s = Number(tokens[2]),
    x = pw4Doors[Number(tokens[3])];
  object.addChild(coachLayer([p], materials, side));
  if (v === 'sax241a' || v === 'sax241b')
    saxDoorLabels(object, angle, side, Number(tokens[3]), s, number);
  else if (v !== 'bay06') lettering(object, v, x, s, angle, side);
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
  const legends = wagonLegends(root, angle, side, coachPlates.pw4(x), 1, 0, [
    s,
  ]);
  legends.add(
    {
      text: v === 'gangway' ? 'Hannover 05106 Pü' : 'Hannover 05798 PPü',
      font: 'plain',
      fill: 0xd9c589,
      anchor: [0.5, 0.5],
    },
    wallSpec(point(x, s * 1.59, 2.55), angle, s, 0.12 / 32),
  );
  legends.mount();
}

const parcel = (p: PlacedPart) => p.id.includes(':parcel:');
const door = (p: PlacedPart) => p.id.includes(':sliding-door:');
const body = (p: PlacedPart) =>
  !entrance(p) && !parcel(p) && !door(p) && !p.id.includes(':postal-door:');

function drawingParts(v: Pw4Variant, angle: number, separate: boolean) {
  return placedPw4(v, angle, 0, true).filter(
    (p) =>
      !separate ||
      (!p.id.startsWith('pw4:bogie:') && !p.id.startsWith('pw4:gangway:')),
  );
}

function bayLabels(root: Container, angle: number, flat: boolean) {
  const legends = wagonLegends(root, angle, flat, baggagePlate);
  for (const side of [-1, 1])
    legends.add(
      {
        text: bayBaggage.number,
        fill: 0xe6ca86,
        align: 'center',
        anchor: [0.5, 0.5],
      },
      wallSpec(
        point(baggagePlate.x, side * baggagePlate.y, 1.8),
        angle,
        side,
        0.17 / 32,
      ),
    );
  legends.mount();
}

const entrance = (p: PlacedPart) => p.id.startsWith('pw4:entry-door:');
function attachEntrances(
  root: Container,
  parts: PlacedPart[],
  palette: MaterialPalette,
  flat: boolean,
) {
  const leaves = parts.filter(entrance);
  const layer = coachLayer(leaves, palette, flat);
  root.addChild(layer);
  return (open: number, side: number) => {
    const drives = expressDoorDrives(open, side);
    const moved = leaves.map((p) => ({
      ...p,
      angle: p.angle + drives[p.drive!],
    }));
    layer.clear();
    paintCoachLayer(layer, moved, palette, flat);
  };
}
function attachDoors(
  v: Pw4Variant,
  object: Container,
  parts: PlacedPart[],
  palette: MaterialPalette,
  angle: number,
  side: boolean,
) {
  return v === 'bay06'
    ? attachEntrances(object, parts, palette, side)
    : v === 'postal'
      ? attachPost4(object, palette, angle, side)
      : undefined;
}
