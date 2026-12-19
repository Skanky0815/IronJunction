import { Container } from './scene';
import { ModelLayer } from './model-layer';
import type { MaterialPalette } from './coal-materials';
import type { PwPostMotion } from './pwpost-animation';
import { placedPwPostParts } from './pwpost-model';
import { pwPostPalette } from './pwpost-drawing';
import { paintCoachLayer } from './compartment-coach-paint';
import { placedPostParts, POST } from './post-model';
import { addPwPostLettering } from './pwpost-lettering';
import { spokePart } from './wheel-spokes';
import { point } from './modular/assembly';
import { PWPOST } from './pwpost-spec';
type Entry = {
  post: boolean;
  drawing: ModelLayer;
  palette: MaterialPalette;
  angle: number;
  key: string;
};
const entries = new WeakMap<Container, Entry>();
export function createCpuPwPost(
  materials: MaterialPalette,
  angle: number,
  post = false,
  number?: string,
) {
  const object = new Container({
    label: post ? 'vehicle:post:model' : 'vehicle:pwpost:model',
  });
  const drawing = new ModelLayer();
  object.addChild(drawing);
  entries.set(object, {
    post,
    drawing,
    palette: pwPostPalette(materials),
    angle,
    key: '',
  });
  updateCpuPwPost(object, { door: 0, loaded: false, wheelAngle: 0 });
  addPwPostLettering(object, angle, false, post, number);
  return object;
}
export function updateCpuPwPost(object: Container, motion: PwPostMotion) {
  const e = entries.get(object);
  if (!e) return false;
  const key = `${motion.door}/${motion.doorSide ?? 0}/${motion.loaded}/${motion.wheelAngle}`;
  if (key === e.key) return false;
  const parts = movingParts(e, motion);
  const base = (e.post ? POST : PWPOST).axleBase / 2;
  const spokes = spokePart([-base, base], motion.wheelAngle, 0);
  parts.push({ ...spokes, position: point(), angle: e.angle });
  e.drawing.clear();
  paintCoachLayer(e.drawing, parts, e.palette, false);
  e.key = key;
  return true;
}

function movingParts(e: Entry, motion: PwPostMotion) {
  return (
    e.post
      ? placedPostParts(
          e.angle,
          motion.door,
          motion.loaded,
          motion.doorSide,
          motion.door,
        )
      : placedPwPostParts(
          e.angle,
          motion.door,
          motion.loaded,
          0,
          motion.doorSide ?? 0,
        )
  ).filter((p) => !p.id.includes(':wheel-spokes:'));
}
