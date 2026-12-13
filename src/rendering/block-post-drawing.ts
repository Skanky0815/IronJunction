import { BLOCK_POST_GROUND } from './yard-grounds';
import { facesCamera } from './gpu/gpu-routing';
import { SIGN_BIAS, createLegends, wallSpec } from './lettering/lettering';
import { Container } from './scene';
import { ModelLayer } from './model-layer';
import type { MaterialPalette } from './coal-materials';
import { point, HEIGHT_SLANT } from './modular/assembly';
import { paintAssemblyParts, paintAssemblyInOrder } from './modular/drawing';
import { placedBlockPostParts } from './block-post-model';
import type { BlockPostVariant } from './block-post-model';
import { sandRects } from './sand-ground';

const roofPart = (id: string) =>
  ['roof-base', 'gable', 'roof', 'ridge', 'chimney'].some(
    (key) => id === `block-post:${key}`,
  );

const bodyPart = (p: ReturnType<typeof placedBlockPostParts>[number]) =>
  !roofPart(p.id) && !p.id.includes(':opening:') && !p.id.includes(':gallery-');

export function createBlockPost(
  variant: BlockPostVariant,
  materials: MaterialPalette,
  angle = 0,
  name = 'Bk',
  ground = true,
) {
  const object = new Container();
  const steep = ['steep', 'steepRoof', 'gallery'].includes(variant);
  const parts = placedBlockPostParts(angle, steep);
  const roofOnly = variant === 'roof' || variant === 'steepRoof';
  if (variant === 'gallery')
    paintLayer(
      object,
      parts.filter((p) => p.id.includes(':gallery-')),
      materials,
    );
  else {
    if (!roofOnly && ground) addGround(object, angle, materials);
    if (!roofOnly) paintBody(object, parts, materials, angle, name);
    if (variant !== 'shell') paintRoof(object, parts, materials);
  }
  object.label = `scenery:block-post:${variant}`;
  return object;
}

function paintBody(
  object: Container,
  parts: ReturnType<typeof placedBlockPostParts>,
  materials: MaterialPalette,
  angle: number,
  name: string,
) {
  const body = parts.filter(bodyPart);
  const openings = parts.filter(
    (p) => p.id.includes(':opening:') && facesCamera(p.angle),
  );
  paintLayer(
    object,
    parts.filter((p) => p.id.includes(':gallery-') && !galleryVisible(p)),
    materials,
  );
  paintLayer(object, body, materials);
  paintLayer(object, openings, materials, true);
  paintLayer(
    object,
    parts.filter((p) => p.id.includes(':gallery-') && galleryVisible(p)),
    materials,
  );
  addName(object, angle, name);
}

function galleryVisible(p: ReturnType<typeof placedBlockPostParts>[number]) {
  const yaw = p.id.endsWith('-left')
    ? Math.PI / 2
    : p.id.endsWith('-right')
      ? -Math.PI / 2
      : 0;
  return Math.cos(p.angle + yaw) > 1e-6;
}

function paintRoof(
  object: Container,
  parts: ReturnType<typeof placedBlockPostParts>,
  materials: MaterialPalette,
) {
  paintLayer(
    object,
    parts.filter((p) => roofPart(p.id) && !p.id.endsWith(':chimney')),
    materials,
  );
  paintLayer(
    object,
    parts.filter((p) => p.id.endsWith(':chimney')),
    materials,
  );
}

function paintLayer(
  object: Container,
  parts: ReturnType<typeof placedBlockPostParts>,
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
  angle: number,
  materials: MaterialPalette,
) {
  object.addChild(sandRects(BLOCK_POST_GROUND, angle, materials));
}

function addName(object: Container, angle: number, text: string) {
  const legends = createLegends(object);
  for (const side of [-1, 1])
    legends.add(
      {
        text: `Blockstelle\n${text}`,
        size: 20,
        lineHeight: 22,
        align: 'center',
        fill: 0x30382f,
        anchor: [0.5, 0.5],
      },
      wallSpec(
        point(0, side * 2.095, 5.605),
        angle,
        side,
        0.0095,
        0.008 / HEIGHT_SLANT,
        SIGN_BIAS,
      ),
    );
  legends.mount();
}
