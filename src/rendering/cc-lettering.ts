import { Container, Matrix } from 'pixi.js';
import { coachText } from './compartment-coach-lettering';
import { point, project, transform } from './modular/assembly';
import { g10SideProject } from './g10-side-view';
import { gpuActive } from './gpu/gpu-routing';
import { liveDecal, wallSpec } from './live-decals';
import type { CcVariant } from './cc-spec';

export function addCcLettering(
  car: Container,
  variant: CcVariant,
  angle: number,
  sideView: boolean,
) {
  const legends: [string, number, number, number][] = [
    ['K.P.E.V.', 0, 1.52, 0.09],
    [
      variant === 'cc'
        ? 'Erfurt 252'
        : variant === 'ab4'
          ? 'Essen 411'
          : 'Erfurt 126',
      0,
      3.22,
      0.12,
    ],
  ];
  for (const side of [-1, 1])
    for (const legend of legends) {
      if (!gpuActive() && side !== (Math.cos(angle) >= 0 ? 1 : -1)) continue;
      addLabel(car, legend, side, angle, sideView);
    }
}
function addLabel(
  car: Container,
  [value, x, z, h]: [string, number, number, number],
  side: number,
  angle: number,
  sideView: boolean,
) {
  const text = coachText(value),
    local = point(x, side * 1.52, z),
    k = h / 32;
  text.anchor.set(0.5, 1);
  car.addChild(text);
  if (gpuActive() && !sideView) {
    liveDecal(text, wallSpec(local, angle, side, k));
    return;
  }
  const p = transform(local, point(), angle),
    q = (sideView ? g10SideProject : project)(p);
  text.setFromMatrix(
    new Matrix(
      side * Math.cos(angle) * k,
      side * Math.sin(angle) * k,
      0,
      k * (sideView ? 1 : 0.55),
      q.x,
      q.y,
    ),
  );
}
