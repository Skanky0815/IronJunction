import { definition } from './asset-lab-catalogue';
import { objectPreview, type PreviewSpec } from './asset-lab-preview-model';
import type { LabAsset, LabState } from './asset-lab-state';
import type { HrmzMotion } from '../rendering/hrmz-motion';
export function hrmzPreviewSpec(kind: string): PreviewSpec {
  const pair = definition(kind).object!.variant.startsWith('pair');
  return {
    kind: 'vehicle',
    title: pair
      ? 'Langholzpaar · Räder und Schemel im Bogen'
      : 'Hrmz · Räder und Drehschemel',
    duration: 8,
    states: [
      { value: 'rolling', label: 'Räder vorwärts' },
      { value: 'reverseRolling', label: 'Räder rückwärts' },
      ...(pair
        ? [
            { value: 'routeA' as const, label: 'Gerade in den Bogen' },
            { value: 'routeB' as const, label: 'Bogen zur Geraden' },
          ]
        : [
            { value: 'on' as const, label: 'Schemel nach links drehen' },
            { value: 'off' as const, label: 'Schemel nach rechts drehen' },
            { value: 'full' as const, label: 'Schemel pendeln' },
          ]),
    ],
  };
}
export function hrmzPreviewMotion(a: LabAsset, state: LabState): HrmzMotion {
  const mode = definition(a.kind).object!.variant,
    p = objectPreview(state, a);
  const elapsed = p.elapsed ?? 0,
    t = Math.min(1, elapsed / 4),
    ease = t * t * (3 - 2 * t);
  const bend = mode.startsWith('pair-curve') ? Math.PI / 12 : 0;
  return {
    wheelAngle: wheelPhase(p.value, elapsed),
    bolster:
      p.value === 'on'
        ? (ease * Math.PI) / 6
        : p.value === 'off'
          ? (-ease * Math.PI) / 6
          : p.value === 'full'
            ? (Math.sin((elapsed * Math.PI) / 4) * Math.PI) / 6
            : mode.startsWith('turned')
              ? Math.PI / 6
              : 0,
    bend:
      p.value === 'routeA'
        ? (ease * Math.PI) / 12
        : p.value === 'routeB'
          ? ((1 - ease) * Math.PI) / 12
          : bend,
  };
}

function wheelPhase(value: string, elapsed: number) {
  return ['rolling', 'reverseRolling', 'routeA', 'routeB'].includes(value)
    ? (value === 'reverseRolling' ? 1 : -1) * elapsed * 1.3
    : 0;
}
