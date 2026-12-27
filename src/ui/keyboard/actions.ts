import type { StationKey } from '../../shared/district';
import type { Network } from '../../shared/types';
import type { AppCtx } from '../app/derive';
import type { PanDirection } from './held-pan';
import {
  pan,
  zoom,
  fit,
  rotate,
  tilt,
  nextLocomotive,
  switchInterlocking,
  openInterlocking,
  escape,
  trigger,
  reverse,
  couple,
  speedStep,
  blowWhistle,
} from './commands';
import { JUMP_ACTIONS, jumpActions } from '../jump/jump-actions';

export type ShortcutContext = 'global' | 'vehicle' | 'interlocking';
export type ShortcutAction = {
  id: string;
  label: string;
  context: ShortcutContext;
  keys: string[];
  station?: StationKey;
  repeat?: boolean;
  hold?: PanDirection;
  turn?: number;
  fixed?: boolean;
  run: (ctx: AppCtx) => boolean;
};

export const CONTEXT_LABELS: Record<ShortcutContext, string> = {
  global: 'Immer',
  vehicle: 'Lok ausgewählt',
  interlocking: 'Stellwerkleiste geöffnet',
};

const ui = (id: string) => () => trigger(id);

const COMMON_ACTIONS: ShortcutAction[] = [
  {
    id: 'pan-up',
    label: 'Karte nach oben',
    context: 'global',
    keys: ['W', 'ArrowUp'],
    hold: { x: 0, y: 1 },
    run: pan(0, 1),
  },
  {
    id: 'pan-down',
    label: 'Karte nach unten',
    context: 'global',
    keys: ['S', 'ArrowDown'],
    hold: { x: 0, y: -1 },
    run: pan(0, -1),
  },
  {
    id: 'pan-left',
    label: 'Karte nach links',
    context: 'global',
    keys: ['A', 'ArrowLeft'],
    hold: { x: 1, y: 0 },
    run: pan(1, 0),
  },
  {
    id: 'pan-right',
    label: 'Karte nach rechts',
    context: 'global',
    keys: ['D', 'ArrowRight'],
    hold: { x: -1, y: 0 },
    run: pan(-1, 0),
  },
  {
    id: 'zoom-in',
    label: 'Hineinzoomen',
    context: 'global',
    keys: ['I'],
    repeat: true,
    run: zoom(1.25),
  },
  {
    id: 'zoom-out',
    label: 'Herauszoomen',
    context: 'global',
    keys: ['O'],
    repeat: true,
    run: zoom(0.8),
  },
  {
    id: 'spin-left',
    label: 'Ansicht flüssig nach links drehen',
    context: 'global',
    keys: ['Q'],
    turn: -1,
    run: rotate(-1),
  },
  {
    id: 'spin-right',
    label: 'Ansicht flüssig nach rechts drehen',
    context: 'global',
    keys: ['E'],
    turn: 1,
    run: rotate(1),
  },
  {
    id: 'rotate-left',
    label: 'Ansicht 45° nach links drehen',
    context: 'global',
    keys: [','],
    run: rotate(-1),
  },
  {
    id: 'rotate-right',
    label: 'Ansicht 45° nach rechts drehen',
    context: 'global',
    keys: ['.'],
    run: rotate(1),
  },
  {
    id: 'tilt-up',
    label: 'Ansicht steiler',
    context: 'global',
    keys: ['PageUp'],
    run: tilt(1),
  },
  {
    id: 'tilt-down',
    label: 'Ansicht flacher',
    context: 'global',
    keys: ['PageDown'],
    run: tilt(-1),
  },
  {
    id: 'fit',
    label: 'Karte einpassen',
    context: 'global',
    keys: ['0'],
    run: fit,
  },
  {
    id: 'pause',
    label: 'Pause / Fortsetzen',
    context: 'global',
    keys: ['Space'],
    run: ui('pause'),
  },
  {
    id: 'speed-up',
    label: 'Schneller',
    context: 'global',
    keys: ['+'],
    run: speedStep(1),
  },
  {
    id: 'speed-down',
    label: 'Langsamer',
    context: 'global',
    keys: ['-'],
    run: speedStep(-1),
  },
  {
    id: 'speed-1',
    label: 'Tempo 1×',
    context: 'global',
    keys: [],
    run: ui('speed-1'),
  },
  {
    id: 'speed-2',
    label: 'Tempo 2×',
    context: 'global',
    keys: [],
    run: ui('speed-2'),
  },
  {
    id: 'speed-4',
    label: 'Tempo 4×',
    context: 'global',
    keys: [],
    run: ui('speed-4'),
  },
  {
    id: 'speed-8',
    label: 'Tempo 8×',
    context: 'global',
    keys: [],
    run: ui('speed-8'),
  },
  {
    id: 'next-loco',
    label: 'Nächste Lok auswählen',
    context: 'global',
    keys: ['N'],
    run: nextLocomotive,
  },
  {
    id: 'interlocking',
    label: 'Stellwerkleiste öffnen',
    context: 'global',
    keys: ['B'],
    run: openInterlocking,
  },
  {
    id: 'close',
    label: 'Abbrechen / Schließen',
    context: 'global',
    keys: ['Escape'],
    fixed: true,
    run: escape,
  },
  {
    id: 'route',
    label: 'Fahrziel setzen',
    context: 'vehicle',
    keys: ['Z'],
    run: ui('route'),
  },
  {
    id: 'stop',
    label: 'Anhalten / Fahrauftrag abbrechen',
    context: 'vehicle',
    keys: ['H'],
    run: ui('stop'),
  },
  {
    id: 'reverse',
    label: 'Richtung wechseln',
    context: 'vehicle',
    keys: ['R'],
    run: reverse,
  },
  {
    id: 'couple',
    label: 'Ankuppeln',
    context: 'vehicle',
    keys: ['K'],
    run: couple,
  },
  {
    id: 'mode',
    label: 'Rangier- / Zugfahrt umschalten',
    context: 'vehicle',
    keys: ['T'],
    run: ui('mode'),
  },
  {
    id: 'whistle-short',
    label: 'Kurzer Rangierpfiff',
    context: 'vehicle',
    keys: ['P'],
    run: blowWhistle('shuntingWhistle'),
  },
  {
    id: 'whistle-long',
    label: 'Langer Pfiff',
    context: 'vehicle',
    keys: ['L'],
    run: blowWhistle('trainWhistle'),
  },
  {
    id: 'track-plan',
    label: 'Gleisplan ein- und ausblenden',
    context: 'interlocking',
    keys: ['M'],
    run: ui('track-plan'),
  },
  {
    id: 'box-prev',
    label: 'Vorheriges Stellwerk',
    context: 'interlocking',
    keys: ['Y'],
    run: switchInterlocking(-1),
  },
  {
    id: 'box-next',
    label: 'Nächstes Stellwerk',
    context: 'interlocking',
    keys: ['X'],
    run: switchInterlocking(1),
  },
];
export const ACTIONS: ShortcutAction[] = [
  ...COMMON_ACTIONS,
  ...JUMP_ACTIONS.map((j) => j.action),
];
export function actionsFor(network?: Network): ShortcutAction[] {
  if (!network) return COMMON_ACTIONS;
  return [...COMMON_ACTIONS, ...jumpActions(network).map((j) => j.action)];
}
