import { crown } from './crown';
import {
  bavarianBlue,
  bavarianGold,
  bavarianInk,
  bavarianWhite,
} from './bavaria';
import type { Railway } from '../../../shared/railways';
import { coachField, coachGold, coachInk } from './coach';
import { imperialBrass, locoBrass, locoLight } from './locomotive';
import { dot, text, enamel, type Pen } from './drawing';
import { postField, postInk } from './post';
import { prussianInk } from './prussia';
import { badenGold, badenInk, badenRed, saxonInk } from './states';

const black = 0x191917;
const ivory = 0xe9e6d9;
const layers = {
  saxonCrown: [0xe6c184, (c: Pen) => crown(c, 1, 116)],
  mecklenburgInk: [ivory, (ctx: Pen) => text(ctx, 'M.F.F.E.', 60, 32, 31, 116)],
  oldenburgInk: [ivory, (ctx: Pen) => text(ctx, 'G.O.E.', 60, 32, 31, 116)],
  elsassInk: [ivory, (ctx: Pen) => text(ctx, 'E.L.', 60, 32, 31, 116)],
  postField: [0xd9e1df, postField],
  postInk: [0x141923, postInk],
  locoField: [0x202126, (ctx: Pen) => dot(ctx, 60, 60, 59)],
  imperialBrass: [0xd5b36c, imperialBrass],
  locoBrass: [0xd5b36c, locoBrass],
  locoLight: [0xffedb5, locoLight],
  coachField: [ivory, coachField],
  coachGold: [0xd6ac50, coachGold],
  coachInk: [black, coachInk],
  swabianInk: [0xf3e7c8, (ctx: Pen) => text(ctx, 'K.W.St.E.', 60, 32, 31, 116)],
  prussianWhite: [ivory, (ctx: Pen) => enamel(ctx, 100)],
  prussianInk: [black, prussianInk],
  bavarianWhite: [0xfaf9ee, bavarianWhite],
  bavarianBlue: [0x55bade, bavarianBlue],
  bavarianGold: [0xf3cb43, bavarianGold],
  bavarianInk: [0x273333, bavarianInk],
  saxonInk: [0xf3e7c8, saxonInk],
  badenGold: [0xe7be55, badenGold],
  badenRed: [0xb33227, badenRed],
  badenInk: [0x433425, badenInk],
} as const;

export const marks = {
  saxonCrown: {
    name: 'Sachsen · Wagenkrone',
    height: 68,
    layers: ['saxonCrown'],
  },
  mecklenburg: { name: 'Mecklenburg', height: 42, layers: ['mecklenburgInk'] },
  oldenburg: { name: 'Oldenburg', height: 42, layers: ['oldenburgInk'] },
  elsass: { name: 'Elsaß-Lothringen', height: 42, layers: ['elsassInk'] },
  reichspost: {
    name: 'Reichspost',
    height: 154,
    layers: ['postField', 'postInk'],
  },
  elsassLoco: {
    name: 'E.L. · Lok',
    height: 120,
    layers: ['locoField', 'imperialBrass', 'locoLight'],
  },
  preussenLoco: {
    name: 'K.P.E.V. · Lok',
    height: 120,
    layers: ['locoField', 'locoBrass', 'locoLight'],
  },
  preussenCoach: {
    name: 'K.P.E.V. · Reisezug',
    height: 162,
    layers: ['coachField', 'coachGold', 'coachInk'],
  },
  wuerttemberg: { name: 'Württemberg', height: 42, layers: ['swabianInk'] },
  preussen: {
    name: 'Preußen',
    height: 100,
    layers: ['prussianWhite', 'prussianInk'],
  },
  bayern: {
    name: 'Bayern',
    height: 222,
    layers: ['bavarianWhite', 'bavarianBlue', 'bavarianGold', 'bavarianInk'],
  },
  sachsen: { name: 'Sachsen', height: 132, layers: ['saxonInk'] },
  baden: {
    name: 'Baden',
    height: 174,
    layers: ['badenGold', 'badenRed', 'badenInk'],
  },
} as const;

export type Mark = keyof typeof marks;
export type MarkLayer = keyof typeof layers;
export const markIds = Object.keys(marks) as Mark[];
export const administrations: Railway[] = [
  'preussen',
  'bayern',
  'sachsen',
  'baden',
];
export const markLayers = Object.keys(layers) as MarkLayer[];
export const ink = (layer: MarkLayer) => layers[layer][0];

export function drawMask(
  ctx: Pen,
  layer: MarkLayer,
  height: number,
  size: number,
) {
  ctx.save();
  ctx.scale(size / 120, size / height);
  ctx.lineJoin = ctx.lineCap = 'round';
  layers[layer][1](ctx);
  ctx.restore();
}

const cache = new Map<string, HTMLCanvasElement>();
export function markCanvas(mark: Mark, tint?: number) {
  const key = tint === undefined ? mark : mark + ':' + tint;
  const cached = cache.get(key);
  if (cached) return cached;
  const { height, layers } = marks[mark];
  const canvas = document.createElement('canvas');
  canvas.width = 360;
  canvas.height = height * 3;
  const mask = document.createElement('canvas');
  mask.width = mask.height = 512;
  const ctx = mask.getContext('2d')!;
  const target = canvas.getContext('2d')!;
  for (const layer of layers) {
    ctx.clearRect(0, 0, 512, 512);
    ctx.fillStyle = ctx.strokeStyle =
      '#' + (tint ?? ink(layer)).toString(16).padStart(6, '0');
    drawMask(ctx, layer, height, 512);
    target.drawImage(mask, 0, 0, canvas.width, canvas.height);
  }
  cache.set(key, canvas);
  return canvas;
}
