import { ITV } from '../shared/itv-geometry';
import type { ItvService } from '../rendering/itv-service';
import { placedItv, itvSigns } from '../rendering/itv-model';
import { half as itvHalf, radius as itvRadius } from '../rendering/itv-gear';
import { placedR33, r33Signs, r33DefaultNumber } from '../rendering/r33-model';
import { radius as r33Radius, half as r33Half } from '../rendering/r33-gear';
import { ptlTrain, dxiSetup, describeDxi, dxiDefaults } from './asset-lab-dxi';
import { placedDxi } from '../rendering/dxi-model';
import { radius as dxiRadius, half } from '../rendering/dxi-gear';
import { hatchMotion, hatchStates } from './asset-lab-t161';
import { gpuScope } from '../rendering/gpu/gpu-routing';
import { placedPtl, ptlSigns } from '../rendering/ptl-model';
import { radius } from '../rendering/ptl-gear';
import { Container } from '../rendering/scene';
import { coachLayer } from '../rendering/compartment-coach-paint';
import { workshopMaterials } from '../rendering/workshop-materials';
import { locomotiveVehicle } from '../simulation/locomotive-vehicle';
import { locomotiveClass } from '../simulation/locomotive-classes';
import { comparisonTrack } from './asset-lab-g10-drawing';
import { drawEngineAnchors } from './asset-lab-t161-anchors';
import { labT11View } from './asset-lab-t11';
import { objectPreview, type PreviewSpec } from './asset-lab-preview-model';
import { restoreNature, retainNature } from './asset-lab-nature-cache';
import type { LabView } from './asset-lab-drawing';
import type { Definition } from './asset-lab-catalogue';
import type { LabAsset, LabState } from './asset-lab-state';
const itvSetup = () =>
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('setup') === 'itv';
const r33Setup = () =>
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('setup') === 'r33';
function itvNumber() {
  const n = itvSetup()
    ? new URLSearchParams(location.search).get('nummer')
    : null;
  return n && /^\d{1,5}$/.test(n) ? n : ITV.serial;
}
function r33Number() {
  const value = r33Setup()
    ? new URLSearchParams(location.search).get('nummer')
    : null;
  return value && /^\d{1,5}$/.test(value) ? value : r33DefaultNumber;
}
export const ptlSetup = () =>
  typeof location !== 'undefined' &&
  (itvSetup() ||
    r33Setup() ||
    dxiSetup() ||
    new URLSearchParams(location.search).get('setup') === 'ptl');
const train = () =>
  ptlSetup() && new URLSearchParams(location.search).has('zug');
const front = () =>
  ptlSetup() && !train() && new URLSearchParams(location.search).has('front');
const compare = () =>
  ptlSetup() && new URLSearchParams(location.search).has('lack');
export const ptlKey = () =>
  ptlSetup()
    ? (itvSetup()
        ? 'ironjunction.assetLab.itv.v1.'
        : r33Setup()
          ? 'ironjunction.assetLab.r33.v1.'
          : dxiSetup()
            ? 'ironjunction.assetLab.dxi.v1.'
            : 'ironjunction.assetLab.ptl.v1.') +
      (compare() ? 'lack' : front() ? 'front' : Number(train()))
    : null;
export function ptlZoom() {
  const v = document.querySelector('#viewport')!;
  if (itvSetup() && !train())
    return Math.min((v.clientWidth - 24) / 26, (v.clientHeight - 32) / 22);
  if ((r33Setup() || dxiSetup()) && !train())
    return Math.min((v.clientWidth - 24) / 22, (v.clientHeight - 32) / 22);
  if (compare())
    return Math.min((v.clientWidth - 24) / 23, (v.clientHeight - 32) / 13);
  if (front())
    return Math.min((v.clientWidth - 24) / 11.6, (v.clientHeight - 32) / 8.6);
  return Math.min(
    (v.clientWidth - 24) / (train() ? 32 : 17.5),
    (v.clientHeight - 32) / (train() ? 14 : 20),
  );
}
export function describePtl() {
  if (!ptlSetup()) return;
  if (itvSetup()) {
    document.querySelector('.toolbar > span')!.textContent =
      'Sächsische I TV · ' + itvNumber() + ' · Hartmann 1910 · 11,62 m';
    document.querySelector('footer')!.textContent =
      itvNumber() +
      ' · Entwurf · Zwei Meyer-Triebwerke · Drehzapfenlage geschätzt';
    return;
  }
  if (r33Setup()) {
    document.querySelector('.toolbar > span')!.textContent =
      r33Number() === r33DefaultNumber
        ? 'Bayerische R 3/3 · 4701 · Krauss 1921 · 9,974 m'
        : 'Bayerische R 3/3 · ' + r33Number() + ' · Nummernvorschau · 9,974 m';
    document.querySelector('footer')!.textContent =
      'R 3/3 · ' + r33Number() + ' · Beide Seiten, Führerstand und Fahrwerk';
    return;
  }
  if (dxiSetup()) return describeDxi(train());
  document.querySelector('.toolbar > span')!.textContent =
    'Bayerische PtL 2/2 · 4529 · Glaskasten · 7,004 m';
  document.querySelector('footer')!.textContent = compare()
    ? 'Bayerischer Lokanstrich · S 3/6 und PtL 2/2 im gleichen Maßstab'
    : front()
      ? 'PtL 2/2 · Stirnansicht und vorderer Umlauf'
      : train()
        ? 'Lokalbahnprobe mit zwei C3 als Vergleichswagen · Gegenrichtung unten'
        : 'A · Front und Heck, B · beide Seiten, C · Führerstand und Blindwellenantrieb. Fahrwerk über den Animationstest bewegen.';
}
function localViews() {
  return {
    model: 'Schrägansicht',
    side: 'Seitenansicht',
    front: 'Front',
    rear: 'Heck',
    cab: 'Führerstand',
    chassis: 'Fahrwerk',
  };
}
export function ptlCatalogue(
  dxi: boolean | 'r33' | 'itv' = false,
): Record<string, Definition> {
  if (dxi === 'itv') return itvCatalogue();
  if (dxi === 'r33') return r33Catalogue();
  return Object.fromEntries(
    Object.entries(localViews()).map(([variant, label]) => [
      (dxi ? 'dxi:' : 'ptl:') + variant,
      {
        label: (dxi ? 'D XI · 2021 · ' : 'PtL 2/2 · 4529 · ') + label,
        prefix: dxi ? 'DXI-' : 'PTL-',
        category: 'vehicle',
        object: { type: dxi ? 'dxi' : 'ptl', variant },
        vehicle: () => {
          const spec = locomotiveClass(
            dxi ? 'Bayerische D XI' : 'Bayerische PtL 2/2',
          )!;
          return locomotiveVehicle(
            spec,
            dxi ? 'dxi-2021' : 'ptl-4529',
            spec.number,
          );
        },
      },
    ]),
  );
}
export function ptlDefaults(): LabAsset[] {
  if (itvSetup() || r33Setup()) return localDefaults(itvSetup());
  if (dxiSetup()) return dxiDefaults(train());
  if (compare())
    return [
      { id: 'S36', kind: 's36:side:green', x: 0, y: -1.1, angle: 0 },
      { id: 'PTL', kind: 'ptl:side', x: 0, y: 5.25, angle: 0 },
    ];
  if (train()) return ptlTrain();

  if (front())
    return [
      { id: 'F01', kind: 'ptl:front', x: -3.86, y: 2.1, angle: Math.PI / 2 },
      { id: 'F02', kind: 'ptl:model', x: 1.75, y: 1.8, angle: 0.87 },
    ];
  return [
    { id: 'A01', kind: 'ptl:model', x: -4.24, y: -5.5, angle: 0.46 },
    { id: 'A02', kind: 'ptl:model', x: 4.24, y: -5.5, angle: Math.PI + 0.46 },
    { id: 'B01', kind: 'ptl:side', x: -4.24, y: 2.6, angle: 0 },
    { id: 'B02', kind: 'ptl:side', x: 4.24, y: 2.6, angle: Math.PI },
    { id: 'C01', kind: 'ptl:cab', x: -4.24, y: 7.85, angle: -0.45 },
    { id: 'C02', kind: 'ptl:chassis', x: 4.24, y: 7.85, angle: 0 },
    { id: 'REF', kind: 'interlocking', x: 15, y: 1, angle: 0 },
  ];
}
export function ptlPreview(variant: string, dxi = false): PreviewSpec {
  return {
    kind: 'vehicle',
    title: dxi
      ? 'D XI · Fahrwerk und Klappen'
      : variant === 'chassis'
        ? 'PtL 2/2 · Blindwellenantrieb'
        : 'PtL 2/2 · Fahrwerk und Klappen',
    duration: 11,
    states: [
      { value: 'halt', label: 'Stillstand' },
      { value: 'rolling', label: 'Vorwärts · 6 km/h' },
      { value: 'reverseRolling', label: 'Rückwärts · 6 km/h' },
      ...lidStates(variant, dxi),
    ],
  };
}
function pose(a: LabAsset, state: LabState) {
  const { elapsed, value } = objectPreview(state, a);
  const { water, coal, sand, door, entry, timing } = hatchMotion(a, state);
  const itv = a.kind.startsWith('itv:') || a.kind === 'loco:itv';
  const r33 = a.kind.startsWith('r33:') || a.kind === 'loco:r33';
  const dxi = a.kind.startsWith('dxi:') || a.kind === 'loco:dxi';
  const phase =
    ((elapsed ?? 0) *
      (value === 'rolling' ? -1 : value === 'reverseRolling' ? 1 : 0) *
      6) /
    3.6 /
    (itv ? itvRadius : r33 ? r33Radius : dxi ? dxiRadius : radius);
  return {
    ...labT11View(
      a.kind.endsWith(':rear') && !a.angle ? { ...a, angle: -Math.PI / 2 } : a,
    ),
    phase,
    dxi,
    r33,
    itv,
    ...localModel(itv, r33, dxi),
    service: { entry, water, coal, sand, door, cleaning: timing?.elapsed ?? 0 },
    variant: a.kind.startsWith('loco:') ? 'model' : a.kind.split(':')[1],
  };
}
export function drawPtlAnchors(view: LabView, a: LabAsset, state: LabState) {
  if (state.selected && state.selected !== a.id) return;
  const { side, angle, phase, variant, service, model } = pose(a, state);
  drawEngineAnchors(
    view,
    a,
    state,
    model(angle, phase, variant, service),
    side,
  );
}
const phases = new WeakMap<Container, string>();
export function drawLabPtl(view: LabView, a: LabAsset, state: LabState) {
  const current = pose(a, state);
  const { angle, side, phase, variant, service } = current;
  const cached = restoreNature(view, a);
  const obj = cached
    ? view.hits.get(a.id)!
    : new Container({ label: 'vehicle:' + a.kind });
  const key = JSON.stringify([phase, service]);
  if (phases.get(obj) === key) return;
  if (!cached) {
    obj.position.set(a.x, a.y);
    obj.addChild(
      comparisonTrack(
        angle,
        side,
        /front|rear/.test(variant) ? 1.8 : current.lengthHalf,
      ),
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
function movingParts(dxi: boolean, r33: boolean, itv: boolean) {
  const prefix = itv ? 'itv:' : r33 ? 'r33:' : dxi ? 'dxi:' : 'ptl:';
  return (q: { id: string }) =>
    !q.id.startsWith(prefix) ||
    /:(rods:|entry-door:|hatch:|smokebox-door|spokes$|counterweight$)/.test(
      q.id,
    );
}
function paint(
  view: LabView,
  obj: Container,
  state: ReturnType<typeof pose>,
  cached: boolean,
) {
  const { side, angle, phase, variant, service, dxi, r33, model } = state;
  const palette = workshopMaterials({
    ...view.coalMaterials,
    ...view.platformMaterials,
  });
  const parts = model(angle, phase, variant, service);
  const moving = movingParts(dxi, r33, state.itv);
  if (!cached && !side)
    obj.addChild(
      coachLayer(
        parts.filter((q) => !moving(q)),
        palette,
        false,
      ),
    );
  obj.getChildByLabel('motion')?.destroy({ children: true, context: true });
  const layer = coachLayer(side ? parts : parts.filter(moving), palette, side);
  layer.label = 'motion';
  obj.addChildAt(layer, side ? 1 : 2);
  if (!cached) signs(obj, state);
}
function signs(obj: Container, state: ReturnType<typeof pose>) {
  const { variant, angle, side, dxi, r33 } = state;
  if (variant !== 'chassis') {
    if (state.itv) itvSigns(obj, angle, side, itvNumber());
    else if (r33) r33Signs(obj, angle, side, r33Number());
    else ptlSigns(obj, angle, side, undefined, dxi);
  }
}

function lidStates(variant: string, dxi: boolean): PreviewSpec['states'] {
  if (variant === 'chassis') return [];
  const states: PreviewSpec['states'] = [...hatchStates()];
  if (dxi)
    states.push(
      { value: 'entryOpen', label: 'Führerhaustüren öffnen' },
      { value: 'entryClosed', label: 'Führerhaustüren schließen' },
    );
  if (variant === 'cab') return states;
  return [
    ...states,
    { value: 'hatchOpen', label: 'Sanddeckel öffnen' },
    { value: 'hatchClosed', label: 'Sanddeckel schließen' },
  ];
}

function r33Catalogue(): Record<string, Definition> {
  return Object.fromEntries(
    Object.entries(localViews()).map(([variant, label]) => [
      'r33:' + variant,
      {
        label: 'R 3/3 · ' + label,
        prefix: 'R33-',
        category: 'vehicle',
        object: { type: 'r33', variant },
        vehicle: () =>
          locomotiveVehicle(
            locomotiveClass('Bayerische R 3/3')!,
            'r33-' + r33Number(),
            'R 3/3 · ' + r33Number(),
          ),
      },
    ]),
  );
}

export function r33Preview(variant: string) {
  const spec = ptlPreview(variant, true);
  return {
    ...spec,
    title: 'R 3/3 · Fahrwerk und Klappen',
  };
}

function itvCatalogue(): Record<string, Definition> {
  return Object.fromEntries(
    Object.entries(localViews()).map(([variant, label]) => [
      'itv:' + variant,
      {
        label: 'Sächsische I TV · ' + label,
        prefix: 'ITV-',
        category: 'vehicle',
        object: { type: 'itv', variant },
        vehicle: () =>
          locomotiveVehicle(
            locomotiveClass(ITV.model)!,
            'itv-' + itvNumber(),
            'I TV · ' + itvNumber(),
          ),
      },
    ]),
  );
}

function localDefaults(itv: boolean) {
  return dxiDefaults(train(), itv ? itvHalf : r33Half).map((a) => ({
    ...a,
    kind: a.kind.replace('dxi:', itv ? 'itv:' : 'r33:'),
    x: itv && !train() ? a.x * 1.17 : a.x,
  }));
}

function localModel(itv: boolean, r33: boolean, dxi: boolean) {
  if (itv)
    return {
      lengthHalf: itvHalf,
      model: (
        angle: number,
        phase: number,
        variant: string,
        service: ItvService,
      ) => placedItv(angle, phase, variant, 0, service),
    };
  if (r33) return { lengthHalf: r33Half, model: placedR33 };
  return dxi
    ? { lengthHalf: half, model: placedDxi }
    : { lengthHalf: 3.502, model: placedPtl };
}

export function itvPreview(variant: string) {
  const spec = ptlPreview(variant);
  return {
    ...spec,
    title: 'I TV · Meyer-Triebwerke',
  };
}
