import { Container, Graphics } from 'pixi.js';
import { paintAssemblyParts, paintAssemblyInOrder } from './modular/drawing';
import { switchLanternParts, lanternAngle } from './switch-lantern-model';
import type { LanternSide } from './switch-lantern-symbols';
import type { PlacedPart } from './modular/assembly';
import type { MaterialPalette } from './coal-materials';

export function createSwitchLanternPreview(
  side: LanternSide,
  branch: boolean,
  elapsed: number | null,
  yaw: number,
  materials: MaterialPalette,
) {
  const root = new Container(),
    body = new Graphics(),
    symbols = new Graphics();
  const parts = switchLanternParts(
    side,
    lanternAngle(side, branch, elapsed),
    yaw,
  );
  paintLantern(body, symbols, parts, materials);
  root.addChild(body, symbols);
  root.label = `switch-lantern:${side < 0 ? 'left' : 'right'}:${branch ? 'branch' : 'straight'}`;
  return root;
}

function paintLantern(
  body: Graphics,
  symbols: Graphics,
  parts: PlacedPart[],
  materials: MaterialPalette,
) {
  paintAssemblyParts(
    body,
    parts.filter((p) => !p.id.startsWith('lantern-face')),
    true,
    materials,
    true,
    false,
  );
  paintAssemblyInOrder(
    symbols,
    parts.filter(
      (p) => p.id.startsWith('lantern-face') && Math.cos(p.angle) > 1e-6,
    ),
    materials,
  );
}
