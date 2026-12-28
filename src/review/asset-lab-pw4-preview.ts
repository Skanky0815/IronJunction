import { objectPreview, type PreviewSpec } from './asset-lab-preview-model';
import { definition } from './asset-lab-catalogue';
import type { LabAsset, LabState } from './asset-lab-state';
import type { Pw4Motion } from '../rendering/pw4-motion';
export function pw4PreviewSpec(post = false): PreviewSpec {
  const load = post ? 'Pakete' : 'Gepäck';
  return {
    kind: 'vehicle',
    title: post
      ? 'Post4ü · Halle 2874 · Posttüren und Pakete'
      : 'Pw4ü · Schiebetüren und Gepäck',
    duration: 6,
    states: pw4States(load),
  };
}
function pw4States(load: string): PreviewSpec['states'] {
  return [
    { value: 'rolling', label: 'Räder vorwärts' },
    { value: 'reverseRolling', label: 'Räder rückwärts' },
    { value: 'halt', label: 'Grundstellung' },
    {
      value: 'doorOpen',
      label: 'Beide Seiten öffnen · ' + load,
    },
    {
      value: 'doorClosed',
      label: 'Beide Seiten schließen · ' + load,
    },
    {
      value: 'on',
      label: 'Nur Seite rechts öffnen · ' + load,
    },
    {
      value: 'off',
      label: 'Nur Seite links öffnen · ' + load,
    },
    { value: 'empty', label: 'Beide Seiten öffnen · leer' },
  ];
}
export function pw4PreviewMotion(a: LabAsset, state: LabState): Pw4Motion {
  const p = objectPreview(state, a),
    open = definition(a.kind).object!.variant.endsWith(':open');
  if (
    p.value === 'halt' ||
    ((a.kind.startsWith('pw4:bay06:') || a.kind.startsWith('pw4:sax241')) &&
      p.elapsed === null)
  )
    return { door: Number(open), side: 0, loaded: open };
  const t = Math.max(0, Math.min(1, (p.elapsed ?? 3) / 3)),
    ease = t * t * (3 - 2 * t);
  return {
    wheelAngle: ['rolling', 'reverseRolling'].includes(p.value)
      ? (p.value === 'rolling' ? -1 : 1) * (p.elapsed ?? 0) * 1.3
      : 0,
    door: ['rolling', 'reverseRolling'].includes(p.value)
      ? 0
      : p.value === 'doorClosed'
        ? 1 - ease
        : ease,
    side: p.value === 'on' ? 1 : p.value === 'off' ? -1 : 0,
    loaded: p.value !== 'empty',
  };
}
