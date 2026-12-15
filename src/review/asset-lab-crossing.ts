import { crossingRotor, crossingRotors } from '../rendering/crossing-animation';
import { createPlatformObject } from '../rendering/platform-drawing';
import type { PlatformKind } from '../rendering/platform-model';
import { point } from '../rendering/modular/assembly';
import {
  CROSSING_DURATION,
  crossingLabMotion,
} from './asset-lab-crossing-motion';
import { addCrossingWarningText } from '../rendering/crossing-warning-drawing';
import { gpuScope } from '../rendering/gpu/gpu-routing';
import { Container } from '../rendering/scene';
import { ModelLayer } from '../rendering/model-layer';
import { paintAssemblyParts } from '../rendering/modular/drawing';
import { placedCrossingParts } from '../rendering/crossing-study-model';
import type { Definition } from './asset-lab-catalogue';
import type { LabAsset, LabPreviewState } from './asset-lab-state';
import type { LabView } from './asset-lab-drawing';
import type { PreviewSpec } from './asset-lab-preview-model';

export const crossingSetup = () =>
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('setup') === 'crossing';
export const crossingZoom = () =>
  Math.min(34, (document.querySelector('#viewport')!.clientWidth - 80) / 30);

export function crossingCatalogue(): Record<string, Definition> {
  return Object.fromEntries(
    Object.entries({
      complete: 'Bahnübergang · Gesamtstudie',
      barrier: 'Schranke · Baum und Antrieb',
      winch: 'Schranke · Kurbelwinde',
      keeper: 'Schrankenwärterhäuschen · Fachwerk',
      ramps: 'Bahnübergang · Straßenrampen mit Böschung',
      warning: 'Warnungstafel · Halt! · beschrankter Übergang',
    }).map(([variant, label]) => [
      `crossing:${variant}`,
      {
        label,
        prefix: 'BÜ',
        category: 'scenery',
        object: { type: 'crossing', variant },
      },
    ]),
  );
}

export function crossingDefaults(): LabAsset[] {
  return [
    { id: 'BÜ01', kind: 'crossing:complete', x: -3, y: 0, angle: 0 },
    { id: 'S01', kind: 'signal-box:standard', x: 9, y: -6, angle: 0 },
  ];
}

export function crossingPreviewSpec(): PreviewSpec {
  return {
    kind: 'building',
    title: 'Schranke · Grafikstudie',
    duration: CROSSING_DURATION,
    states: [
      { value: 'halt', label: 'Geschlossen' },
      { value: 'proceed', label: 'Geöffnet · frei' },
      { value: 'opening', label: 'Öffnen · Wärter kurbelt' },
      { value: 'closing', label: 'Schließen · Wärter kurbelt' },
      { value: 'occupied', label: 'Gleis belegt · Wärter am Übergang' },
    ],
  };
}

export function drawCrossingStudy(
  car: Container,
  view: LabView,
  variant: string,
  preview: LabPreviewState,
  angle: number,
) {
  const motion = crossingLabMotion(preview);
  const parts = placedCrossingParts(variant, 0, angle, motion.attendant);
  car.label = `scenery:crossing:${variant}`;
  const rotate = crossingRotors(car, parts, {
    ...view.coalMaterials,
    ...view.platformMaterials,
  });
  rotate(motion.open, motion.attendant.crank);
  addCrossingLayers(
    car,
    view,
    parts.filter((p) => !crossingRotor(p)),
  );
  addCrossingWarningText(car, parts);
}

function addCrossingLayers(
  car: Container,
  view: LabView,
  parts: ReturnType<typeof placedCrossingParts>,
) {
  car.addChild(
    crossingLayer(
      view,
      parts.filter((p) => !p.id.startsWith('underpass')),
    ),
  );
  const duct = crossingLayer(
    view,
    parts.filter((p) => p.id.startsWith('underpass')),
  );
  duct.label = 'wire-channel:duct';
  car.addChild(duct);
}

function crossingLayer(
  view: LabView,
  parts: ReturnType<typeof placedCrossingParts>,
) {
  const g = new ModelLayer();
  gpuScope(() => {
    paintAssemblyParts(
      g,
      parts,
      true,
      { ...view.coalMaterials, ...view.platformMaterials },
      true,
      false,
    );
  });
  return g;
}

export function drawLabSiteObject(
  car: Container,
  view: LabView,
  spec: NonNullable<Definition['object']>,
  preview: LabPreviewState,
  angle: number,
) {
  if (spec.type === 'crossing')
    return drawCrossingStudy(car, view, spec.variant, preview, angle);
  const kind = spec.variant as PlatformKind;
  const z = ['bench', 'lamp', 'hut'].includes(kind) ? 0.38 : 0;
  const object = createPlatformObject(
    { kind, origin: point(0, 0, z), angle, lit: preview.value === 'on' },
    { ...view.coalMaterials, ...view.platformMaterials },
  );
  car.label = object.label;
  car.addChild(object);
}
