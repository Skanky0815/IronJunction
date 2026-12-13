import { Graphics, Container } from '../scene';
import { ModelLayer } from '../model-layer';
import type { MaterialPalette } from '../coal-materials';
import { paintAssemblyInOrder } from '../modular/drawing';
import { composite, line } from '../../simulation/geometry';
import { SLEEPER, sleeperParts } from './sleeper-model';
import { drawRunningRail, STUDY_RAIL_COLORS } from './trackwork';
import { project, point, transform } from '../modular/assembly';

export function createSleeper(
  double: boolean,
  yaw: number,
  materials: MaterialPalette,
) {
  const g = new ModelLayer();
  const parts = sleeperParts(double, yaw).sort(
    (a, b) => a.position.y - b.position.y,
  );
  paintAssemblyInOrder(g, parts, materials);
  return g;
}

export function createSleeperStudy(
  variant: string,
  yaw: number,
  materials: MaterialPalette,
) {
  const root = new Container({ label: `sleeper:${variant}` });
  if (!variant.startsWith('track')) {
    root.addChild(createSleeper(variant === 'double', yaw, materials));
    return root;
  }
  addStudySleepers(root, variant === 'track-double', yaw, materials);
  root.addChild(studyRails(yaw));
  return root;
}

function addStudySleepers(
  root: Container,
  double: boolean,
  yaw: number,
  materials: MaterialPalette,
) {
  for (let i = -7; i <= 7; i++) {
    if (double && i === 0) continue;
    const timber = createSleeper(false, yaw, materials);
    const p = transform(point(i * SLEEPER.spacing), point(), yaw);
    timber.position.set(p.x, p.y);
    root.addChild(timber);
  }
  if (double) root.addChild(createSleeper(true, yaw, materials));
}

function studyRails(yaw: number) {
  const g = new Graphics();
  const a = project(transform(point(-5, 0, 0.18), point(), yaw));
  const b = project(transform(point(5, 0, 0.18), point(), yaw));
  const geometry = composite([line(a, b)]);
  for (const side of [-1, 1])
    drawRunningRail(
      g,
      geometry,
      (side * SLEEPER.gauge) / 2,
      undefined,
      STUDY_RAIL_COLORS,
    );
  return g;
}
