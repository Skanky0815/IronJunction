import { facesCamera } from './gpu/gpu-routing';
import { gpuActive } from './gpu/gpu-routing';
import { liveDecal, wallSpec } from './live-decals';
import { Container, Graphics, Text, Matrix } from 'pixi.js';
import type { PlacedPart } from './modular/assembly';
import { point, transform, project } from './modular/assembly';
import type { MaterialPalette } from './coal-materials';
import { paintAssemblyParts, paintAssemblyInOrder } from './modular/drawing';
import { placedSignalBoxParts } from './signal-box-model';
import { signalBoxLayout } from './signal-box-layout';
import type { SignalBoxVariant } from './signal-box-layout';
import { sandRects } from './sand-ground';

const roofPart = (p: PlacedPart) => /:(roof|ridge|chimney)$/.test(p.id);
const stairPart = (p: PlacedPart) => p.id.endsWith(':stairs');

export function createSignalBox(
  variant: SignalBoxVariant,
  materials: MaterialPalette,
  angle = 0,
  name = variant === 'compact' ? 'Ai' : 'Fw',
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
    parts.filter((p) => roofPart(p) && !p.id.endsWith(':chimney')),
    materials,
  );
  paint(
    object,
    parts.filter((p) => p.id.endsWith(':chimney')),
    materials,
  );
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
  const g = new Graphics();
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
  if (gpuActive()) return addLiveName(object, variant, angle, text);
  if (Math.abs(Math.cos(angle)) < 1e-6) return;
  const d = signalBoxLayout(variant),
    side = Math.cos(angle) >= 0 ? 1 : -1;
  const p = project(
    transform(point(0, side * (d.depth / 2 + 0.14), 2.64), point(), angle),
  );
  const yaw = angle + (side < 0 ? Math.PI : 0);
  const label = nameLabel(text);
  label.anchor.set(0.5);
  label.setFromMatrix(
    new Matrix(
      Math.cos(yaw) * 0.014,
      Math.sin(yaw) * 0.014,
      0,
      0.006,
      p.x,
      p.y,
    ),
  );
  object.addChild(label);
}

function nameLabel(text: string) {
  return new Text({
    text,
    style: {
      fontFamily: 'Arial, sans-serif',
      fontSize: 32,
      fontWeight: 'bold',
      fill: 0x30382f,
    },
  });
}

function addLiveName(
  object: Container,
  variant: SignalBoxVariant,
  angle: number,
  text: string,
) {
  const d = signalBoxLayout(variant);
  for (const side of [-1, 1]) {
    const label = nameLabel(text);
    label.anchor.set(0.5);
    const local = point(0, side * (d.depth / 2 + 0.14), 2.64);
    liveDecal(label, wallSpec(local, angle, side, 0.014, 0.006 / 0.55));
    object.addChild(label);
  }
}
