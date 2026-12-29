import { BAY55 } from '../shared/bay55-geometry';
import { placedBay55, bay55Signs } from '../rendering/bay55-model';
import { G34H } from '../shared/g34h-geometry';
import { placedG34h, g34hSigns } from '../rendering/g34h-model';
import { P35N } from '../shared/p35n-geometry';
import { placedP35n, p35nSigns } from '../rendering/p35n-model';
import { locomotiveVehicle } from '../simulation/locomotive-vehicle';
import { locomotiveClass } from '../simulation/locomotive-classes';
import { S36 } from '../shared/s36-geometry';
import { hatchStates } from './asset-lab-hatch-states';
import { hatchMotion } from './asset-lab-t161';
import type { S36Finish } from '../rendering/s36-paint';
import { gpuScope } from '../rendering/gpu/gpu-routing';
import { placedS36, signs } from '../rendering/s36-model';
import { half } from '../rendering/s36-gear';
import { Container } from '../rendering/scene';
import { coachLayer } from '../rendering/compartment-coach-paint';
import { workshopMaterials } from '../rendering/workshop-materials';
import { sampleFleet } from '../test-levels/sample-fleet';
import { comparisonTrack } from './asset-lab-g10-drawing';
import { drawEngineAnchors } from './asset-lab-t161-anchors';
import { labT11View } from './asset-lab-t11';
import { objectPreview, type PreviewSpec } from './asset-lab-preview-model';
import { restoreNature, retainNature } from './asset-lab-nature-cache';
import type { LabView } from './asset-lab-drawing';
import type { Definition } from './asset-lab-catalogue';
import type { LabAsset, LabState } from './asset-lab-state';
const params = () =>
  new URLSearchParams(typeof location === 'undefined' ? '' : location.search);
const heavy = () => params().get('setup') === 'bay55';
const freight = () => heavy() || params().get('setup') === 'g34h';
const models = {
  bay55: { g: BAY55, place: placedBay55, signs: bay55Signs },
  g34h: { g: G34H, place: placedG34h, signs: g34hSigns },
  p35n: { g: P35N, place: placedP35n, signs: p35nSigns },
};
const mixed = () => freight() || params().get('setup') === 'p35n';
export const s36Setup = () => mixed() || params().get('setup') === 's36';
export function p35nCatalogue(
  type: keyof typeof models = 'p35n',
): Record<string, Definition> {
  const g = type === 'bay55' ? BAY55 : type === 'g34h' ? G34H : P35N;
  const c = locomotiveClass(g.model)!;
  return Object.fromEntries(
    Object.entries({
      model: 'Modell',
      side: 'Seitenansicht',
      chassis: 'Fahrwerk',
      front: 'Vorne',
      rear: 'Hinten',
    }).map(([variant, label]) => [
      type + ':' + variant,
      {
        label: c.model + ' · ' + label,
        prefix: type.toUpperCase() + '-',
        category: 'vehicle',
        object: { type, variant },
        vehicle: () => locomotiveVehicle(c, type + '-' + g.serial, c.number),
      },
    ]),
  );
}
const colors = () => params().has('lack');
const detail = () => colors() || params().has('detail');
const layout = () => (colors() ? 'paint2' : detail() ? 'details' : 'overview');
function finishOf(kind: string): S36Finish {
  if (kind.endsWith(':green')) return 'green';
  if (kind.endsWith(':brown')) return 'brown';
  return kind.endsWith(':draft') ? 'draft' : 'green';
}
export const s36Key = () =>
  mixed()
    ? 'ironjunction.assetLab.' + params().get('setup') + '.v1'
    : s36Setup()
      ? 'ironjunction.assetLab.s36.' + layout() + '.v1'
      : null;
export function s36Zoom() {
  const v = document.querySelector('#viewport')!;
  return Math.min(
    (v.clientWidth - 34) / (detail() ? 23 : 47),
    (v.clientHeight - 42) / (detail() ? 23 : 26),
  );
}
export function s36Catalogue(): Record<string, Definition> {
  return Object.fromEntries(
    Object.entries(s36Variants()).map(([variant, label]) => [
      's36:' + variant,
      {
        label: 'Bayerische S 3/6 · 3673 · ' + label,
        prefix: 'S36-',
        category: 'vehicle',
        object: { type: 's36', variant },
        vehicle: () => ({
          ...sampleFleet()['lok-01'],
          model: 'Bayerische S 3/6',
          number: 'S 3/6 · 3673',
          length: half * 2,
        }),
      },
    ]),
  );
}
export function s36Defaults(): LabAsset[] {
  if (freight()) return freightDefaults();
  if (mixed())
    return [
      { id: 'A01', kind: 'p35n:model', x: -10.4, y: -5, angle: 0.31 },
      { id: 'A02', kind: 'p35n:model', x: 10.4, y: -5, angle: Math.PI + 0.31 },
      { id: 'B01', kind: 'p35n:side', x: -10.4, y: 6, angle: 0 },
      { id: 'B02', kind: 'p35n:side', x: 10.4, y: 6, angle: Math.PI },
      { id: 'S01', kind: 'interlocking', x: 0, y: 15, angle: 0 },
    ];
  if (colors())
    return [
      { id: 'A', kind: 's36:side:green', x: 0, y: -5.15, angle: 0 },
      { id: 'B', kind: 's36:side:brown', x: 0, y: 2.2, angle: 0 },
      { id: 'C', kind: 's36:side:draft', x: 0, y: 9.55, angle: 0 },
    ];
  if (detail())
    return [
      { id: 'L01', kind: 's36:side', x: 0, y: -5.15, angle: 0 },
      { id: 'L02', kind: 's36:model', x: 0, y: 1.55, angle: 0.235 },
      { id: 'L03', kind: 's36:side', x: 0, y: 10.1, angle: Math.PI },
    ];
  return [
    { id: 'A01', kind: 's36:model', x: -11.6, y: -4.8, angle: 0.32 },
    { id: 'A02', kind: 's36:model', x: 11.6, y: -4.8, angle: Math.PI + 0.32 },
    { id: 'B01', kind: 's36:side', x: -11.6, y: 6.5, angle: 0 },
    { id: 'B02', kind: 's36:side', x: 11.6, y: 6.5, angle: Math.PI },
    { id: 'S01', kind: 'interlocking', x: 0, y: 16, angle: 0 },
  ];
}
export function describeS36() {
  if (!s36Setup()) return;
  if (mixed()) {
    document.querySelector('.toolbar > span')!.textContent = freight()
      ? heavy()
        ? 'Bayerische G 5/5 · 5801 · E h4v · 19,34 m'
        : 'Bayerische G 3/4 H · 7055 · 1′C h2 · 17,50 m'
      : 'Bayerische P 3/5 N · 3801 · 2′C n4v · 18,524 m';
    document.querySelector('footer')!.textContent =
      'A01/A02 · Schrägansichten · B01/B02 · Beide Seiten · S01 · Stellwerk zum Maßvergleich';
    return;
  }
  if (colors()) {
    document.querySelector('.toolbar > span')!.textContent =
      'S 3/6 · 3673 · Lackvergleich um 1918';
    document.querySelector('footer')!.textContent =
      'A · Grüne Radsterne   /   B · Rotbraune Radsterne   /   C · Bisheriger Entwurf mit Goldlinien';
    return;
  }
  document.querySelector('.toolbar > span')!.textContent =
    'Bayerische S 3/6 · 3673 · 2′C1′ h4v · 21,396 m';
  document.querySelector('footer')!.textContent = detail()
    ? '3673 · Lok und Tender 2′2′ T 26,2 · Fahrwerk vorwärts und rückwärts'
    : 'A01/A02 · Schrägansichten · B01/B02 · Beide Seiten · S01 · Stellwerk zum Maßvergleich';
}
export function p35nPreview(name = 'P 3/5 N') {
  const spec = s36Preview();
  spec.title = name + ' · Fahrwerk und Versorgung';
  spec.states.push(
    { value: 'entryOpen', label: 'Führerhaustüren öffnen' },
    { value: 'entryClosed', label: 'Führerhaustüren schließen' },
  );
  return spec;
}
export function s36Preview(): PreviewSpec {
  return {
    kind: 'vehicle',
    title: 'S 3/6 · Fahrwerk und Versorgung',
    duration: 11,
    states: [
      { value: 'halt', label: 'Stillstand' },
      { value: 'rolling', label: 'Vorwärts · 6 km/h' },
      { value: 'reverseRolling', label: 'Rückwärts · 6 km/h' },
      { value: 'routeA', label: 'Linksbogen' },
      { value: 'routeB', label: 'Rechtsbogen' },
      ...hatchStates().filter(
        (q) => !['doorOpen', 'doorClosed', 'on', 'off'].includes(q.value),
      ),
      { value: 'doorOpen', label: 'Kohle laden' },
      { value: 'doorClosed', label: 'Kohlevorrat senken' },
      { value: 'on', label: 'Wasserluken öffnen' },
      { value: 'off', label: 'Wasserluken schließen' },
      { value: 'hatchOpen', label: 'Sanddeckel öffnen' },
      { value: 'hatchClosed', label: 'Sanddeckel schließen' },
    ],
  };
}
function familyOf(a: LabAsset) {
  const family = /^(bay55:|loco:bay55$)/.test(a.kind)
    ? 'bay55'
    : /^(g34h:|loco:g34h$)/.test(a.kind)
      ? 'g34h'
      : /^(p35n:|loco:p35n$)/.test(a.kind)
        ? 'p35n'
        : null;
  return family;
}
function pose(a: LabAsset, state: LabState) {
  const family = familyOf(a);
  const { side, angle } = labT11View(
    a.kind.endsWith(':rear') && !a.angle ? { ...a, angle: -Math.PI / 2 } : a,
  );
  const { value, elapsed } = objectPreview(state, a);
  const direction =
    value === 'rolling' ||
    (family && (value === 'routeA' || value === 'routeB'))
      ? -1
      : value === 'reverseRolling'
        ? 1
        : 0;
  const phase =
    (direction * (elapsed ?? 0) * 6) /
    3.6 /
    (family ? models[family].g.radius : S36.radius);
  return {
    family,
    motion: serviceMotion(a, state, family),
    side,
    angle,
    phase,
    finish: finishOf(a.kind),
    chassis: a.kind.endsWith(':chassis'),
  } as const;
}
function previewBogies(family: ReturnType<typeof familyOf>, yaw: number) {
  if (family === 'bay55')
    return {
      [BAY55.front]: { x: BAY55.front, y: 0, yaw },
      [BAY55.rear]: { x: BAY55.rear, y: 0, yaw: -yaw },
    };
  const g = family ? P35N : S36;
  const bogies =
    family === 'g34h'
      ? { [G34H.leading]: { x: G34H.leading, y: 0, yaw } }
      : Object.fromEntries(
          [g.leading, g.rear, g.front, ...(family ? [] : [S36.trailing])].map(
            (x) => [
              x,
              { x, y: 0, yaw: x === g.leading || x === g.front ? yaw : -yaw },
            ],
          ),
        );
  return bogies;
}
function serviceMotion(
  a: LabAsset,
  state: LabState,
  family: keyof typeof models | null,
) {
  const { value, elapsed } = objectPreview(state, a);
  const { water, sand, door, timing, coal, entry } = hatchMotion(a, state);
  const bend = family ? 0.07 * Math.min(1, (elapsed ?? 0) / 2.5) : 0.07;
  const yaw = value === 'routeA' ? -bend : value === 'routeB' ? bend : 0;
  const bogies = previewBogies(family, yaw);
  return {
    entry,
    water,
    sand,
    door,
    cleaning: timing?.elapsed,
    fill: value === 'doorOpen' || value === 'doorClosed' ? coal : 1,
    bogies,
  };
}
export function drawS36Anchors(view: LabView, a: LabAsset, state: LabState) {
  if (state.selected && state.selected !== a.id) return;
  const current = pose(a, state);
  drawEngineAnchors(view, a, state, previewParts(current), current.side);
}
function previewParts({
  angle,
  phase,
  chassis,
  finish,
  motion,
  family,
}: ReturnType<typeof pose>) {
  return family
    ? models[family].place(angle, chassis, phase, motion)
    : placedS36(angle, chassis, phase, finish, motion);
}
const phases = new WeakMap<Container, string>();
export function drawLabS36(view: LabView, a: LabAsset, state: LabState) {
  const current = pose(a, state);
  const { side, angle } = current;
  const key = JSON.stringify(current);
  const cached = restoreNature(view, a);
  const obj = cached
    ? view.hits.get(a.id)!
    : new Container({ label: 'vehicle:' + a.kind });
  if (phases.get(obj) === key) return;
  if (!cached) {
    obj.position.set(a.x, a.y);
    obj.addChild(
      comparisonTrack(angle, side, /:(front|rear)$/.test(a.kind) ? 2 : 11.3),
    );
    view.cars.addChild(obj);
    view.hits.set(a.id, obj);
    retainNature(view, a, obj);
  }
  const draw = () => paint(view, obj, current, cached);
  if (side) draw();
  else gpuScope(draw);
  phases.set(obj, key);
}

function paint(
  view: LabView,
  obj: Container,
  current: ReturnType<typeof pose>,
  cached: boolean,
) {
  const { side, angle, chassis, family } = current;
  const palette = workshopMaterials({
    ...view.coalMaterials,
    ...view.platformMaterials,
  });
  const parts = previewParts(current);
  obj.getChildByLabel('motion')?.destroy({ children: true, context: true });
  const layer = coachLayer(parts, palette, side);
  layer.label = 'motion';
  obj.addChildAt(layer, 1);
  if (!cached && !chassis)
    (family ? models[family].signs : signs)(obj, angle, side);
}

function s36Variants() {
  return {
    model: 'Schrägansicht',
    side: 'Seitenansicht',
    'side:draft': 'Entwurf mit Goldlinien',
    'side:green': 'Grüne Radsterne',
    'side:brown': 'Rotbraune Radsterne',
    'model:green': 'Grüne Radsterne · schräg',
    'model:brown': 'Rotbraune Radsterne · schräg',
    chassis: 'Fahrwerk',
    front: 'Front',
    rear: 'Heck',
  };
}

function freightDefaults(): LabAsset[] {
  const type = heavy() ? 'bay55' : 'g34h';
  const x = heavy() ? BAY55.half : G34H.half;
  return [
    { id: 'A01', kind: type + ':model', x: -10.4, y: -5, angle: 0.31 },
    { id: 'A02', kind: type + ':model', x: 10.4, y: -5, angle: Math.PI + 0.31 },
    { id: 'B01', kind: type + ':side', x: -10.4, y: 6, angle: 0 },
    { id: 'B02', kind: type + ':side', x: 10.4, y: 6, angle: Math.PI },
    { id: 'S01', kind: 'interlocking', x: 0, y: 15, angle: 0 },
    { id: 'Z01', kind: type + ':model', x: x + 1.25, y: 24, angle: 0 },
    { id: 'Z02', kind: 'wagon:g:plain', x: -3.4, y: 24, angle: 0 },
    { id: 'Z03', kind: 'wagon:omk:plain', x: -12.45, y: 24, angle: 0 },
  ];
}
