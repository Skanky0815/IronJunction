import { gpuScope } from '../rendering/gpu/gpu-routing';
import { harbourTable } from '../levels/depot';
import type { LabAsset } from './asset-lab-state';
import { objectKeys } from '../levels/objects';
import { createTurntable } from '../rendering/turntable-model';
import { ENGINE_SHED_VARIANTS } from '../rendering/engine-shed-model';
import { WATER_TOWER_VARIANTS } from '../rendering/water-tower-model';
import type { Container } from '../rendering/scene';
import type { Definition } from './asset-lab-catalogue';
import type { MaterialPalette } from '../rendering/coal-materials';
import {
  createRoundhouse,
  createEngineShed,
  createWaterTower,
} from '../rendering/depot-buildings-drawing';
import { createHarbourCrane } from '../rendering/harbour-drawing';
import type { EngineShedVariant } from '../rendering/engine-shed-model';
import type { WaterTowerVariant } from '../rendering/water-tower-model';

const HARBOUR_CRANE: Definition = {
  label: 'Hafen · Vollportal-Drehkran',
  prefix: 'HK',
  category: 'scenery',
  object: { type: 'harbourCrane', variant: 'portal' },
};

const TURNTABLE: Definition = {
  label: 'Bw · Drehscheibe 24 m',
  prefix: 'DS',
  category: 'scenery',
  object: { type: 'engineShed', variant: 'turntable' },
};
const ROUNDHOUSE: Definition = {
  label: 'Bw · Ringlokschuppen · fünfständig',
  prefix: 'RS',
  category: 'scenery',
  object: { type: 'engineShed', variant: 'roundhouse' },
};
export function depotCatalogue(): Record<string, Definition> {
  return {
    ...Object.fromEntries(
      Object.entries(ENGINE_SHED_VARIANTS).map(([variant, label]) => [
        `engine-shed:${variant}`,
        {
          label: `Bw · ${label}`,
          prefix: 'LS',
          category: 'scenery' as const,
          object: { type: 'engineShed' as const, variant },
        },
      ]),
    ),
    [objectKeys.roundhouse[0]]: TURNTABLE,
    [objectKeys.roundhouse[1]]: ROUNDHOUSE,
    'harbour-crane:portal': HARBOUR_CRANE,
    ...Object.fromEntries(
      Object.entries(WATER_TOWER_VARIANTS).map(([variant, label]) => [
        `water-tower:${variant}`,
        {
          label: `Bw · ${label}`,
          prefix: 'WT',
          category: 'scenery' as const,
          object: { type: 'waterTower' as const, variant },
        },
      ]),
    ),
  };
}

export function drawDepotBuilding(
  car: Container,
  spec: NonNullable<Definition['object']>,
  angle: number,
  materials: MaterialPalette,
) {
  const drawing =
    spec.variant === 'turntable'
      ? gpuScope(() => createTurntable(materials, angle).root)
      : spec.variant === 'roundhouse'
        ? gpuScope(() => createRoundhouse(harbourTable, materials, angle).root)
        : spec.type === 'harbourCrane'
          ? createHarbourCrane(materials, angle)
          : spec.type === 'engineShed'
            ? createEngineShed(
                spec.variant as EngineShedVariant,
                materials,
                angle,
              )
            : createWaterTower(
                spec.variant as WaterTowerVariant,
                materials,
                angle,
              );
  if (spec.variant === 'roundhouse')
    drawing.position.set(40 * Math.cos(angle), 40 * Math.sin(angle));
  car.label = drawing.label;
  car.addChild(drawing);
}

const officeSetup = () =>
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('setup') === 'lokleitung';
export const depotSetup = () =>
  typeof location !== 'undefined' &&
  (officeSetup() || new URLSearchParams(location.search).get('setup') === 'bw');
export function depotKey() {
  if (!depotSetup()) return null;
  return officeSetup()
    ? 'ironjunction.assetLab.lokleitung.v2'
    : 'ironjunction.assetLab.bw.v2';
}
export function depotDefaults(): LabAsset[] {
  if (officeSetup())
    return [
      {
        id: 'BA01',
        kind: objectKeys.structure('depotOffice'),
        x: -7.5,
        y: -7.5,
        angle: 0,
      },
      {
        id: 'BA02',
        kind: objectKeys.structure('depotAnnex'),
        x: 6.5,
        y: -7.5,
        angle: 0,
      },
      { id: 'S01', kind: 'interlocking', x: -21, y: -7.5, angle: 0 },
      { id: 'WT01', kind: objectKeys.waterTower, x: 21, y: -7.5, angle: 0 },
    ];
  return [
    { id: 'RS01', kind: objectKeys.roundhouse[1], x: -20, y: 0, angle: 0 },
    { id: 'DS01', kind: objectKeys.roundhouse[0], x: 20, y: 0, angle: 0 },
    { id: 'S01', kind: 'interlocking', x: 10, y: -19, angle: 0 },
  ];
}

export function depotZoom() {
  const viewport = document.querySelector('#viewport')!;
  if (officeSetup())
    return Math.min(viewport.clientHeight / 44, viewport.clientWidth / 56);
  return Math.min(viewport.clientHeight / 76, viewport.clientWidth / 82);
}
