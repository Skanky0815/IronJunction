import { Container } from '../rendering/scene';
import { ModelLayer } from '../rendering/model-layer';
import type { WorldContext } from '../rendering/world-view-types';
import type { MaterialPalette } from '../rendering/coal-materials';
import { sample } from '../simulation/geometry';
import { wagonClasses } from '../simulation/wagon-classes';
import { wagonVehicle } from '../simulation/wagon-vehicles';
import { gpuLift } from '../rendering/gpu/gpu-routing';
import { RAIL_LEVEL } from '../rendering/track-style';
import { turnObject } from '../rendering/gpu/gpu-turn';
import { createPwPost } from '../rendering/pwpost-drawing';
import { createPw3 } from '../rendering/pw3-drawing';
import { createAnimatedCompartmentCoach } from '../rendering/compartment-coach-animation';
import { mountedTailParts } from '../rendering/train-tail-placement';
import { placeAssembly } from '../rendering/modular/assembly';
import { paintAssemblyParts } from '../rendering/modular/drawing';
export function mountPwPostMapReview(ctx: WorldContext) {
  if (!ctx.app.canvas.isConnected) return;
  const materials = { ...ctx.artwork.coal, ...ctx.artwork.platform };
  const layer = new Container({ label: 'pwpost-visual-review' });
  ctx.layers.world.addChild(layer);
  let distance = 172,
    previous = 0;
  for (const key of ['pwpost', 'c3', 'b3', 'pw3']) {
    const spec = wagonClasses.find((s) => s.key === key)!;
    if (previous) distance += (previous + spec.length) / 2 + 0.03;
    const pose = sample(ctx.network.edges.g4.geometry, distance);
    const car = gpuLift(RAIL_LEVEL, () => reviewCar(key, materials));
    turnObject(car, pose.angle);
    car.position.set(pose.x, pose.y);
    layer.addChild(car);
    previous = spec.length;
  }
  ctx.element.dataset.pwPostReview = 'pwpost,c3,b3,pw3';
  ctx.element.dataset.pwPostReviewTail = 'brake-end';
  ctx.app.render();
}
function reviewCar(key: string, materials: MaterialPalette) {
  if (key === 'pwpost') {
    const car = createPwPost(materials, 0, false, 1, true);
    car.addChild(postTailBoards(materials));
    return car;
  }
  if (key === 'pw3') return createPw3(materials);
  const length = wagonClasses.find((s) => s.key === key)!.length;
  return createAnimatedCompartmentCoach(
    key === 'b3' ? 'b3' : 'c3',
    materials,
    0,
    false,
    length,
  );
}
function postTailBoards(materials: MaterialPalette) {
  const spec = wagonClasses.find((s) => s.key === 'pwpost')!;
  const vehicle = wagonVehicle(spec, {
    id: 'pwpost-review',
    number: 'Erfurt 2678',
    owner: 'Grafikvorschau',
  });
  const parts = placeAssembly(
    { id: 'post-tail', parts: mountedTailParts(vehicle, -1) },
    {},
  );
  const drawing = new ModelLayer({ label: 'pwpost-brake-end-tail' });
  paintAssemblyParts(drawing, parts, true, materials, true, false);
  return drawing;
}
