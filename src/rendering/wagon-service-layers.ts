import { CLOSED_CARGO_DOORS, type CargoDoors } from '../simulation/cargo-doors';
import { point, type PlacedPart } from './modular/assembly';
import { tube, box } from './platform-primitives';
import { gpuModelOf } from './gpu/gpu-routing';
import { omkLayer, paintOmkLayer } from './omk-paint';
import type { MaterialPalette } from './coal-materials';
import type { Container } from './scene';
import { RAIL_LEVEL } from './track-style';

type PartsAt = (
  parts: PlacedPart[],
  side: number,
  open: number,
) => PlacedPart[];
export function serviceLayers(at: PartsAt) {
  return (root: Container, parts: PlacedPart[], palette: MaterialPalette) => {
    const layers = [-1, 1].map((side) => ({
      side,
      last: 0,
      layer: root.addChild(omkLayer(at(parts, side, 0), palette, false)),
    }));
    return (yaw: number, state: CargoDoors = CLOSED_CARGO_DOORS) => {
      let changed = false;
      for (const item of layers) {
        const open = state.doorSide === item.side ? state.door : 0;
        if (open !== item.last) {
          paintOmkLayer(item.layer, at(parts, item.side, open), palette, false);
          item.last = open;
          changed = true;
        }
        changed = gpuModelOf(item.layer)?.place(0, 0, yaw) || changed;
      }
      return changed;
    };
  };
}
export function hoseShapes(x: number, s: number, tar: boolean) {
  const floor = 0.072 - RAIL_LEVEL;
  const at = (y: number, z: number, dx = 0) => point(x + dx, s * y, z);
  const path = [
    at(1.39, 0.81),
    at(1.66, 0.81),
    at(1.82, 0.74, 0.03),
    at(1.99, 0.53, 0.12),
    at(2.15, 0.06, 0.32),
    at(2.34, floor + 0.1, 0.54),
    at(2.55, floor, 0.76),
    at(2.89, floor, 1.08),
    at(3.12, floor + 0.12, 1.2),
    at(3.12, floor + 0.38, 1.2),
  ];
  const ring = tar ? 0xb15b34 : 0xbba463;
  return [
    ...path
      .slice(1)
      .map((b, i) => tube(path[i], b, tar ? 0.071 : 0.057, 0x292827)),
    tube(at(1.38, 0.81), at(1.54, 0.81), 0.091, ring),
    tube(at(1.52, 0.81), at(1.57, 0.81), 0.101, 0x464c47),
    box(x + 0.96, s * 3.12 - 0.24, -RAIL_LEVEL, 0.48, 0.48, 0.09, 0x555650),
    tube(at(3.12, floor, 1.2), at(3.12, floor + 0.23, 1.2), 0.118, 0x414542),
    tube(at(3.12, floor + 0.22, 1.2), at(3.12, floor + 0.31, 1.2), 0.133, ring),
  ];
}
export function tankService(
  parts: PlacedPart[],
  root: Container,
  palette: MaterialPalette,
) {
  const x = parts.find((p) => p.id === 'kessel')!.anchors!.outlet.x;
  const layer = root.addChild(omkLayer([], palette, false));
  layer.visible = false;
  let last = 0;
  return (yaw: number, state: CargoDoors = CLOSED_CARGO_DOORS) => {
    const side = state.door > 0.01 ? state.doorSide : 0;
    const next = side * (state.tar ? 2 : 1);
    const changed = last !== next;
    last = next;
    layer.visible = !!side;
    if (!side) return changed;
    if (changed)
      paintOmkLayer(layer, [hosePart(x, side, !!state.tar)], palette, false);
    return gpuModelOf(layer)?.place(0, 0, yaw) || changed;
  };
}
function hosePart(x: number, side: number, tar: boolean) {
  return {
    id: 'kessel:hose',
    position: point(),
    origin: point(),
    angle: 0,
    shapes: hoseShapes(x, side, tar),
  };
}
