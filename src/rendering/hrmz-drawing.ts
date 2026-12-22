import { bay339Numbers } from './bay339';
import { BAY339_LENGTH } from '../shared/bay339';
import { type Railway } from '../shared/railways';
import { releaseHrmzResources } from './hrmz-resources';
import { Container } from './scene';
import type { MaterialPalette } from './coal-materials';
import { coachLayer } from './compartment-coach-paint';
import { omkPalette } from './omk-paint';
import { point } from './modular/assembly';
import { hrmzLongLogs, logInset } from './hrmz-cargo';
import { hrmzMovingWagon } from './hrmz-moving-wagon';
import { registerHrmzMotion, updateHrmzMotion } from './hrmz-motion';
export function createHrmz(
  materials: MaterialPalette,
  angle = 0,
  side = false,
  mode = 'empty',
  fraction = 1,
  mark: Railway = 'preussen',
  number?: string,
) {
  const object = new Container({ label: 'hrmz:' + mode }),
    pair = mode.startsWith('pair'),
    cab = mode.endsWith(':cab'),
    loaded = pair && !mode.startsWith('pair-empty');
  const palette = wagonPalette(materials);
  const bay = mode.includes(':bay339'),
    numbers = bay ? bay339Numbers(number, cab) : [];
  const wagon = (braked: boolean, index: number) =>
    hrmzMovingWagon(braked, loaded, palette, side, mark, numbers[index]);
  const wagons = pair ? [wagon(cab, 0), wagon(false, 1)] : [wagon(cab, 0)];
  object.addChild(...wagons.map((w) => w.object));
  if (loaded) {
    const logs = cargo(palette, cab, bay, angle, side, fraction);
    object.addChildAt(logs, side ? 0 : wagons.length);
  }
  const length = bay ? BAY339_LENGTH : undefined;
  const motion = { angle, pair, cab, wagons, length };
  registerHrmzMotion(object, motion);
  updateHrmzMotion(object, initialMotion(mode));
  return releaseHrmzResources(object);
}

function cargo(
  palette: MaterialPalette,
  cab: boolean,
  bay: boolean,
  angle: number,
  side: boolean,
  fraction: number,
) {
  return coachLayer(
    hrmzLongLogs(logInset(cab, bay), fraction, bay).map((p) => ({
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
    bend: 0,
  };
}

function wagonPalette(materials: MaterialPalette) {
  return {
    ...omkPalette(materials),
    timber: materials.timber ?? materials.sawmillBoard,
  };
}
