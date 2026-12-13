import { Sprite, Texture, type Container } from 'pixi.js';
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
      const anchor = plateAnchor(plate, side, depth);
      for (const { text, size, z, fill } of captionRows(plate))
        legends.add(
          { text, fill, anchor: [0.5, 0.5] },
          wallSpec({ ...anchor, z }, angle, side, size / 32),
        );
      if (!plate.mark) continue;
      const w = markWidth(plate);
      const spec = wallSpec(anchor, angle, side, w, plate.height);
      if (legends.live) addEmblem(legends.live, plate.mark, spec);
      else if (flatVisible(spec, limit)) {
        placeEmblem(object.addChild(flatEmblem(plate.mark)), spec, sideView);
      }
    }
  return legends;
}

export function addEmblem(letters: Lettering, mark: Mark, spec: DecalSpec) {
  for (const layer of marks[mark].layers)
    letters.quads.push(spriteQuad(layer, spec, box, ink(layer)));
}

export function placeEmblem(sign: Sprite, spec: DecalSpec, sideView: boolean) {
  sign.setFromMatrix(flatMatrix(spec, sideView));
  sign.scale.x /= sign.texture.width;
  sign.scale.y /= sign.texture.height;
}
