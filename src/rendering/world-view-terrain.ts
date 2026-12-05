import { LANDSCAPE_RIVER } from './landscape-layout';
import { Graphics } from 'pixi.js';

const RIVER_STROKES = [
  { color: 0x899f7b, width: 39 },
  { color: 0x789f9d, width: 25 },
];

export function drawLandscape(terrain: Graphics) {
  for (const stroke of RIVER_STROKES) {
    terrain.moveTo(LANDSCAPE_RIVER[0][0], LANDSCAPE_RIVER[0][1]);
    for (const p of LANDSCAPE_RIVER)
      terrain.bezierCurveTo(p[2], p[3], p[4], p[5], p[6], p[7]);
    terrain.stroke(stroke);
  }
}
