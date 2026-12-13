import { Container, Graphics } from './scene';
import type { Vehicle } from '../shared/types';
import type { VehiclePose } from './vehicle-layout';
import { locomotiveClass } from '../simulation/locomotive-classes';
import { drawBrakeCab, hasDrawnBrakeCab } from './brake-cab';
import { drawWagon } from './wagon-drawings';
import { weatheringTint } from './vehicle-weathering';

const SELECTION_COLOR = 0xf6d67c;

export function drawFallbackVehicle(
  v: Vehicle,
  selected: boolean,
  pose: VehiclePose,
) {
  const car = new Container();
  const body = car.addChild(new Graphics());
  car.position.set(pose.x, pose.y);
  car.rotation = pose.angle;
  if (locomotiveClass(v.model)?.tender)
    drawTenderLocomotive(car, body, v, selected);
  else if (v.kind === 'locomotive') drawTankLocomotive(body, v, selected);
  else drawWagon(body, v, selected);
  if (hasDrawnBrakeCab(v)) car.addChild(drawBrakeCab(v.length));
  car.tint = weatheringTint(v.weathering);
  return car;
}

const TENDER_DRAWING_LENGTH = 18.3;

function drawTenderLocomotive(
  root: Container,
  frame: Graphics,
  v: Vehicle,
  selected: boolean,
) {
  if (selected)
    frame
      .roundRect(-v.length / 2 - 1, -3, v.length + 2, 6, 1)
      .stroke({ color: SELECTION_COLOR, width: 0.4 });
  const car = new Graphics();
  car.scale.x = v.length / TENDER_DRAWING_LENGTH;
  root.addChild(car);
  car.rect(-9.1, -0.8, 18.3, 1.6).fill(0x653d2d);
  car.roundRect(-3.2, -1.45, 12.2, 2.9, 0.3).fill(0x304533);
  car.roundRect(-1.5, -0.9, 9.3, 1.8, 0.4).fill(0x3e503a);
  car.rect(-3.2, -1.5, 2.3, 3).fill(0x4b6249);
  car.rect(-2.9, -1.2, 1.5, 2.4).fill(0x82967c);
  car.circle(7.7, 0, 0.52).fill(0x223629);
  car.rect(-9.1, -1.4, 5.3, 2.8).fill(0x354c36);
  car.rect(-8.8, -1.1, 3.8, 2.2).fill(0x252f27);
  car.circle(-4.4, 0, 0.45).fill(0x8e9277);
  for (const x of [-1, 1, 3, 5]) {
    car.rect(x, -1.65, 0.7, 0.25).fill(0x984f35);
    car.rect(x, 1.4, 0.7, 0.25).fill(0x984f35);
  }
}

function drawTankLocomotive(car: Graphics, v: Vehicle, selected: boolean) {
  if (selected)
    car
      .roundRect(-v.length / 2 - 1.5, -2.9, v.length + 3, 5.8, 1)
      .stroke({ color: SELECTION_COLOR, width: 0.4 });
  car.rect(-v.length / 2 - 0.4, -0.8, v.length + 0.8, 1.6).fill(0x653d2d);
  car.roundRect(-v.length / 2, -1.45, v.length, 2.9, 0.3).fill(0x293f2d);
  car.roundRect(-1.3, -0.75, 4.6, 1.5, 0.4).fill(0x394b36);
  car
    .rect(-3.2, -1.5, 2.5, 3)
    .fill(0x344c36)
    .stroke({ color: 0x9ca47d, width: 0.15 });
  car.rect(-2.8, -1.2, 1.5, 2.4).fill(0x788c77);
  car
    .circle(2.4, 0, 0.52)
    .fill(0x24352b)
    .stroke({ color: 0x536148, width: 0.12 });
  car.circle(0.3, 0, 0.38).fill(0x8d8150);
  if (v.model === 'Preußische T 11') {
    car.roundRect(-0.9, -1.4, 4.7, 0.45, 0.12).fill(0x3c563c);
    car.roundRect(-0.9, 0.95, 4.7, 0.45, 0.12).fill(0x3c563c);
    car.rect(4.5, -1.55, 0.55, 3.1).fill(0x6f4731);
  }
  for (const x of [-1.6, 0, 1.6]) {
    car.rect(x - 0.35, -1.65, 0.7, 0.25).fill(0x984f35);
    car.rect(x - 0.35, 1.4, 0.7, 0.25).fill(0x984f35);
  }
}
