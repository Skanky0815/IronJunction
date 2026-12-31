import { a1Center } from '../shared/saxon-a1';
import { point } from './modular/assembly';
import type { Part } from './modular/assembly';
import { bulkOfVariant, type BulkLoad, type BulkSuffix } from './cargo-bed';

export const OMK = {
  axleBase: 4,
  bodyLength: 6.7,
  innerWidth: 2.45,
  floor: 1.28,
  wallTop: 2.28,
  frameStart: -3.4,
  frameEnd: 4.1,
  center: a1Center,
  length: 8.8,
  doorWidth: 1.5,
};
export const omkPart = (
  id: string,
  shapes: Part['shapes'],
  origin = point(),
): Part => ({ id: `omk:${id}`, parent: 'omk', origin, shapes });

type OmkBody = 'cab' | 'platform';
export type OmkVariant =
  | OmkBody
  | `${OmkBody}${BulkSuffix | 'Bricks' | 'Tiles' | 'Timber' | 'Open' | 'Frame'}`;
export const OMK_VARIANTS: Partial<Record<OmkVariant, string>> = {
  cab: 'Bremserhaus · leer',
  platform: 'Offene Bremserbühne · leer',
  cabOpen: 'Bremserhaus · Türen offen',
  platformOpen: 'Offene Bremserbühne · Türen offen',
  cabClay: 'Bremserhaus · Ton',
  platformClay: 'Bühne · Ton',
  cabBricks: 'Bremserhaus · Ziegel',
  platformBricks: 'Bühne · Ziegel',
  cabTiles: 'Bremserhaus · Dachpfannen',
  platformTiles: 'Bühne · Dachpfannen',
  cabPulp: 'Bremserhaus · Rübenschnitzel',
  platformPulp: 'Bühne · Rübenschnitzel',
  cabCoal: 'Bremserhaus · Kohle',
  platformCoal: 'Offene Bremserbühne · Kohle',
  cabBeets: 'Bremserhaus · Rüben',
  platformBeets: 'Offene Bremserbühne · Rüben',
  cabGravel: 'Bremserhaus · Schotter',
  platformGravel: 'Offene Bremserbühne · Schotter',
  cabTimber: 'Bremserhaus · Rundholz',
  platformTimber: 'Offene Bremserbühne · Rundholz',
  cabFrame: 'Rahmen · Bühne und Bremserhaus',
  platformFrame: 'Rahmen · offene Bremserbühne',
};
export const omkHasCab = (v: string) => v.startsWith('cab');
export const omkIsFrame = (v: string) => v.endsWith('Frame');
export const omkDoorOpen = (v: string) => v.endsWith('Open');
export const omkLoad = (
  v: string,
): BulkLoad | 'bricks' | 'tiles' | 'timber' | 'empty' =>
  v.endsWith('Tiles')
    ? 'tiles'
    : v.endsWith('Bricks')
      ? 'bricks'
      : v.endsWith('Timber')
        ? 'timber'
        : (bulkOfVariant(v) ?? 'empty');

export const omkCouplingTriggers = () =>
  [-1, 1].map((end) => ({
    id: `couplingTrigger${end < 0 ? 'Rear' : 'Front'}`,
    position: point(
      (end < 0 ? OMK.frameStart : OMK.frameEnd) + end * 0.65,
      0,
      1.04,
    ),
    outward: point(end, 0, 0),
    radius: 0.18,
  }));
