import type { Graphics } from 'pixi.js';
import type { WorldContext } from './world-view-types';

const RIVER_STROKES = [
  { color: 0x899f7b, width: 39 },
  { color: 0x789f9d, width: 25 },
];

export function drawLandscape(terrain: Graphics) {
  terrain.rect(-2000, -2000, 5500, 5000).fill(0xa6b58c);
  terrain.poly([15, 55, 390, 35, 410, 195, 32, 220]).fill(0xbbbf8c);
  terrain.poly([50, 630, 400, 630, 455, 865, 0, 865]).fill(0xc0b78a);
  terrain.poly([880, 640, 1380, 670, 1500, 880, 820, 880]).fill(0xb7bd8c);
  for (let i = 0; i < 20; i++)
    terrain
      .moveTo(35, 65 + i * 7)
      .lineTo(390, 45 + i * 7)
      .stroke({ color: 0x9ca775, width: 1, alpha: 0.4 });
  for (let i = 0; i < 23; i++)
    terrain
      .moveTo(45 + i * 15, 640)
      .lineTo(95 + i * 15, 850)
      .stroke({ color: 0xa69b70, width: 1.5, alpha: 0.4 });
  for (const stroke of RIVER_STROKES)
    terrain
      .moveTo(690, -80)
      .bezierCurveTo(700, 80, 900, 60, 870, 150)
      .bezierCurveTo(850, 200, 940, 230, 1060, 210)
      .bezierCurveTo(1270, 160, 1390, -20, 1600, 20)
      .stroke(stroke);
  drawRoads(terrain);
}

function drawRoads(terrain: Graphics) {
  const road = (p: number[]) => {
    terrain.poly(p, false).stroke({ color: 0x8e977e, width: 17 });
    terrain.poly(p, false).stroke({ color: 0xc9c6ae, width: 12 });
  };
  road([-30, 250, 180, 250, 280, 225, 520, 225, 810, 225, 960, 270, 1440, 270]);
  road([1160, 270, 1160, 590, 1800, 590]);
  road([1260, 270, 1260, 160]);
}

const PLATFORM_EDGE = 350 - 1.65;
const PLATFORM_WIDTH = 4;

export function drawStationApron(terrain: Graphics) {
  const back = PLATFORM_EDGE - PLATFORM_WIDTH;
  terrain
    .roundRect(360, 320, 660, 42, 6)
    .fill({ color: 0xb8b8a0, alpha: 0.55 });
  terrain.roundRect(520, back, 180, PLATFORM_WIDTH, 0.6).fill(0xc8bf9f);
  terrain
    .moveTo(522, PLATFORM_EDGE - 0.3)
    .lineTo(698, PLATFORM_EDGE - 0.3)
    .stroke({ color: 0xe6dfc6, width: 0.6 });
  for (let x = 528; x < 696; x += 12)
    terrain
      .moveTo(x, back + 0.5)
      .lineTo(x, PLATFORM_EDGE - 0.8)
      .stroke({ color: 0xb1a78e, width: 0.3 });
  terrain.rect(540, back + 0.8, 7, 1.4).fill(0x776853);
  terrain.rect(665, back + 0.8, 7, 1.4).fill(0x776853);
}

export function drawBuilding(
  terrain: Graphics,
  x: number,
  y: number,
  [w, h]: [number, number],
  color: number,
) {
  terrain.rect(x + 5, y + 5, w, h).fill({ color: 0x364735, alpha: 0.2 });
  terrain.rect(x, y, w, h).fill(color);
  terrain.rect(x + 3, y + 3, w - 6, h - 6).fill(0x90968b);
  terrain
    .moveTo(x + w / 2, y + 3)
    .lineTo(x + w / 2, y + h - 3)
    .stroke({ color: 0xc2c4b5, width: 0.7 });
}

export function drawEngineShed(terrain: Graphics) {
  terrain.roundRect(-340, 447, 85, 49, 3).fill(0xb7ad8e);
  drawBuilding(terrain, -338, 446, [65, 17], 0x945f43);
  terrain.rect(-338, 482, 65, 7).fill(0x945f43);
  terrain
    .moveTo(-272, 463)
    .lineTo(-266, 457)
    .moveTo(-272, 482)
    .lineTo(-266, 488)
    .stroke({ color: 0x5d4939, width: 2 });
  terrain.rect(-253, 486, 30, 18).fill(0x756653);
  terrain.rect(-250, 489, 24, 12).fill(0x393e35);
  for (let i = 0; i < 5; i++)
    terrain.circle(-247 + i * 5, 494, 3).fill(0x494c3e);
  terrain.circle(-228, 430, 9).fill(0x687b75);
  terrain.circle(-228, 430, 6).fill(0x91a59a);
}

export function drawIndustryYards(ctx: WorldContext) {
  const { terrain } = ctx.layers;
  for (let i = 0; i < 8; i++) {
    terrain.roundRect(1495 + i * 19, 132, 14, 16, 2).fill(0x9b8968);
    terrain
      .moveTo(1497 + i * 19, 137)
      .lineTo(1507 + i * 19, 137)
      .stroke({ color: 0xc5ac7e, width: 0.7 });
  }
  for (let i = 0; i < 4; i++)
    terrain
      .circle(1745 + i * 9, 490 + ctx.random() * 20, 10 + ctx.random() * 5)
      .fill(0x969b8d);
}
