import { wagonCoupling } from './goods-wagon-coupling';
import { point, type Part } from './modular/assembly';
import { box, surface, tube } from './platform-primitives';
import { S9, s9Part } from './s9-spec';
import { s9Brakes } from './s9-brakes';
import {
  s9Axles,
  s9LeadingBogie,
  s9TenderBogies,
  s9TrailingAxle,
  s9Wheels,
} from './s9-wheels';

export function s9Frame(rotation = 0): Part[] {
  return [
    ...[-1, 1].map((s) => s9Part(`frame-cheek:${s}`, cheek(s))),
    s9Part('frame-crossmembers', crossmembers()),
    s9Part('running-boards', [-1, 1].flatMap(runningBoard)),
    s9Part('front-platform', frontPlatform()),
    s9Axles('driving-axles', S9.axles, S9.radius),
    s9Part('driving-boxes', S9.axles.flatMap(axleBoxes)),
    ...s9Brakes(),
    ...s9WheelSets(rotation),
    s9Part('tender-frame', tenderFrame(), 'tender'),
    ...[-1, 1].flatMap(ends),
  ];
}

export function s9WheelSets(rotation: number, unit?: 'engine' | 'tender') {
  const small = (rotation * S9.radius) / 0.5;
  const parts: Part[] = [];
  if (unit !== 'tender')
    parts.push(
      ...s9DrivingWheels(rotation),
      ...s9LeadingBogie(small),
      ...s9TrailingAxle((rotation * S9.radius) / S9.trailingRadius),
    );
  if (unit !== 'engine') parts.push(...s9TenderBogies(small));
  return parts;
}

export const s9DrivingWheels = (rotation = 0) =>
  s9Wheels(S9.axles, S9.radius, { driven: true, spokes: 20 }, rotation);

function cheek(s: number) {
  const y = s * 0.57 - 0.07;
  return [
    box(S9.joint, y, 0.7, 3.6, 0.14, 0.85, S9.red),
    box(S9.joint + 3.6, y, 0.6, 4.6, 0.14, 1.12, S9.red),
    box(S9.joint + 8.2, y, 0.9, 2.4, 0.14, 0.82, S9.red),
    box(
      S9.joint + 10.6,
      y,
      0.92,
      S9.smokeboxFront - S9.joint - 10.6,
      0.14,
      0.8,
      S9.red,
    ),
    box(
      S9.smokeboxFront,
      y,
      S9.bufferZ - 0.14,
      S9.front - S9.smokeboxFront,
      0.14,
      0.28,
      S9.red,
    ),
  ];
}

function crossmembers() {
  return [S9.joint + 0.05, 1.4, 3.67, 6.1, S9.leadingCenter, 9.05].map((x) =>
    box(x - 0.07, -0.64, x > 9 ? 0.98 : 1.44, 0.14, 1.28, 0.12, S9.red),
  );
}

function axleBoxes(x: number) {
  return [-1, 1].flatMap((s) => [
    box(
      x - 0.18,
      s * 0.58 - 0.095,
      S9.radius - 0.26,
      0.36,
      0.19,
      0.44,
      S9.darkRed,
    ),
    box(
      x - 0.5,
      s * 0.58 - 0.09,
      S9.radius + 0.24,
      1.0,
      0.18,
      0.06,
      S9.darkRed,
    ),
  ]);
}

function runningBoard(s: number) {
  const y = s > 0 ? 0.86 : -1.46,
    edge = s * 1.44 - 0.02,
    front = S9.smokeboxFront;
  return [
    topBlack(
      box(
        S9.cabFront,
        y,
        S9.deckZ - 0.05,
        front - S9.cabFront,
        0.6,
        0.05,
        S9.red,
      ),
    ),
    box(
      S9.cabFront,
      edge,
      S9.deckZ - 0.16,
      front - S9.cabFront,
      0.04,
      0.16,
      S9.red,
    ),
  ];
}

function frontPlatform() {
  return [...smokeboxApron()];
}

function smokeboxApron() {
  const back = S9.smokeboxFront - 0.15,
    front = S9.front - 0.25,
    beam = S9.front - 0.08;
  return [
    ...plate(
      { x: back, z: 1.82, half: 0.55 },
      { x: front, z: 1.82, half: 0.55 },
    ),
    ...plate(
      { x: back + 0.45 * (front - back), z: 1.82, half: 0.55 },
      { x: beam, z: S9.bufferZ + 0.14, half: 0.85 },
    ),
    ...[-1, 1].map((s) =>
      tube(
        point(S9.smokeboxFront, s * 0.87, S9.boilerZ),
        point(S9.front - 0.12, s * 0.95, 1.62),
        0.023,
        S9.black,
      ),
    ),
  ];
}

type PlateEnd = { x: number; z: number; half: number };

function plate(a: PlateEnd, b: PlateEnd) {
  const t = 0.03,
    at = (e: PlateEnd, s: number, dz = 0) => point(e.x, s * e.half, e.z - dz),
    edge = (s: number) => [at(a, s), at(b, s), at(b, s, t), at(a, s, t)];
  return [
    surface([at(a, -1), at(b, -1), at(b, 1), at(a, 1)], S9.black),
    surface(edge(1), S9.black),
    surface(edge(-1).reverse(), S9.black),
  ];
}

function tenderFrame() {
  const from = S9.rear + 0.08,
    length = S9.tenderFront - from;
  return [
    ...[-1, 1].map((s) =>
      topBlack(
        box(
          from,
          s * 1.32 - 0.07,
          S9.bufferZ - 0.14,
          length,
          0.14,
          1.18 - S9.bufferZ,
          S9.red,
        ),
      ),
    ),
    box(from, -1.25, 0.9, length, 2.5, 0.1, S9.red),
    tube(
      point(S9.tenderFront - 0.25, 0, 1.05),
      point(S9.joint + 0.25, 0, 1.05),
      0.06,
      S9.black,
    ),
  ];
}

function ends(end: number): Part[] {
  const x = end > 0 ? S9.front : S9.rear,
    parent = end > 0 ? 'engine' : 'tender';
  return [
    s9Part(`buffer-beam:${end}`, endBeam(x, end), parent),
    s9Part(`coupling:${end}`, wagonCoupling(), parent, point(x)),
  ];
}

function endBeam(x: number, end: number) {
  const z = S9.bufferZ;
  return [
    end < 0
      ? topBlack(box(x - 0.08, -1.35, z - 0.14, 0.16, 2.7, 0.28, S9.red))
      : box(x - 0.08, -1.35, z - 0.14, 0.16, 2.7, 0.28, S9.red),
    ...[-1, 1].flatMap((s) => [
      tube(
        point(x, s * 0.875, z),
        point(x + end * 0.4, s * 0.875, z),
        0.1,
        S9.red,
      ),
      tube(
        point(x + end * 0.38, s * 0.875, z),
        point(x + end * 0.61, s * 0.875, z),
        0.06,
        S9.black,
      ),
      tube(
        point(x + end * 0.6, s * 0.875, z),
        point(x + end * 0.65, s * 0.875, z),
        0.23,
        S9.black,
      ),
    ]),
  ];
}

const topBlack = (shape: ReturnType<typeof box>) => ({
  ...shape,
  faceStyles: { zMax: { color: S9.black } },
});
