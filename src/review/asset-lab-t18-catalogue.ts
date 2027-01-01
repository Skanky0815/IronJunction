import { t18Models, t18Numbers } from '../shared/t18-geometry';
import { VIC } from '../shared/vic-geometry';
import { sampleFleet } from '../test-levels/sample-fleet';
import type { Definition } from './asset-lab-catalogue';
export function labSerial(fallback: string) {
  const value =
    typeof location === 'undefined'
      ? null
      : new URLSearchParams(location.search).get('nummer');
  return value && /^\d{1,5}$/.test(value) ? value : fallback;
}
export const t18Views: Record<string, string> = {
  model: 'Schrägansicht',
  cab: 'Führerstand',
  side: 'Seitenansicht',
  chassis: 'Fahrwerk',
  front: 'Front',
  rear: 'Heck',
};

export function t18Catalogue(
  region: 'preussen' | 'wuerttemberg' | 'baden' | 'elsass' = 'preussen',
): Record<string, Definition> {
  const baden = region === 'baden';
  const number =
    region === 'baden' ? 'VI c · ' + labSerial(VIC.serial) : t18Numbers[region];
  const prefix =
    region === 'preussen' ? 't18' : baden ? 'vic' : 't18-' + region;
  return Object.fromEntries(
    Object.entries(t18Views).map(([variant, label]) => [
      prefix + ':' + variant,
      {
        label: (region === 'elsass' ? 'E.L. ' : '') + number + ' · ' + label,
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
