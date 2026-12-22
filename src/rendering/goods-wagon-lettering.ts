import { Sprite, Texture, type Container } from './scene';
import {
  type Lettering,
  type DecalSpec,
  createLegends,
  flatMatrix,
  wallSpec,
} from './lettering/lettering';
import { spriteQuad } from './lettering/letter-quads';
import { ink, markCanvas, marks, type Mark } from './lettering/ownership/marks';
import {
  captionRows,
  plateAnchor,
  markWidth,
  type WagonPlate,
} from './goods-wagon-plates';

const box = { left: -0.5, right: 0.5, top: -0.5, bottom: 0.5 };
const textures = new Map<Mark, Texture>();

export function flatEmblem(mark: Mark) {
  let texture = textures.get(mark);
  if (!texture) {
    texture = Texture.from(markCanvas(mark));
    textures.set(mark, texture);
  }
  const sign = new Sprite(texture);
  sign.anchor.set(0.5);
  return sign;
}

const flatVisible = (spec: DecalSpec, limit: number) =>
  typeof document !== 'undefined' && Math.cos(spec.along) > limit;

export function wagonLegends(
  object: Container,
  angle: number,
  sideView: boolean,
  plates: WagonPlate | WagonPlate[],
  depth = 1,
  limit = 0,
  sides = [-1, 1],
) {
  const legends = createLegends(object, sideView, limit);
  for (const plate of Array.isArray(plates) ? plates : [plates])
    for (const side of sides) {
      const specAt = plateSpec(plate, side, depth, angle);
      for (const { text, size, z, fill } of captionRows(plate))
        legends.add({ text, fill, anchor: [0.5, 0.5] }, specAt(z, size / 32));
      if (!plate.mark) continue;
      const w = markWidth(plate);
      const spec = specAt(plate.z, w, plate.height);
      if (legends.live)
        addEmblem(legends.live, plate.mark, spec, plate.emblemTint);
      else if (flatVisible(spec, limit)) {
        const sign = object.addChild(flatEmblem(plate.mark));
        if (plate.emblemTint !== undefined) sign.tint = plate.emblemTint;
        placeEmblem(sign, spec, sideView);
      }
    }
  return legends;
}

export function addEmblem(
  letters: Lettering,
  mark: Mark,
  spec: DecalSpec,
  tint?: number,
) {
  for (const layer of marks[mark].layers)
    letters.quads.push(spriteQuad(layer, spec, box, tint ?? ink(layer)));
}

export function placeEmblem(sign: Sprite, spec: DecalSpec, sideView: boolean) {
  sign.setFromMatrix(flatMatrix(spec, sideView));
  sign.scale.x /= sign.texture.width;
  sign.scale.y /= sign.texture.height;
}

function plateSpec(
  plate: WagonPlate,
  side: number,
  depth: number,
  angle: number,
) {
  const anchor = plateAnchor(plate, side, depth);
  return (z: number, w: number, h = w) => {
    const y = anchor.y + side * (z - anchor.z) * (plate.slope ?? 0);
    return {
      ...wallSpec({ ...anchor, y, z }, angle, side, w, h),
      slope: plate.slope,
    };
  };
}
