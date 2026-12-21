import { SIGNAL_BOX_VARIANTS } from '../rendering/signal-box-layout';
import type { Definition } from './asset-lab-catalogue';
import type { LabAsset } from './asset-lab-state';

export const signalBoxSetup = () =>
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('setup') === 'signal-box';
export function signalBoxZoom() {
  const host = document.querySelector('#viewport')!;
  return Math.min(
    24,
    Math.max(
      8,
      Math.min((host.clientWidth - 35) / 31, (host.clientHeight - 60) / 30),
    ),
  );
}

export function signalBoxCatalogue(): Record<string, Definition> {
  return Object.fromEntries(
    Object.entries(SIGNAL_BOX_VARIANTS).map(([variant, label]) => [
      `signal-box:${variant}`,
      {
        label: `Stellwerk · ${label}`,
        prefix: 'SW',
        category: 'scenery',
        object: { type: 'signalBox', variant },
      },
    ]),
  );
}

export function signalBoxDefaults(): LabAsset[] {
  return [
    { id: 'SW01', kind: 'signal-box:standard', x: -9, y: -7, angle: 0 },
    { id: 'SW02', kind: 'signal-box:compact', x: 9, y: -7, angle: Math.PI / 9 },
    {
      id: 'SW03',
      kind: 'signal-box:telegraph',
      x: -9,
      y: 9,
      angle: (Math.PI * 10) / 9,
    },
    { id: 'S01', kind: 'interlocking', x: 9, y: 9, angle: 0 },
    { id: 'T01', kind: 't3', x: 0, y: 0, angle: 0 },
  ];
}
