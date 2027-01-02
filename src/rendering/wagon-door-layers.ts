import type { Container } from './scene';
import { CLOSED_CARGO_DOORS } from '../simulation/cargo-doors';
import { point, transform, type PlacedPart } from './modular/assembly';
import { gpuModelOf } from './gpu/gpu-routing';
import { omkLayer } from './omk-paint';
import type { MaterialPalette } from './coal-materials';
type Hinge = (
  side: number,
  d: number,
  open: number,
) => { origin: ReturnType<typeof point>; yaw: number };
function leavesFor(
  hingeAt: Hinge,
  root: Container,
  parts: PlacedPart[],
  palette: MaterialPalette,
) {
  return parts
    .filter((p) => p.id.includes(':door:'))
    .map((p) => {
      const [, , side, d] = p.id.split(':').map(Number);
      const local = { ...p, position: point(0, 0, p.position.z) };
      const layer = root.addChild(omkLayer([local], palette, false));
      return {
        layer,
        side,
        d,
        offset: p.position.x - hingeAt(side, d, 0).origin.x,
      };
    });
}
export function wagonDoorLayers(
  hingeAt: Hinge,
  root: Container,
  parts: PlacedPart[],
  palette: MaterialPalette,
) {
  const leaves = leavesFor(hingeAt, root, parts, palette);
  return (yaw: number, doors = CLOSED_CARGO_DOORS) => {
    let changed = false;
    for (const { layer, side, d, offset } of leaves) {
      const open = side === doors.doorSide ? doors.door : 0;
      const hinge = hingeAt(side, d, open);
      const at = transform(
        point(hinge.origin.x + offset, hinge.origin.y),
        point(),
        yaw,
      );
      if (layer.position.x !== at.x || layer.position.y !== at.y)
        changed = true;
      layer.position.set(at.x, at.y);
      changed = gpuModelOf(layer)?.place(0, 0, yaw + hinge.yaw) || changed;
    }
    return changed;
  };
}

export function lidLayers(
  root: Container,
  parts: PlacedPart[],
  palette: MaterialPalette,
) {
  const lids = parts.filter((p) => p.id.includes(':lid:'));
  if (!lids.length) return [];

  const turn = Math.PI / 2;
  return [-1, 1].map((side) => {
    const row = lids
      .filter((p) => p.id.includes(':lid:' + side + ':'))
      .map((p) => ({
        ...p,
        position: transform(p.position, point(), -turn),
        angle: p.angle - turn,
      }));
    const pivot = row[0].position;
    const layer = root.addChild(omkLayer(row, palette, false));
    return { side, pivot, layer };
  });
}
