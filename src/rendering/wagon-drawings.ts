import type { Graphics } from 'pixi.js';
import type { Vehicle } from '../shared/types';
import { wagonClass, type WagonShape } from '../simulation/wagon-classes';

const SELECTION_COLOR = 0xf6d67c;
const BODY = 0x6f4a34;
const EDGE = 0x3d2c20;
const ROOF = 0x5e6353;
const DECK = 0x86694a;

type Draw = (car: Graphics, v: Vehicle) => void;

function half(v: Vehicle) {
  return v.length / 2 - 0.35;
}

function body(car: Graphics, v: Vehicle, width: number, color: number) {
  car
    .roundRect(-half(v), -width / 2, half(v) * 2, width, 0.2)
    .fill(color)
    .stroke({ color: EDGE, width: 0.16 });
}

function crossLines(car: Graphics, v: Vehicle, step: number, color: number) {
  const h = half(v) - 0.3;
  for (let x = -h + step / 2; x < h; x += step)
    car.moveTo(x, -1.3).lineTo(x, 1.3).stroke({ color, width: 0.1 });
}

function ridge(car: Graphics, v: Vehicle, color: number) {
  car
    .moveTo(-half(v) + 0.3, 0)
    .lineTo(half(v) - 0.3, 0)
    .stroke({ color, width: 0.16 });
}

export function cargoColor(v: Vehicle) {
  if (/holz/i.test(v.cargo)) return 0xb48a5a;
  if (/kohle/i.test(v.cargo)) return 0x34393a;
  return 0x9b9d92;
}

const roofed =
  (roof: number, line: number, step = 1.5): Draw =>
  (car, v) => {
    body(car, v, 2.9, roof);
    ridge(car, v, line);
    crossLines(car, v, step, line);
  };

function walled(wall: number, inset: number): Draw {
  return (car, v) => {
    body(car, v, 2.8, wall);
    const h = half(v) - inset;
    car
      .rect(-h, -1.4 + inset, h * 2, 2.8 - inset * 2)
      .fill(v.load > 0 ? cargoColor(v) : 0x4c4933);
    crossLines(car, v, 1.5, 0xa48b60);
  };
}

function hopper(car: Graphics, v: Vehicle) {
  walled(0x5b4634, 0.3)(car, v);
  const h = half(v) - 0.3;
  car
    .moveTo(-h, -1.1)
    .lineTo(0, 0)
    .lineTo(-h, 1.1)
    .moveTo(h, -1.1)
    .lineTo(0, 0)
    .lineTo(h, 1.1)
    .stroke({ color: 0x2f261d, width: 0.1, alpha: 0.6 });
}

function deck(car: Graphics, v: Vehicle) {
  body(car, v, 2.7, DECK);
  crossLines(car, v, 0.9, 0x6c5239);
}

function stakes(car: Graphics, v: Vehicle) {
  deck(car, v);
  if (v.load > 0) boards(car, v);
  const h = half(v) - 0.4;
  for (let x = -h; x <= h + 1e-6; x += (h * 2) / 5)
    for (const y of [-1.35, 1.35])
      car.rect(x - 0.12, y - 0.12, 0.24, 0.24).fill(0x2b2219);
}

function boards(car: Graphics, v: Vehicle) {
  const h = half(v) - 0.6;
  car.rect(-h, -1.05, h * 2, 2.1).fill(cargoColor(v));
  for (const y of [-0.5, 0, 0.5])
    car.moveTo(-h, y).lineTo(h, y).stroke({ color: 0x8a6a43, width: 0.06 });
}

function bolster(car: Graphics, v: Vehicle) {
  car.rect(-half(v), -0.5, half(v) * 2, 1).fill(0x3b3430);
  for (const x of [-half(v) * 0.45, half(v) * 0.45])
    car
      .rect(x - 0.3, -1.4, 0.6, 2.8)
      .fill(0x5a4632)
      .stroke({ color: EDGE, width: 0.1 });
  if (v.load <= 0) return;
  for (const y of [-0.9, -0.3, 0.3, 0.9])
    car
      .roundRect(-half(v) - 0.2, y - 0.28, half(v) * 2 + 0.4, 0.56, 0.28)
      .fill(0x8a6640)
      .stroke({ color: 0x5c4129, width: 0.06 });
}

function tank(car: Graphics, v: Vehicle) {
  car.rect(-half(v), -1.2, half(v) * 2, 2.4).fill(0x2f2a26);
  car
    .roundRect(-half(v) + 0.3, -1.05, half(v) * 2 - 0.6, 2.1, 1)
    .fill(0x3d3e3a)
    .stroke({ color: 0x1f201d, width: 0.12 });
  car
    .moveTo(-half(v) + 0.8, -0.45)
    .lineTo(half(v) - 0.8, -0.45)
    .stroke({ color: 0x6b6d66, width: 0.18 });
  car.circle(0, 0, 0.55).fill(0x4b4c47).stroke({ color: 0x1f201d, width: 0.1 });
}

function lidded(car: Graphics, v: Vehicle) {
  roofed(0x6b6b63, 0x8b8c80, 3)(car, v);
  const h = half(v) - 1.2;
  for (let x = -h; x <= h + 1e-6; x += (h * 2) / 3)
    car
      .circle(x, 0, 0.45)
      .fill(0x4f5049)
      .stroke({ color: 0x2e2f2a, width: 0.08 });
}

function slatted(car: Graphics, v: Vehicle) {
  roofed(ROOF, 0x77836a)(car, v);
  for (const y of [-1.3, 1.3])
    car
      .moveTo(-half(v) + 0.2, y)
      .lineTo(half(v) - 0.2, y)
      .stroke({ color: 0xa68a62, width: 0.14 });
}

function van(car: Graphics, v: Vehicle) {
  roofed(0x55594d, 0x7b8070, 1.8)(car, v);
  const x = half(v) - 1.6;
  car
    .roundRect(x, -1.15, 1.2, 2.3, 0.15)
    .fill(0x6b6f62)
    .stroke({ color: 0x33362f, width: 0.1 });
}

function coach(roof: number, bellows: boolean): Draw {
  return (car, v) => {
    body(car, v, 3, 0x304d38);
    car.roundRect(-half(v) + 0.3, -1, half(v) * 2 - 0.6, 2, 0.4).fill(roof);
    for (let x = -half(v) + 1.2; x < half(v) - 0.8; x += 2.3) {
      car.rect(x - 0.5, -1.48, 1, 0.38).fill(0xc3cbb1);
      car.rect(x - 0.5, 1.1, 1, 0.38).fill(0xc3cbb1);
    }
    if (bellows)
      for (const x of [-half(v) - 0.2, half(v) - 0.1])
        car.rect(x, -0.8, 0.3, 1.6).fill(0x1f2a22);
  };
}

const shapes: Record<WagonShape, Draw> = {
  covered: roofed(ROOF, 0x77836a),
  slatted,
  lidded,
  refrigerated: roofed(0xd8d4c4, 0xb2ad9b, 2),
  open: walled(BODY, 0.4),
  'high-open': walled(0x5f3f2d, 0.25),
  hopper,
  stake: stakes,
  flat: deck,
  bolster,
  tank,
  van,
  mail: coach(0x3d4c5e, false),
  compartment: coach(0x82877a, false),
  corridor: coach(0x7c8174, true),
};

export function drawWagon(car: Graphics, v: Vehicle, selected: boolean) {
  if (selected)
    car
      .roundRect(-v.length / 2 - 1, -2.2, v.length + 2, 4.4, 0.4)
      .stroke({ color: SELECTION_COLOR, width: 0.3 });
  const shape =
    wagonClass(v.model)?.shape ??
    (v.kind === 'coach' ? 'compartment' : 'covered');
  shapes[shape](car, v);
}
