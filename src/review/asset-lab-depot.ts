import { objectKeys } from '../levels/objects';
import { createTurntable } from '../rendering/turntable-model';
import { ENGINE_SHED_VARIANTS } from '../rendering/engine-shed-model';
import { WATER_TOWER_VARIANTS } from '../rendering/water-tower-model';
import type { Container } from '../rendering/scene';
import type { Definition } from './asset-lab-catalogue';
import type { MaterialPalette } from '../rendering/coal-materials';
import {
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
      ? createTurntable(materials, angle).root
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
  car.label = drawing.label;
  car.addChild(drawing);
}
