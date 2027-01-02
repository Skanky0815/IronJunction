import { bayCoveredPreview } from './asset-lab-bay-covered';
import { bayTankPreview, petroleumPreview } from './asset-lab-bay-tanks';
import { topfPreview } from './asset-lab-topf';
import { workshopPreviewSpec } from './asset-lab-workshop-preview';
import { saxA7Keys } from '../shared/saxon-a7';
import { itvPreview, ptlPreview, r33Preview } from './asset-lab-ptl';
import { p35nPreview, s36Preview } from './asset-lab-s36';
import { t18Preview } from './asset-lab-t18';
import { beerPreview } from './asset-lab-beer-preview';
import { fishPreviewSpec } from './asset-lab-fischwagen-preview';
import { gmlPreviewSpec } from './asset-lab-gml-preview';
import { iic13PreviewSpec } from './asset-lab-iic13-preview';
import { a8PreviewSpec } from './asset-lab-a8-preview';
import { pfwPreviewSpec } from './asset-lab-pfw-preview';
import { ssmlPreviewSpec } from './asset-lab-ssml-preview';
import { flatWagonPreviewSpec } from './asset-lab-flat-wagon-preview';
import { crossingPreviewSpec } from './asset-lab-crossing';
import { hrmzPreviewSpec } from './asset-lab-hrmz-preview';
import { pw4PreviewSpec } from './asset-lab-pw4-preview';
import { ommkPreviewSpec } from './asset-lab-ommk-preview';
import { expressPreviewSpec } from './asset-lab-express-preview';
import { pwPostPreviewSpec } from './asset-lab-pwpost-preview';
import { ccPreviewSpec } from './asset-lab-cc-preview';
import { pwPreviewSpec } from './asset-lab-pw-preview';
import { smlPreviewSpec } from './asset-lab-sml-preview';
import { p8PreviewSpec } from './asset-lab-p8-preview';
import { s9PreviewSpec } from './asset-lab-s9';
import { t161PreviewSpec } from './asset-lab-t161';
import { g3PreviewSpec } from './asset-lab-g3';
import { s1PreviewSpec } from './asset-lab-s1-preview';
import { g10lPreviewSpec, isTenderPreview } from './asset-lab-g10l';
import { g81PreviewSpec } from './asset-lab-g81-preview';
import { t11PreviewSpec } from './asset-lab-t11-preview';
import { t3PreviewSpec } from './asset-lab-t3-preview';
import { pw3PreviewSpec } from './asset-lab-pw3-preview';
import { coachPreviewSpec, localPreviewSpec } from './asset-lab-coach-preview';
import { omkPreviewSpec } from './asset-lab-omk-preview';
import { g10PreviewSpec } from './asset-lab-g10-preview';
import { TONGUE_DURATION } from '../rendering/tracks/tongue-motion';
import { LANTERN_DURATION } from '../rendering/switch-lantern-model';
import { QUARRY_LOADING_DURATION } from '../rendering/quarry-overhead-state';
import { SEMAPHORE_DURATION } from '../rendering/semaphore-arms';
import { definition, isWaterCrane } from './asset-lab-catalogue';
import { slipPreviewSpec } from './asset-lab-junctions';
import type { LabAsset, LabState, LabPreviewState } from './asset-lab-state';
export type PreviewValue =
  | 'occupied'
  | 'opening'
  | 'closing'
  | 'rolling'
  | 'reverseRolling'
  | 'entryOpen'
  | 'entryClosed'
  | 'doorLeft'
  | 'doorRight'
  | 'coverOpen'
  | 'coverClosed'
  | 'doorOpen'
  | 'hatchOpen'
  | 'hatchClosed'
  | 'doorClosed'
  | 'on'
  | 'off'
  | 'halt'
  | 'proceed'
  | 'diverging'
  | 'straight'
  | 'branch'
  | 'full'
  | 'half'
  | 'empty'
  | 'routeA'
  | 'routeB'
  | 'routeC1'
  | 'routeC2';
type Choice = { value: PreviewValue; label: string };
export type PreviewSpec = {
  kind:
    | 'vehicle'
    | 'coal'
    | 'crane'
    | 'signal'
    | 'switch'
    | 'lamp'
    | 'building'
    | 'unloading'
    | 'none';
  title: string;
  duration: number | null;
  states: Choice[];
};
export function previewSpec(kind: string): PreviewSpec {
  if (kind.startsWith('nm:bay-')) return bayCoveredPreview;
  if (/^wagon:mffep(cab)?:/.test(kind)) return petroleumPreview;
  if (kind.startsWith('wagon:bayp:')) return bayTankPreview;
  if (kind.startsWith('wagon:topf:')) return topfPreview;
  if (kind.startsWith('personnel:wartung-')) return workshopPreviewSpec();
  const vehicle = vehiclePreviewSpec(kind);
  if (vehicle) return vehicle;
  if (
    [
      'turnout:wire-channel',
      'turnout:wire-duct',
      'turnout:wire-guide-bundle',
      'turnout:wire-underpass',
    ].includes(kind)
  )
    return {
      kind: 'none',
      title: 'Animationstest',
      duration: null,
      states: [],
    };
  if (definition(kind).object?.type === 'pw' && !kind.includes('crate:'))
    return pwPreviewSpec(kind);
  if (definition(kind).object?.type === 'ommk')
    return ommkPreviewSpec(definition(kind).object!.variant);
  return animatedPreviewSpec(kind);
}

function shortPreview(kind: string): PreviewSpec {
  if (!kind.includes(':kr:') && !saxA7Keys.includes(kind.split(':')[1]))
    return {
      kind: 'vehicle',
      title: 'Seitentüren und freie Stirnwand',
      duration: 2,
      states: [
        { value: 'doorOpen', label: 'Seitentüren öffnen' },
        { value: 'doorClosed', label: 'Seitentüren schließen' },
        { value: 'hatchOpen', label: 'Frontklappe öffnen' },
        { value: 'hatchClosed', label: 'Frontklappe schließen' },
      ],
    };
  return {
    kind: 'vehicle',
    title: 'Seitentüren und sechs Klappdeckel',
    duration: 3,
    states: [
      { value: 'doorOpen', label: 'Öffnen' },
      { value: 'doorClosed', label: 'Schließen' },
    ],
  };
}
function vehiclePreviewSpec(kind: string): PreviewSpec | null {
  if (/^wagon:(x|xcab|xplatform):/.test(kind)) return workPreview(kind);
  if (
    definition(kind).object?.type === 'shortWagon' &&
    !kind.endsWith(':loaded')
  )
    return shortPreview(kind);
  if (kind.startsWith('bierwagen:') || kind.startsWith('nm:esslingen'))
    return beerPreview(kind);
  if (definition(kind).object?.type === 'fischwagen') return fishPreviewSpec;
  if (definition(kind).object?.type === 'gml') return gmlPreviewSpec(kind);
  if (definition(kind).object?.type === 'iic13') return iic13PreviewSpec();
  if (definition(kind).object?.type === 'v') return a8PreviewSpec(kind);
  if (definition(kind).object?.type === 'pfw') return pfwPreviewSpec();
  if (definition(kind).object?.type === 'ssml') return ssmlPreviewSpec(kind);
  if (definition(kind).object?.type === 'flatWagon')
    return flatWagonPreviewSpec(kind);
  if (definition(kind).object?.type === 'hrmz') return hrmzPreviewSpec(kind);
  if (definition(kind).object?.type === 'pw4')
    return pw4PreviewSpec(kind.startsWith('pw4:postal:'));
  if (
    definition(kind).object?.type === 'crossing' &&
    !/(keeper|warning|ramps)$/.test(kind)
  )
    return crossingPreviewSpec();
  return null;
}
function animatedPreviewSpec(kind: string): PreviewSpec {
  if (['quarry:overhead', 'quarry:overheadPlant'].includes(kind))
    return overheadSpec();
  const d = definition(kind),
    object = d.object;
  if (object?.type === 'expressCoach' && !object.variant.includes(':bogie'))
    return expressPreviewSpec(object.variant.startsWith('badPw06:'));
  if (object?.type === 'local') return localPreviewSpec(object.variant);
  if (object?.type === 'cc') return ccPreviewSpec(object.variant);
  if (object?.type === 'sml') return smlPreviewSpec();
  const locomotive = locomotivePreviewSpec(object, kind);
  if (locomotive) return locomotive;
  if (object?.type === 'pwpost' && object.variant === 'model')
    return pwPostPreviewSpec(kind.startsWith('post:'));
  if (object?.type === 'pw3') return pw3PreviewSpec();
  if (object?.type === 'coach') return coachPreviewSpec();
  if (object?.type === 'omk') return omkPreviewSpec(object.variant);
  if (object?.type === 'g10') return g10PreviewSpec(object.variant);
  if (
    object?.type === 'station' &&
    !['porch', 'annex'].includes(object.variant)
  )
    return stationPreviewSpec();
  if (object?.type === 'platform' && object.variant === 'lamp')
    return lampPreviewSpec();
  if (d.bunkerOffset) return coalPreviewSpec();
  if (isWaterCrane(kind)) return cranePreviewSpec();
  return trackPreviewSpec(object);
}
type LabObject = ReturnType<typeof definition>['object'];
function tankPreview(object: LabObject) {
  if (object?.type === 't18') return t18Preview(object.variant);
  if (object?.type === 'vib') return t18Preview(object.variant, 'VI b');
  if (object?.type === 'wt5') return t18Preview(object.variant, 'T 5');
  if (object?.type === 'vic') return t18Preview(object.variant, 'VI c');
}
const elPreview = /^(?:loco:)?(s101b|s101el|s[45]el)(?:-model:|$)/;
function locomotivePreviewSpec(object: LabObject, kind: string) {
  if (object?.type === 'p8') return p8PreviewSpec(object.variant);
  if (object?.type === 's9') return s9PreviewSpec();
  if (object?.type === 'xviiih') return p35nPreview('XVIII H');
  if (object?.type === 'bay55') return p35nPreview('G 5/5');
  if (object?.type === 'g34h') return p35nPreview('G 3/4 H');
  if (object?.type === 'p35n') return p35nPreview();
  if (object?.type === 's36') return s36Preview();
  if (object?.type === 'gt44')
    return {
      ...ptlPreview(object.variant),
      title: 'Gt 2×4/4 · Mallet-Triebwerke',
    };
  if (object?.type === 'itv') return itvPreview(object.variant);
  if (object?.type === 'dii' || object?.type === 'r33')
    return r33Preview(object.variant, object.type === 'dii');
  if (object?.type === 'dxi') return ptlPreview(object.variant, true);
  if (object?.type === 'ptl') return ptlPreview(object.variant);
  const tank = tankPreview(object);
  if (tank) return tank;
  if (object?.type === 't161') return t161PreviewSpec(object.variant);
  if (object?.type === 'g3') return g3PreviewSpec();
  if (object?.type === 's1') return s1PreviewSpec(object.variant);
  const k = elPreview.exec(kind)?.[1] ?? object?.type;
  if (isTenderPreview(k)) return g10lPreviewSpec(k);
  if (object?.type === 'g81') return g81PreviewSpec(object.variant);
  if (object?.type === 't11') return t11PreviewSpec(object.variant);
  if (object?.type === 't3') return t3PreviewSpec(object.variant);
  return null;
}
function trackPreviewSpec(object: LabObject) {
  if (object?.type === 'signal') return signalSpec(object.variant);
  if (object?.type === 'turnout' && object.variant.startsWith('slip-'))
    return slipPreviewSpec(object.variant);
  if (object?.type === 'turnout' || object?.type === 'switch')
    return switchPreviewSpec(object.type === 'switch', object.variant);
  const none: PreviewSpec = {
    kind: 'none',
    title: 'Animationstest',
    duration: null,
    states: [],
  };
  return none;
}
function switchPreviewSpec(lantern: boolean, variant: string): PreviewSpec {
  const tongues = /^(study|drive|wire)-/.test(variant);
  const wye = variant === 'study-wye';
  return {
    kind: 'switch',
    title: lantern ? 'Weichenlaterne testen' : 'Weichenstellung testen',
    duration: lantern ? LANTERN_DURATION : tongues ? TONGUE_DURATION : null,
    states: [
      { value: 'straight', label: wye ? 'Links' : 'Gerade' },
      { value: 'branch', label: wye ? 'Rechts' : 'Abzweig' },
    ],
  };
}
function signalSpec(variant: string): PreviewSpec {
  const labels = variant.startsWith('ground')
    ? ['Sh 0 · Halt', 'Sh 1 · Rangieren']
    : variant === 'distant'
      ? ['Vr 0 · Halt erwarten', 'Vr 1 · Fahrt erwarten']
      : ['Hp 0 · Halt', 'Hp 1 · Fahrt'];
  const states: Choice[] = [
    { value: 'halt', label: labels[0] },
    { value: 'proceed', label: labels[1] },
  ];
  if (variant === 'semaphore2')
    states.push({ value: 'diverging', label: 'Hp 2 · Langsamfahrt' });
  return {
    kind: 'signal',
    title: 'Signal testen',
    duration:
      variant === 'semaphore2'
        ? SEMAPHORE_DURATION
        : variant.startsWith('ground') ||
            variant.startsWith('semaphore') ||
            variant === 'distant'
          ? 1.3
          : 1,
    states,
  };
}
function defaultPreview(kind: string): LabPreviewState {
  return {
    elapsed: null,
    value: previewSpec(kind).states[0]?.value ?? 'halt',
    swingDirection: 'auto',
  };
}
export function objectPreview(state: LabState, a: LabAsset): LabPreviewState {
  return a.id === state.previewId
    ? {
        elapsed: state.elapsed,
        value: state.previewValue,
        swingDirection: state.swingDirection,
      }
    : (state.previews[a.id] ?? defaultPreview(a.kind));
}
export function syncLabPreview(state: LabState) {
  const selected = state.assets.find((a) => a.id === state.selected);
  if (state.previewId !== state.selected) {
    const old = state.assets.find((a) => a.id === state.previewId);
    if (old) state.previews[old.id] = objectPreview(state, old);
    const next = selected
      ? (state.previews[selected.id] ?? defaultPreview(selected.kind))
      : defaultPreview('crane');
    state.previewId = state.selected;
    state.elapsed = next.elapsed;
    state.previewValue = next.value;
    state.swingDirection = next.swingDirection;
    state.playing = false;
  }
  for (const id of Object.keys(state.previews))
    if (!state.assets.some((a) => a.id === id)) delete state.previews[id];
}

function coalPreviewSpec(): PreviewSpec {
  return {
    kind: 'coal',
    title: 'Bekohlung testen',
    duration: 30,
    states: [
      { value: 'full', label: 'Bansen voll' },
      { value: 'half', label: 'Bansen halb voll' },
      { value: 'empty', label: 'Bansen leer' },
    ],
  };
}

function lampPreviewSpec(): PreviewSpec {
  return {
    kind: 'lamp',
    title: 'Bahnsteiglampe testen',
    duration: null,
    states: [
      { value: 'off', label: 'Aus' },
      { value: 'on', label: 'An · warmes Licht' },
    ],
  };
}

function stationPreviewSpec(): PreviewSpec {
  return {
    kind: 'building',
    title: 'Gebäudevariante',
    duration: null,
    states: [
      { value: 'off', label: 'Ohne Holzvorbau' },
      { value: 'on', label: 'Mit Holzvorbau' },
    ],
  };
}

function cranePreviewSpec(): PreviewSpec {
  return {
    kind: 'crane',
    title: 'Wasserkran testen',
    duration: 45,
    states: [],
  };
}

function overheadSpec(): PreviewSpec {
  return {
    kind: 'unloading',
    title: 'Silo-Verladung testen',
    duration: QUARRY_LOADING_DURATION,
    states: [
      { value: 'halt', label: 'Geschlossen · Wagen leer' },
      { value: 'proceed', label: 'Schieber geöffnet' },
      { value: 'full', label: 'Verladung beendet · Wagen gefüllt' },
    ],
  };
}

function workPreview(kind: string): PreviewSpec | null {
  if (definition(kind).vehicle!().load) return null;
  return {
    kind: 'vehicle',
    title: 'Seitentüren',
    duration: 2,
    states: [
      { value: 'doorOpen', label: 'Seitentüren öffnen' },
      { value: 'doorClosed', label: 'Seitentüren schließen' },
    ],
  };
}
