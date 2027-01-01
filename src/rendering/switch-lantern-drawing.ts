import { currentLift, gpuLift } from './gpu/gpu-routing';
import { facesCamera } from './gpu/gpu-routing';
import { Container } from './scene';
import { ModelLayer } from './model-layer';
import { paintAssemblyParts, paintAssemblyInOrder } from './modular/drawing';
import { switchLanternParts, lanternAngle } from './switch-lantern-model';
import type { LanternSide, LanternForm } from './switch-lantern-symbols';
import type { PlacedPart } from './modular/assembly';
import type { MaterialPalette } from './coal-materials';

export function createSwitchLanternPreview(
  side: LanternSide,
  branch: boolean,
  elapsed: number | null,
  yaw: number,
  materials: MaterialPalette,
  hand: false | LanternSide = false,
) {
  const drawable = createSwitchLantern(side, yaw, materials, hand);
  drawable.paint(lanternAngle(side, branch, elapsed));
  drawable.root.label = `switch-lantern:${side < 0 ? 'left' : 'right'}:${branch ? 'branch' : 'straight'}`;
  return drawable.root;
}

export function createSwitchLantern(
  side: LanternSide,
  yaw: number,
  materials: MaterialPalette,
  hand: false | LanternSide = false,
  form: LanternForm = 'turnout',
) {
  const root = new Container(),
    body = new ModelLayer(),
    symbols = new ModelLayer(),
    lift = currentLift();
  root.addChild(body, symbols);
  return {
    root,
    paint: (angle: number) =>
      gpuLift(lift, () =>
        paintLantern(
          body,
          symbols,
          switchLanternParts(side, angle, yaw, hand, form),
          materials,
        ),
      ),
  };
}

function paintLantern(
  body: ModelLayer,
  symbols: ModelLayer,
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
      (p) => p.id.startsWith('lantern-face') && facesCamera(p.angle),
    ),
    materials,
  );
}
