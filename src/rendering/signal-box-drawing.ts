import { facesCamera } from './gpu/gpu-routing';
import { SIGN_BIAS, createLegends, wallSpec } from './lettering/lettering';
import { Container } from './scene';
import { ModelLayer } from './model-layer';
import type { PlacedPart } from './modular/assembly';
import { point, HEIGHT_SLANT } from './modular/assembly';
import type { MaterialPalette } from './coal-materials';
import { paintAssemblyParts, paintAssemblyInOrder } from './modular/drawing';
import { placedSignalBoxParts } from './signal-box-model';
import { signalBoxLayout } from './signal-box-layout';
import type { SignalBoxVariant } from './signal-box-layout';
import { sandRects } from './sand-ground';

const roofFixture = (p: PlacedPart) => /:(chimney|telegraph)$/.test(p.id);
const roofPart = (p: PlacedPart) =>
  /:(roof|ridge)$/.test(p.id) || roofFixture(p);
const stairPart = (p: PlacedPart) => p.id.endsWith(':stairs');

export function createSignalBox(
  variant: SignalBoxVariant,
  materials: MaterialPalette,
  angle = 0,
  name = variant === 'bridge' ? 'Wo' : variant === 'compact' ? 'Bw' : 'Fw',
  ground = true,
) {
  const object = new Container(),
    parts = placedSignalBoxParts(variant, angle);
  if (ground && !['stairs', 'roof'].includes(variant))
    addGround(object, variant, angle, materials);
  if (variant === 'stairs') paint(object, parts.filter(stairPart), materials);
  else {
    if (variant !== 'roof')
      paintBody(object, parts, materials, variant, angle, name);
    if (variant !== 'body') paintRoof(object, parts, materials);
  }
  object.label = `scenery:signal-box:${variant}`;
  return object;
}

function paintRoof(
  object: Container,
  parts: PlacedPart[],
  materials: MaterialPalette,
) {
  paint(
    object,
    parts.filter((p) => roofPart(p) && !roofFixture(p)),
    materials,
  );
  paint(object, parts.filter(roofFixture), materials);
}

function paintBody(
  object: Container,
  parts: PlacedPart[],
  materials: MaterialPalette,
  variant: SignalBoxVariant,
  angle: number,
  name: string,
) {
  const stairs = parts.filter(stairPart);
  const frontStair = Math.sin(angle) > 1e-6;
  if (!frontStair) paint(object, stairs, materials);
  paint(
    object,
    parts.filter(
      (p) => !roofPart(p) && !stairPart(p) && !p.id.includes(':opening:'),
    ),
    materials,
  );
  paint(
    object,
    parts.filter((p) => p.id.includes(':opening:') && facesCamera(p.angle)),
    materials,
    true,
  );
  if (frontStair) paint(object, stairs, materials);
  addName(object, variant, angle, name);
}

function paint(
  object: Container,
  parts: PlacedPart[],
  materials: MaterialPalette,
  ordered = false,
) {
  const g = new ModelLayer();
  if (ordered) paintAssemblyInOrder(g, parts, materials);
  else paintAssemblyParts(g, parts, true, materials, true, false);
  object.addChild(g);
}

function addGround(
  object: Container,
  variant: SignalBoxVariant,
  angle: number,
  materials: MaterialPalette,
) {
  object.addChild(sandRects(signalBoxGroundRects(variant), angle, materials));
}

export function signalBoxGroundRects(variant: SignalBoxVariant) {
  const d = signalBoxLayout(variant);
  if (d.bridge)
    return [
      { x: 10.1, y: -2.7, w: 5.2, h: 5.4 },
      { x: -13.6, y: -2.6, w: 2.2, h: 5.2 },
    ];
  return [
    { x: -d.width / 2 - 0.4, y: -2.7, w: d.width + 2.4, h: 5.5 },
    { x: d.upperWidth / 2, y: 1.7, w: 1.5, h: 3.2 },
  ];
}

function addName(
  object: Container,
  variant: SignalBoxVariant,
  angle: number,
  text: string,
) {
  const d = signalBoxLayout(variant),
    legends = createLegends(object);
  for (const side of [-1, 1])
    legends.add(
      { text, fill: 0x30382f, anchor: [0.5, 0.5] },
      wallSpec(
        point(0, side * (d.depth / 2 + 0.14), d.bridge ? 7.89 : 2.64),
        angle,
        side,
        0.014,
        0.006 / HEIGHT_SLANT,
        SIGN_BIAS,
      ),
    );
  legends.mount();
}
