import { S9_ENGINE_CENTER, S9_TENDER_CENTER } from '../shared/s9-geometry';
import { optimizeG81Parts } from './g81-render-detail';
import { point, placeAssembly, transform } from './modular/assembly';
import type { Part } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { S9_LAMP_Z } from './s9-anchors';
import { s9Boiler } from './s9-boiler';
import { s9Cab } from './s9-cab';
import { s9Frame } from './s9-frame';
import { s9Gear } from './s9-gear';
import { S9_REST, type S9Motion } from './s9-motion';
import { S9, s9Part } from './s9-spec';
import { s9Tender } from './s9-tender';

export type S9Variant =
  | 'model'
  | 'side'
  | 'front'
  | 'rear'
  | 'engine'
  | 'tender'
  | 'chassis'
  | 'bogie-left'
  | 'bogie-right';

export const S9_ROOTS: Part[] = [
  { id: 's9', origin: point(), shapes: [] },
  {
    id: 's9:engine',
    parent: 's9',
    origin: point(),
    shapes: [],
  },
  {
    id: 's9:tender',
    parent: 's9',
    origin: point(),
    shapes: [],
  },
];

export function s9Parts(variant: S9Variant = 'model', rotation = 0) {
  const parts = [
    ...S9_ROOTS,
    ...s9Frame(rotation),
    ...s9Gear(rotation),
    ...(variant === 'chassis' ? [] : body()),
  ];
  return s9VariantFilter(optimizeG81Parts(parts, 's9:engine'), variant);
}

export function s9VariantFilter(parts: Part[], variant: S9Variant) {
  return parts.filter((p) =>
    variant === 'engine'
      ? !p.parent?.startsWith('s9:tender')
      : variant === 'tender'
        ? p.parent !== 's9:engine' && p.parent !== 's9:leading'
        : true,
  );
}

function body() {
  return [
    ...s9Boiler(),
    ...s9Cab(),
    ...s9Tender(),
    s9Part('lamps:1', lamps(S9.front, S9_LAMP_Z - 0.37)),
    s9Part('lamps:-1', lamps(S9.rear, S9_LAMP_Z - 0.37), 'tender'),
  ];
}

function lamps(x: number, z: number) {
  const out = x > 0 ? 1 : -1;
  return [-1, 1].flatMap((s) => [
    box(x - 0.06, s * 0.95 - 0.06, z, 0.12, 0.12, 0.22, S9.black),
    tube(
      point(x - 0.09, s * 0.95, z + 0.37),
      point(x + 0.09, s * 0.95, z + 0.37),
      0.14,
      S9.black,
    ),
    tube(
      point(x + out * 0.1, s * 0.95, z + 0.37),
      point(x + out * 0.105, s * 0.95, z + 0.37),
      0.105,
      0xe7eadf,
    ),
    ...roundHandle(x, s * 0.95, z + 0.37),
  ]);
}

function roundHandle(x: number, y: number, z: number) {
  const p = (a: number) =>
    point(x, y + 0.075 * Math.cos(a), z + 0.13 + 0.1 * Math.sin(a));
  return Array.from({ length: 8 }, (_, i) =>
    tube(p((i * Math.PI) / 8), p(((i + 1) * Math.PI) / 8), 0.012, S9.black),
  );
}

export function s9Drives(motion: S9Motion, variant: S9Variant) {
  return {
    leadingYaw:
      motion.leadingYaw ??
      (variant === 'bogie-left' ? -0.12 : variant === 'bogie-right' ? 0.12 : 0),
    tenderRearYaw: motion.tenderRearYaw ?? 0,
    tenderFrontYaw: motion.tenderFrontYaw ?? 0,
  };
}

export const s9DisplayOffset = (variant: S9Variant) =>
  variant === 'engine'
    ? -S9_ENGINE_CENTER
    : variant === 'tender'
      ? -S9_TENDER_CENTER
      : 0;

export function placeS9(
  parts: Part[],
  angle: number,
  variant: S9Variant,
  motion: S9Motion,
) {
  const offset = s9DisplayOffset(variant);
  return placeAssembly({ id: 's9', parts }, s9Drives(motion, variant)).map(
    (p) => ({
      ...p,
      position: transform(
        point(p.position.x + offset, p.position.y, p.position.z),
        point(),
        angle,
      ),
      angle: p.angle + angle,
    }),
  );
}

export function placedS9Parts(
  angle = 0,
  variant: S9Variant = 'model',
  motion: S9Motion = S9_REST,
) {
  return placeS9(s9Parts(variant, motion.rotation), angle, variant, motion);
}
