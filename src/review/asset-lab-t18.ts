import { placedVib, vibSigns } from '../rendering/vib-model';
import { VIB } from '../shared/vib-geometry';
import { placedWt5, wt5Signs } from '../rendering/wt5-model';
import { WT5 } from '../shared/wt5-geometry';
import { t18Models } from '../shared/t18-geometry';
import { VIC } from '../shared/vic-geometry';
import { placedVic } from '../rendering/vic-model';
import { vicSigns } from '../rendering/vic-signs';
import { drive as vicDrive } from '../rendering/vic-gear';
import { gpuScope } from '../rendering/gpu/gpu-routing';

import { t18Variant } from '../rendering/t18-variant';
import { drive } from '../rendering/t18-gear';
import { Container } from '../rendering/scene';
import { coachLayer } from '../rendering/compartment-coach-paint';
import { workshopMaterials } from '../rendering/workshop-materials';
import { addLocoPlates } from '../rendering/loco-plate-lettering';
import { sampleFleet } from '../test-levels/sample-fleet';
import { comparisonTrack } from './asset-lab-g10-drawing';
import { drawEngineAnchors } from './asset-lab-t161-anchors';
import { hatchStates } from './asset-lab-hatch-states';
import { hatchMotion } from './asset-lab-t161';
import type { T18Service } from '../rendering/t18-service';
import { labT11View } from './asset-lab-t11';
import { objectPreview, type PreviewSpec } from './asset-lab-preview-model';
import { restoreNature, retainNature } from './asset-lab-nature-cache';
import type { LabView } from './asset-lab-drawing';
import type { Definition } from './asset-lab-catalogue';
import type { LabAsset, LabState } from './asset-lab-state';

const vibSetup = () =>
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('setup') === 'vib';
const isVib = (a: LabAsset) =>
  a.kind.startsWith('vib:') || a.kind === 'loco:vib';
const wt5Setup = () =>
  vibSetup() ||
  (typeof location !== 'undefined' &&
    new URLSearchParams(location.search).get('setup') === 'wt5');
const isWt5 = (a: LabAsset) =>
  a.kind.startsWith('wt5:') || a.kind === 'loco:wt5';
const vicSetup = () =>
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('setup') === 'vic';
function labSerial(fallback: string) {
  const value =
    typeof location === 'undefined'
      ? null
      : new URLSearchParams(location.search).get('nummer');
  return value && /^\d{1,5}$/.test(value) ? value : fallback;
}
const isVic = (a: LabAsset) => a.kind.startsWith('vic:');
const variantOf = (a: LabAsset) =>
  t18Variant(
    a.kind === 'loco:t18-wuerttemberg' || a.kind.startsWith('t18-wuerttemberg:')
      ? 'wuerttemberg'
      : 'preussen',
  );
const engine = (a: LabAsset) =>
  isVib(a)
    ? placedVib
    : isWt5(a)
      ? placedWt5
      : isVic(a)
        ? placedVic
        : variantOf(a).placed;
const comparison = () =>
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('setup') === 't18-vergleich';
export const t18Setup = () =>
  wt5Setup() ||
  comparison() ||
  vicSetup() ||
  (typeof location !== 'undefined' &&
    new URLSearchParams(location.search).get('setup') === 't18');
export const t18HatchSetup = () =>
  t18Setup() && new URLSearchParams(location.search).has('klappen');
export const t18CabSetup = () =>
  t18Setup() && new URLSearchParams(location.search).has('stand');
export function t18Zoom() {
  const v = document.querySelector('#viewport')!;
  if (wt5Setup())
    return Math.min((v.clientWidth - 30) / 29, (v.clientHeight - 20) / 18);
  if (vicSetup() && !t18CabSetup() && !t18HatchSetup())
    return Math.min((v.clientWidth - 30) / 30, (v.clientHeight - 20) / 18);
  if (t18CabSetup())
    return Math.min(v.clientWidth / 6, v.clientHeight / 6, 110);
  if (t18HatchSetup())
    return Math.min((v.clientWidth - 40) / 17, (v.clientHeight - 60) / 12);
  return Math.min((v.clientWidth - 24) / 34, (v.clientHeight - 30) / 19);
}
const t18Views: Record<string, string> = {
  model: 'Schrägansicht',
  cab: 'Führerstand',
  side: 'Seitenansicht',
  chassis: 'Fahrwerk',
  front: 'Front',
  rear: 'Heck',
};

export function wt5Catalogue(
  key: 'wt5' | 'vib' = 'wt5',
): Record<string, Definition> {
  const g = key === 'vib' ? VIB : WT5;
  const number = (key === 'vib' ? 'VI b' : 'T 5') + ' · ' + labSerial(g.serial);
  return Object.fromEntries(
    Object.entries(t18Views).map(([variant, label]) => [
      key + ':' + variant,
      {
        label: number + ' · ' + label,
        prefix: key.toUpperCase() + '-',
        category: 'vehicle',
        object: { type: key, variant },
        vehicle: () => ({
          ...sampleFleet()['lok-01'],
          administration: key === 'vib' ? 'baden' : 'wuerttemberg',
          model: g.model,
          number,
          length: g.length,
        }),
      },
    ]),
  );
}
export function t18Catalogue(
  region: 'preussen' | 'wuerttemberg' | 'baden' = 'preussen',
): Record<string, Definition> {
  const baden = region === 'baden',
    wuerttemberg = region === 'wuerttemberg';
  const { number } = t18Variant(region);
  return Object.fromEntries(
    Object.entries(t18Views).map(([variant, label]) => [
      (baden ? 'vic:' : wuerttemberg ? 't18-wuerttemberg:' : 't18:') + variant,
      {
        label:
          (baden ? 'VI c · ' + labSerial(VIC.serial) + ' · ' : number + ' · ') +
          label,
        prefix: baden ? 'VIc-' : 'T18-',
        category: 'vehicle',
        object: { type: baden ? 'vic' : 't18', variant },
        vehicle: () => ({
          ...sampleFleet()['lok-01'],
          administration: region,
          model: region === 'baden' ? VIC.model : t18Models[region],
          number: baden ? labSerial(VIC.serial) : number,
          length: baden ? VIC.length : 14.8,
        }),
      },
    ]),
  );
}
function comparisonAssets(): LabAsset[] {
  return ['t18', 't18-wuerttemberg'].flatMap((key, i) => [
    {
      id: 'A0' + (i + 1),
      kind: key + ':model',
      x: 16.6 * i - 8.3,
      y: -3.8,
      angle: 0.36,
    },
    {
      id: 'B0' + (i + 1),
      kind: key + ':side',
      x: 16.6 * i - 8.3,
      y: 6.5,
      angle: Math.PI,
    },
  ]);
}
export function t18Defaults(): LabAsset[] {
  if (wt5Setup()) return wt5Defaults();
  if (comparison()) return comparisonAssets();
  if (vicSetup() && t18CabSetup())
    return [{ id: 'F01', kind: 'vic:cab', x: 3.38, y: 2.48, angle: 0.37 }];
  if (vicSetup() && t18HatchSetup())
    return [{ id: 'K01', kind: 'vic:model', x: 0, y: 1, angle: 0.36 }];
  if (vicSetup())
    return [
      { id: 'A01', kind: 'vic:model', x: -7.35, y: -3.3, angle: 0.36 },
      { id: 'A02', kind: 'vic:model', x: 7.35, y: -3.3, angle: Math.PI + 0.36 },
      { id: 'B01', kind: 'vic:side', x: -7.35, y: 6.5, angle: 0 },
      { id: 'B02', kind: 'vic:side', x: 7.35, y: 6.5, angle: Math.PI },
    ];
  if (t18CabSetup())
    return [{ id: 'F01', kind: 't18:cab', x: 3.74, y: 2.48, angle: 0.37 }];
  if (t18HatchSetup())
    return [{ id: 'K01', kind: 't18:model', x: -0.35, y: 1, angle: 0.36 }];
  return [
    { id: 'A01', kind: 't18:model', x: -8.3, y: -3.8, angle: 0.36 },
    { id: 'A02', kind: 't18:model', x: 8.3, y: -3.8, angle: Math.PI + 0.36 },
    { id: 'B01', kind: 't18:side', x: -8.3, y: 6.5, angle: 0 },
    { id: 'B02', kind: 't18:side', x: 8.3, y: 6.5, angle: Math.PI },
  ];
}
export function describeT18() {
  if (!t18Setup()) return;
  if (wt5Setup()) return describeWt5();
  if (comparison()) {
    document.querySelector('.toolbar > span')!.textContent =
      'T 18 · Preußen 8404 und Württemberg 1123';
    document.querySelector('footer')!.textContent =
      'A · Schrägansicht   B · Gegenseite   ·   2′C2′ h2t · 14,80 m';
    return;
  }
  if (vicSetup()) {
    document.querySelector('.toolbar > span')!.textContent =
      'Badische VI c · ' + labSerial(VIC.serial) + ' · 1′C1′ h2t · 12,70 m';
    document.querySelector('footer')!.textContent =
      'Vorbild Nr. 900 · Maschinenbau-Gesellschaft Karlsruhe · 1914';
    return;
  }
  document.querySelector('.toolbar > span')!.textContent =
    'Preußische T 18 · 8404 · 2′C2′ h2t · 14,80 m';
  document.querySelector('footer')!.textContent = t18CabSetup()
    ? 'F01 · T 18 · Führerstand ohne Dach'
    : t18HatchSetup()
      ? 'K01 · T 18 · Fahrwerk, Klappen und Rauchkammer'
      : 'A01 und A02 · Front und Heck in Schrägansicht · B01 und B02 · Beide Seiten der T 18';
}
export function t18Preview(variant: string, name = 'T 18'): PreviewSpec {
  const states: PreviewSpec['states'] =
    variant === 'chassis'
      ? []
      : [
          ...hatchStates(),
          { value: 'hatchOpen', label: 'Sanddeckel öffnen' },
          { value: 'hatchClosed', label: 'Sanddeckel schließen' },
        ];
  return {
    kind: 'vehicle',
    title:
      variant === 'chassis'
        ? name + ' · Fahrwerk'
        : name + ' · Fahrwerk und Klappen',
    duration: 11,
    states: [
      { value: 'halt', label: 'Stillstand' },
      { value: 'rolling', label: 'Vorwärts · 6 km/h' },
      { value: 'reverseRolling', label: 'Rückwärts · 6 km/h' },
      ...states,
    ],
  };
}
function pose(a: LabAsset) {
  return labT11View(
    a.kind.endsWith(':rear') && !a.angle ? { ...a, angle: -Math.PI / 2 } : a,
  );
}
export function drawT18Anchors(view: LabView, a: LabAsset, state: LabState) {
  const { angle, side } = pose(a);
  if (state.selected && a.id !== state.selected) return;
  const parts = engine(a)(
    angle,
    a.kind.endsWith(':chassis'),
    phaseOf(a, state),
    serviceOf(a, state),
  );
  drawEngineAnchors(view, a, state, parts, side);
}
const phases = new WeakMap<Container, string>();
const moving = (id: string) =>
  !/^(vib|wt5|vic|t18):/.test(id) ||
  /:(spokes|counterweight)$|^(vib|wt5|vic|t18):(rods:|valve:|hatch:|lamp:1:0|smokebox-door)/.test(
    id,
  );
function phaseOf(a: LabAsset, state: LabState) {
  const { elapsed, value } = objectPreview(state, a);
  return (
    ((elapsed ?? 0) *
      (value === 'rolling' ? -1 : value === 'reverseRolling' ? 1 : 0) *
      6) /
    3.6 /
    (isVib(a)
      ? VIB.radius
      : isWt5(a)
        ? WT5.radius
        : (isVic(a) ? vicDrive : drive).radius)
  );
}
function mount(view: LabView, a: LabAsset, obj: Container) {
  const { side, angle } = pose(a);
  obj.position.set(a.x, a.y);
  obj.addChild(
    comparisonTrack(angle, side, /:(front|rear)$/.test(a.kind) ? 1.9 : 8),
  );
  view.cars.addChild(obj);
  view.hits.set(a.id, obj);
  retainNature(view, a, obj);
}
export function drawLabT18(view: LabView, a: LabAsset, state: LabState) {
  const { side } = pose(a);
  const cached = restoreNature(view, a);
  const obj = cached
    ? view.hits.get(a.id)!
    : new Container({ label: 'vehicle:' + a.kind });
  const phase = phaseOf(a, state);
  const service = serviceOf(a, state);
  const key = JSON.stringify([phase, service]);
  if (phases.get(obj) === key) return;
  if (!cached) mount(view, a, obj);
  const draw = () => paint(view, a, obj, phase, service, cached);
  if (side) draw();
  else gpuScope(draw);
  phases.set(obj, key);
}
function paint(
  view: LabView,
  a: LabAsset,
  obj: Container,
  phase: number,
  service: T18Service,
  cached: boolean,
) {
  const { side, angle } = pose(a),
    chassis = a.kind.endsWith(':chassis');
  const palette = materials(view);
  const parts = engine(a)(angle, chassis, phase, service).filter(
    (q) => !a.kind.endsWith(':cab') || !q.id.endsWith(':roof'),
  );
  const fixed = parts.filter((q) => !moving(q.id));
  if (!cached && !side) obj.addChild(coachLayer(fixed, palette, false));
  obj.getChildByLabel('motion')?.destroy({ children: true, context: true });
  const layer = coachLayer(
    side ? parts : parts.filter((q) => moving(q.id)),
    palette,
    side,
  );
  layer.label = 'motion';
  obj.addChildAt(layer, side ? 1 : 2);
  if (!cached && !chassis) drawSigns(a, obj);
}
function serviceOf(a: LabAsset, state: LabState) {
  const { water, coal, sand, door, timing } = hatchMotion(a, state);
  return { water, coal, sand, door, cleaning: timing?.elapsed ?? 0 };
}

export function t18Key() {
  if (vibSetup()) return 'ironjunction.assetLab.vib.v1';
  if (wt5Setup()) return 'ironjunction.assetLab.wt5.v1';
  if (comparison()) return 'ironjunction.assetLab.t18-vergleich.v1';
  if (vicSetup())
    return (
      'ironjunction.assetLab.vic.' +
      (t18CabSetup() ? 'stand.' : t18HatchSetup() ? 'klappen.' : '') +
      'v1'
    );
  if (t18CabSetup()) return 'ironjunction.assetLab.t18.stand.v1';
  if (t18HatchSetup()) return 'ironjunction.assetLab.t18.klappen.v1';
  return t18Setup() ? 'ironjunction.assetLab.t18.v1' : null;
}

function materials(view: LabView) {
  return workshopMaterials({
    ...view.coalMaterials,
    ...view.platformMaterials,
  });
}

function wt5Defaults(): LabAsset[] {
  const key = vibSetup() ? 'vib' : 'wt5';
  return [
    { id: 'A01', kind: key + ':model', x: -7, y: -3.3, angle: 0.36 },
    { id: 'A02', kind: key + ':model', x: 7, y: -3.3, angle: Math.PI + 0.36 },
    { id: 'B01', kind: key + ':side', x: -7, y: 6.5, angle: 0 },
    { id: 'B02', kind: key + ':side', x: 7, y: 6.5, angle: Math.PI },
  ];
}

function describeWt5() {
  if (vibSetup()) {
    document.querySelector('.toolbar > span')!.textContent =
      'Badische VI b · ' + labSerial(VIB.serial) + ' · 1′C1′ n2t · 11,764 m';
    document.querySelector('footer')!.textContent =
      'Badische Staatsbahn · ab 1900';
    return;
  }
  document.querySelector('.toolbar > span')!.textContent =
    'Württembergische T 5 · ' +
    labSerial(WT5.serial) +
    ' · 1′C1′ h2t · 12,20 m';
  document.querySelector('footer')!.textContent =
    'Maschinenfabrik Esslingen · 1910';
}

function drawSigns(a: LabAsset, obj: Container) {
  const { angle, side } = pose(a);
  if (isVib(a)) vibSigns(obj, angle, side, labSerial(VIB.serial));
  else if (isWt5(a)) wt5Signs(obj, angle, side, labSerial(WT5.serial));
  else if (isVic(a)) vicSigns(obj, angle, side, labSerial(VIC.serial));
  else {
    const { signs, number } = variantOf(a);
    addLocoPlates(obj, signs, number, { angle, side });
  }
}
