import { ModelLayer } from '../rendering/model-layer';
import type { Container } from '../rendering/scene';
import type { LabAsset } from './asset-lab-state';
import type { MaterialPalette } from '../rendering/coal-materials';
import { point } from '../rendering/modular/assembly';
import { tailSignalPart, placeTailParts } from '../rendering/tail-signal-model';
import { mountedTailParts } from '../rendering/train-tail-placement';
import { vehicleTailModelParts } from '../rendering/vehicle-tail-anchors';
import { paintAssemblyParts } from '../rendering/modular/drawing';
import { wagonClasses } from '../simulation/wagon-classes';
import { wagonVehicle } from '../simulation/wagon-vehicles';
import { transform } from '../rendering/modular/assembly';

export const tailSignalSetup = () =>
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('setup') === 'tail-signals';

export function tailSignalDefaults(): LabAsset[] {
  return [
    { id: 'TAFEL', kind: 'tail:upper', x: -5, y: -7, angle: 0 },
    { id: 'SCHEIBE', kind: 'tail:disc', x: -3, y: -7, angle: 0 },
    { id: 'G10-H', kind: 'tail:g10-rear', x: -6, y: -1, angle: 0.6 },
    { id: 'G10-V', kind: 'tail:g10-front', x: 7, y: -1, angle: -0.6 },
    { id: 'OM', kind: 'tail:omk-rear', x: -6, y: 7, angle: 0.6 },
    { id: 'C3', kind: 'tail:coach-rear', x: 7, y: 8, angle: 0.6 },
    { id: 'REFERENZ', kind: 'interlocking', x: 12, y: -11, angle: 0 },
  ];
}

function studyVehicle(variant: string) {
  const key = variant.split('-')[0];
  const c = wagonClasses.find((c) =>
    key === 'g10'
      ? c.mark === 'G'
      : c.key === (key === 'coach' ? 'c3' : key === 'omk' ? 'omk' : 'pw3'),
  )!;
  return wagonVehicle(c, {
    id: 'tail-study',
    number: 'Zugschlussprobe',
    owner: 'Testgleis',
  });
}

export function drawTailStudy(
  root: Container,
  variant: string,
  angle: number,
  materials: MaterialPalette,
) {
  const g = new ModelLayer();
  paintAssemblyParts(
    g,
    studyParts(variant, angle),
    true,
    materials,
    true,
    false,
  );
  root.label = `tail-signal-study:${variant}`;
  root.addChild(g);
}

function studyParts(variant: string, angle: number) {
  if (variant === 'upper' || variant === 'disc')
    return placeTailParts(
      [tailSignalPart(variant, point(0, 0, 1.04))],
      angle + Math.PI / 2,
    );
  const v = studyVehicle(variant),
    end = variant.endsWith('front') ? 1 : -1;
  const body = vehicleTailModelParts(v)!.map((p) => ({
    ...p,
    position: transform(p.position, point(), angle),
    angle: p.angle + angle,
  }));
  return [...body, ...placeTailParts(mountedTailParts(v, end), angle)];
}
