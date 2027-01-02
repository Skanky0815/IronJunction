import { talbots } from '../shared/el-talbot';
import { talbotPreview } from './el-talbot';
import { otClass } from '../rendering/ot-model';
import { wagonVehicle } from '../simulation/wagon-vehicles';
import type { Definition } from './asset-lab-catalogue';
import type { LabAsset } from './asset-lab-state';

const views = [
  ['empty', 'Leer', 0.22, -8, -7],
  ['reverse', 'Gegenseite', Math.PI + 0.22, 0, -7],
  ['side', 'Seitenansicht', 0, -8, 0],
  ['open', 'Klappen offen', -0.2, 0, 0],
  ['full', 'Schotter', 0.22, 8, -7],
  ['coal', 'Kohle', -0.22, 8, 0],
] as const;
export const otSetup = () =>
  typeof location !== 'undefined' &&
  ['ot', 'ot-1906', 'el-talbot'].includes(
    new URLSearchParams(location.search).get('setup') ?? '',
  );

export const talbotSetup = () =>
  new URLSearchParams(location.search).get('setup') === 'el-talbot';
function previewVehicle(key: string) {
  const t = talbots.find((t) => t.key === key.split(':')[0]);
  if (t) {
    const v = talbotPreview(t);
    return key.endsWith(':full')
      ? { ...v, load: v.capacity, cargo: 'Eisenerz' }
      : v;
  }
  const v = wagonVehicle(otClass, {
    id: 'lab-ot',
    number: 'Saarbrücken 58160',
    owner: 'Baukasten',
  });
  if (key === 'coal' || key === 'full')
    return {
      ...v,
      load: v.capacity,
      cargo: key === 'coal' ? 'Kohle' : 'Schotter',
    };
  return v;
}

export function otCatalogue(): Record<string, Definition> {
  return Object.fromEntries(
    [
      ...views,
      ...talbots.flatMap(
        (t) =>
          [
            [t.key, t.model],
            [t.key + ':full', t.model + ' · Eisenerz'],
            [t.key + ':open', t.model + ' · Klappen offen'],
          ] as const,
      ),
    ].map(([key, label]) => [
      'ot:' + key,
      {
        label: key.startsWith('el') ? label : 'Ot · Trichterwagen · ' + label,
        prefix: 'OT',
        category: 'vehicle',
        object: { type: 'ot', variant: key },
        vehicle: () => previewVehicle(key),
      },
    ]),
  );
}
export function otDefaults(): LabAsset[] {
  if (talbotSetup())
    return [
      ...talbots.flatMap((t, i) =>
        [0, Math.PI + 0.24].map((angle, j) => ({
          id: t.key + j,
          kind: 'ot:' + t.key + (j ? ':full' : ''),
          x: 2,
          y: -9 + i * 11 + j * 5.5,
          angle,
        })),
      ),
      { id: 'REF', kind: 'interlocking', x: -13, y: 3, angle: 0 },
    ];
  return [
    ...views.map(([key, , angle, x, y], i) => ({
      id: 'OT' + (i + 1),
      kind: 'ot:' + key,
      x,
      y,
      angle,
    })),
    { id: 'REF', kind: 'interlocking', x: 0, y: 8, angle: 0 },
  ];
}
export function describeOt() {
  if (talbotSetup()) {
    document.querySelector('.toolbar > span')!.textContent =
      'E.L. · Talbot-Erzwagen';
    document.querySelector('footer')!.textContent =
      'Omt 20192 · 10 m und OOmt(u) 21528 · 13,10 m · je zwei Ansichten';
    return;
  }
  document.querySelector('.toolbar > span')!.textContent =
    'Ot · Saarbrücken 58160 · II c 12 · 12,5 t · 5,75 m über Puffer';
  document.querySelector('footer')!.textContent =
    'OT1 und OT2 leer · OT3 Seitenansicht · OT4 offene Bodenklappen (Studie) · OT5 Schotter · OT6 Kohle · REF Stellwerk';
}
