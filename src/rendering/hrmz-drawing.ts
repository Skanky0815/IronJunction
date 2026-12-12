import { type Railway } from '../shared/railways';
import { releaseHrmzResources } from './hrmz-resources';
import { Container } from 'pixi.js';
import type { MaterialPalette } from './coal-materials';
import { coachLayer } from './compartment-coach-paint';
import { omkPalette } from './omk-paint';
import { point } from './modular/assembly';
import { hrmzLongLogs } from './hrmz-cargo';
import { hrmzMovingWagon } from './hrmz-moving-wagon';
import { registerHrmzMotion, updateHrmzMotion } from './hrmz-motion';
export function createHrmz(
  materials: MaterialPalette,
  angle = 0,
  side = false,
  mode = 'empty',
  fraction = 1,
  mark: Railway = 'preussen',
) {
  const object = new Container({ label: 'hrmz:' + mode }),
    pair = mode.startsWith('pair'),
    cab = mode.endsWith(':cab'),
    loaded = pair && !mode.startsWith('pair-empty');
  const palette = {
      ...omkPalette(materials),
      timber: materials.timber ?? materials.sawmillBoard,
    },
    wagons = pair
      ? [
          hrmzMovingWagon(cab, loaded, palette, side, mark),
          hrmzMovingWagon(false, loaded, palette, side, mark),
        ]
      : [hrmzMovingWagon(cab, false, palette, side, mark)];
  object.addChild(...wagons.map((w) => w.object));
  if (loaded) object.addChild(cargo(palette, cab, angle, side, fraction));
  registerHrmzMotion(object, { angle, pair, cab, wagons });
  updateHrmzMotion(object, initialMotion(mode));
  return releaseHrmzResources(object);
}

function cargo(
  palette: MaterialPalette,
  cab: boolean,
  angle: number,
  side: boolean,
  fraction: number,
) {
  return coachLayer(
    hrmzLongLogs(cab ? 0.45 : 0, fraction).map((p) => ({
      ...p,
      position: point(),
      angle,
    })),
    palette,
    side,
  );
}

function initialMotion(mode: string) {
  return {
    wheelAngle: 0,
    bolster: mode.startsWith('turned') ? Math.PI / 6 : 0,
    bend: mode.startsWith('pair-curve') ? Math.PI / 12 : 0,
  };
}
