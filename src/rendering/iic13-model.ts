import { point, placeAssembly, transform, type Part } from './modular/assembly';
import { coveredCargo, type CoveredLoad } from './covered-cargo';
import { g10Doors } from './g10-doors';
import { g10BrakeCab } from './g10-brake-cab';
import { iic13Frame } from './iic13-frame';
import { iic13RunningGear } from './iic13-gear';
import { iic13Walls } from './iic13-walls';
import { iic13Roof } from './iic13-roof';
import { iic13Anchors, iic13LampSockets } from './iic13-anchors';
import {
  IIC13 as G,
  IIC13_DOOR_TRAVEL,
  iic13Adopt,
  stillIic13,
  type Iic13Motion,
} from './iic13-spec';

const CAB_OFFSET = G.body / 2 - 3.64;
export type Iic13Load = boolean | CoveredLoad;
export function iic13Parts(
  loaded: Iic13Load = false,
  motion = stillIic13(),
): Part[] {
  const load =
    typeof loaded === 'boolean' ? (loaded ? 'crates' : 'empty') : loaded;
  return [
    { id: 'iic13', origin: point(), shapes: [], anchors: iic13Anchors() },
    ...iic13Frame(),
    ...iic13RunningGear(),
    ...iic13Walls(),
    ...doors(motion),
    ...iic13LampSockets(),
    ...iic13Roof(),
    ...iic13Adopt(g10BrakeCab(), CAB_OFFSET),
    ...iic13Adopt(coveredCargo(load, G.body)),
  ];
}
function doors(motion: Iic13Motion) {
  const sliding = g10Doors(false).filter((p) => !p.id.includes('door-step'));
  return iic13Adopt(sliding).map((p) => {
    const side = Number(p.id.split(':').at(-1));
    const open =
      /:door:-?1$/.test(p.id) && (!motion.doorSide || motion.doorSide === side)
        ? Math.max(0, Math.min(1, motion.door))
        : 0;
    return { ...p, origin: point(p.origin.x + open * IIC13_DOOR_TRAVEL) };
  });
}
export function placedIic13(
  loaded: Iic13Load = false,
  angle = 0,
  motion: Iic13Motion = stillIic13(),
) {
  return placeAssembly(
    { id: 'iic13', parts: iic13Parts(loaded, motion) },
    {},
  ).map((p) => ({
    ...p,
    position: transform(p.position, point(), angle),
    angle: p.angle + angle,
  }));
}
