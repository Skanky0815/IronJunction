import { a2Identity, type A2Region } from '../shared/a2';
import { a2Catalogue, a2Defaults, a2Setup, describeA2 } from './asset-lab-a2';
import { g10EndCatalogue } from './asset-lab-g10-end';
import { depthCatalogue } from './asset-lab-wagon-depth';
import { wagonFrameLength } from '../rendering/goods-wagon-frame';
import { G10_VARIANTS, g10HasCab } from '../rendering/g10-model';
import type { G10Variant } from '../rendering/g10-model';
import { wagonClasses } from '../simulation/wagon-classes';
import { wagonVehicle } from '../simulation/wagon-vehicles';
import type { Definition } from './asset-lab-catalogue';
import type { LabAsset } from './asset-lab-state';

export const g10Setup = () =>
  typeof location !== 'undefined' &&
  ['g10', 'g10-side', 'a2'].includes(
    new URLSearchParams(location.search).get('setup') ?? '',
  );
export const g10SideSetup = () =>
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('setup') === 'g10-side';
export function g10StorageKey() {
  if (a2Setup()) return 'ironjunction.assetLab.a2.v1';
  return g10SideSetup()
    ? 'ironjunction.assetLab.g10Side.v2'
    : 'ironjunction.assetLab.g10.v2';
}
export const g10Zoom = () =>
  Math.min(
    42,
    Math.max(
      12,
      Math.min(
        (document.querySelector('#viewport')!.clientWidth - 40) / 28,
        (document.querySelector('#viewport')!.clientHeight - 60) /
          (g10SideSetup() ? 27 : 36),
      ),
    ),
  );
export function g10Catalogue(): Record<string, Definition> {
  return {
    ...g10EndCatalogue(),
    ...a2Catalogue((region) => prototypeVehicle(false, region)),
    ...depthCatalogue(
      Object.fromEntries(
        Object.entries(G10_VARIANTS).flatMap(([variant, label]) => [
          definitionFor(variant, label, false),
          definitionFor(variant, label, true),
        ]),
      ),
    ),
  };
}
function definitionFor(
  variant: string,
  label: string,
  side: boolean,
): [string, Definition] {
  return [
    `${side ? 'g10-side' : 'g10-model'}:${variant}`,
    {
      label: `G10 · Entwurf · ${side ? 'Seitenansicht · ' : ''}${label}`,
      prefix: side ? 'GS' : 'GM',
      category: 'vehicle',
      object: { type: 'g10', variant },
      vehicle: () => prototypeVehicle(g10HasCab(variant as G10Variant)),
    },
  ];
}
export function prototypeVehicle(brakeCab: boolean, region?: A2Region) {
  const c = wagonClasses.find((c) => c.key === 'g')!;
  return {
    ...wagonVehicle(
      c,
      {
        id: 'lab-g10-model',
        owner: 'Grafikvorschau',
        ...(region ? a2Identity(region) : { number: 'Gm 41 204' }),
      },
      { brakeCab, livery: c.liveries?.[0] ?? 'standard', weathering: 0 },
    ),
    length: wagonFrameLength(brakeCab),
  };
}
export function g10Defaults(): LabAsset[] {
  if (a2Setup()) return a2Defaults();
  if (g10SideSetup()) return g10SideDefaults();
  return [
    { id: 'G01', kind: 'g10-model:closed', x: -7, y: -11, angle: Math.PI / 9 },
    { id: 'P01', kind: 'g10-model:plain', x: 7, y: -11, angle: Math.PI / 9 },
    { id: 'G02', kind: 'g10-model:open', x: -7, y: -3, angle: Math.PI / 9 },
    { id: 'P02', kind: 'g10-model:plainOpen', x: 7, y: -3, angle: Math.PI / 9 },
    { id: 'F01', kind: 'g10-model:chassis', x: -7, y: 5, angle: Math.PI / 9 },
    {
      id: 'F02',
      kind: 'g10-model:plainChassis',
      x: 7,
      y: 5,
      angle: Math.PI / 9,
    },
    { id: 'S01', kind: 'interlocking', x: 7, y: 14, angle: 0 },
  ];
}

export function describeG10Review() {
  if (!g10Setup()) return;
  if (a2Setup()) return describeA2();
  document.querySelector('.toolbar > span')!.textContent =
    'G10 · mit Bremserhaus 9,60 m / ohne 9,30 m · Achsstand 4,50 m';
  document.querySelector('footer')!.textContent = g10SideSetup()
    ? 'Links mit Bremserhaus, rechts ohne: S01/S02 geschlossen · S03/S04 offen · S05/S06 Rahmen. Echte Seitenansicht desselben Baukastens. 180° zeigt die andere Seite.'
    : 'G01/G02 mit Bremserhaus · P01/P02 ohne · F01 langer / F02 kurzer Rahmen · S01 Stilreferenz. Nur Entwurf im Lab, noch keine Spielintegration.';
}

function g10SideDefaults(): LabAsset[] {
  return [
    { id: 'S01', kind: 'g10-side:closed', x: -7, y: -7, angle: 0 },
    { id: 'S02', kind: 'g10-side:plain', x: 7, y: -7, angle: 0 },
    { id: 'S03', kind: 'g10-side:open', x: -7, y: 1, angle: 0 },
    { id: 'S04', kind: 'g10-side:plainOpen', x: 7, y: 1, angle: 0 },
    { id: 'S05', kind: 'g10-side:chassis', x: -7, y: 9, angle: 0 },
    { id: 'S06', kind: 'g10-side:plainChassis', x: 7, y: 9, angle: 0 },
  ];
}
