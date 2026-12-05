import { gpuActive } from './gpu/gpu-routing';
import { addGpuCoachLettering } from './compartment-coach-gpu-lettering';
import { Container, Text, Matrix } from 'pixi.js';
import { COACH_LIVERIES, coachDoorX } from './compartment-coach-spec';
import type { CoachLivery } from './compartment-coach-spec';
import { point, project, transform } from './modular/assembly';
import { g10SideProject } from './g10-side-view';
import { wagonDepthY, WAGON_ART_DEPTH } from './wagon-depth-layout';

type Legend = [string, number, number, number];
export function addCoachLettering(
  car: Container,
  variant: CoachLivery,
  angle: number,
  side: boolean,
  length = 12,
  classes = true,
) {
  if (gpuActive() && !side)
    return addGpuCoachLettering(car, variant, length, classes);
  const face = Math.cos(angle) >= 0 ? 1 : -1;
  if (Math.abs(Math.cos(angle)) < 0.12) return;
  for (const [value, x, z, h] of coachLegends(variant, classes))
    car.addChild(label([value, (x * length) / 12, z, h], angle, side, face));
}
export function coachLegends(variant: CoachLivery, classes = true) {
  const legends: Legend[] = (
    classes ? COACH_LIVERIES[variant].classes : []
  ).map((c, i) => [c, coachDoorX(i) - 0.05, 2.01, 0.16]);
  legends.push(
    ['K.P.E.V.', -0.2, 1.52, 0.085],
    [
      variant === 'ab3' ? '764' : variant === 'd3' ? '2525' : '32202',
      -0.2,
      3.2,
      0.14,
    ],
  );
  legends.push(['Abort', coachDoorX(1) + 0.925, 2.7, 0.075]);
  return legends;
}
function label(
  [value, x, z, height]: Legend,
  angle: number,
  side: boolean,
  face: number,
) {
  const p = transform(
    point(x, wagonDepthY(face * 1.52, WAGON_ART_DEPTH), z),
    point(),
    angle,
  );
  const q = (side ? g10SideProject : project)(p),
    k = height / 32;
  const text = coachText(value);
  text.anchor.set(0.5, 1);
  text.setFromMatrix(
    new Matrix(
      face * Math.cos(angle) * k,
      face * Math.sin(angle) * k,
      0,
      k * (side ? 1 : 0.55),
      q.x,
      q.y,
    ),
  );
  return text;
}
export function coachText(value: string) {
  return new Text({
    text: value,
    resolution: 2,
    style: {
      fontFamily: 'Arial',
      fontSize: 32,
      fill: 0xe7dcb6,
      fontWeight: 'bold',
    },
  });
}
