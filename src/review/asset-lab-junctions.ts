import type { Container } from '../rendering/scene';
import { createSlipStudy } from '../rendering/tracks/slip/slip-drawing';
import { junctionModel } from '../rendering/tracks/slip/junction-model';
import { slipEquipment } from '../rendering/tracks/slip/slip-equipment';
import { STRETCHER_HEIGHT } from '../rendering/tracks/stretcher-model';
import { point, project, transform } from '../rendering/modular/assembly';
import type {
  RouteId,
  SlipVariant,
} from '../rendering/tracks/slip/slip-routes';
import type { Definition } from './asset-lab-catalogue';
import type { LabAsset, LabPreviewState } from './asset-lab-state';
import type { LabView } from './asset-lab-drawing';
import type { PreviewSpec, PreviewValue } from './asset-lab-preview-model';

export const junctionSetup = () =>
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('setup') === 'junctions';

export function junctionCatalogue(): Record<string, Definition> {
  return {
    'turnout:slip-ekw': {
      label: 'Gleis · EKW 49-190-1:9 · Studie',
      prefix: 'EKW',
      category: 'track',
      object: { type: 'turnout', variant: 'slip-ekw' },
    },
    'turnout:slip-dkw': {
      label: 'Gleis · DKW 49-190-1:9 · Studie',
      prefix: 'DKW',
      category: 'track',
      object: { type: 'turnout', variant: 'slip-dkw' },
    },
    'turnout:slip-dww': {
      label: 'Gleis · DWW 190-1:9 · Studie',
      prefix: 'DWW',
      category: 'track',
      object: { type: 'turnout', variant: 'slip-dww' },
    },
  };
}

export function junctionDefaults(): LabAsset[] {
  return [
    { id: 'EKW01', kind: 'turnout:slip-ekw', x: 0, y: -9, angle: 0 },
    { id: 'DKW01', kind: 'turnout:slip-dkw', x: 0, y: 5, angle: 0 },
    { id: 'WEICHE', kind: 'turnout:study-right', x: 50, y: 19, angle: 0 },
    { id: 'DWW01', kind: 'turnout:slip-dww', x: -16, y: 17, angle: 0 },
  ];
}

const ROUTES: Record<PreviewValue & string, RouteId> = {
  routeA: 'A',
  routeB: 'B',
  routeC1: 'C1',
  routeC2: 'C2',
} as Record<string, RouteId>;

export function slipPreviewSpec(variant: string): PreviewSpec {
  const states: PreviewSpec['states'] =
    variant === 'slip-dww'
      ? [
          { value: 'routeA', label: 'Gerade' },
          { value: 'routeC1', label: 'Links' },
          { value: 'routeC2', label: 'Rechts' },
        ]
      : [
          { value: 'routeA', label: 'Gerade A' },
          { value: 'routeB', label: 'Gerade B' },
          { value: 'routeC1', label: 'Bogen links' },
          ...(variant === 'slip-dkw'
            ? [{ value: 'routeC2' as const, label: 'Bogen rechts' }]
            : []),
        ];
  return {
    kind: 'switch',
    title: 'Fahrweg einstellen',
    duration: null,
    states,
  };
}

export function drawSlipStudy(
  car: Container,
  variant: string,
  preview: LabPreviewState,
  angle: number,
  view: LabView,
) {
  const route = ROUTES[preview.value] ?? 'A';
  car.addChild(
    createSlipStudy(
      variant.replace('slip-', '') as SlipVariant,
      route,
      { ...view.coalMaterials, ...view.platformMaterials },
      angle,
    ),
  );
}

type AnchorDraw = (
  layer: Container,
  p: { x: number; y: number },
  column: { x: number; y: number },
  label: string,
  i: number,
) => void;

export function markSlipAnchors(
  layer: Container,
  asset: LabAsset,
  variant: string,
  draw: AnchorDraw,
) {
  const model = junctionModel(variant.replace('slip-', '') as SlipVariant),
    at = (p: { x: number; y: number }, z: number) =>
      project(transform(point(p.x, p.y, z), point(), asset.angle - model.axis));
  const marks = slipEquipment(model, 'A').flatMap((e) => [
    {
      label: `Antrieb ${e.switchId}`,
      at: at(e.drive.origin, STRETCHER_HEIGHT),
    },
    { label: `Laterne ${e.switchId}`, at: at(e.lantern.point, 0) },
  ]);
  for (const [i, m] of marks.entries())
    draw(layer, m.at, marks[0].at, m.label, i);
}
