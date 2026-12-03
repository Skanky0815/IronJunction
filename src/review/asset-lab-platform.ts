import type { Definition } from './asset-lab-catalogue';
import type { LabAsset } from './asset-lab-state';
import { PLATFORM_OBJECTS } from '../rendering/platform-model';

export const platformSetup = () =>
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('setup') === 'platform';

export function platformCatalogue(): Record<string, Definition> {
  return Object.fromEntries(
    Object.entries(PLATFORM_OBJECTS).map(([variant, d]) => [
      `platform:${variant}`,
      {
        label: `Bahnsteig · ${d.label}`,
        prefix: 'P',
        category: 'scenery',
        object: { type: 'platform', variant },
      },
    ]),
  );
}

export function platformDefaults(): LabAsset[] {
  const asset = (
    id: string,
    variant: string,
    x: number,
    y: number,
    angle = 0,
  ): LabAsset => ({ id, kind: `platform:${variant}`, x, y, angle });
  return [
    asset('P01', 'gravel', -10, -3.65),
    asset('P02', 'gravel', 0, -3.65),
    asset('P03', 'paved', 10, -3.65),
    asset('P04', 'ramp', -17, -3.65),
    asset('P05', 'ramp', 17, -3.65, Math.PI),
    asset('P06', 'bench', -7, -4.4),
    asset('P07', 'bench', 7, -4.4),
    asset('P08', 'lamp', -12, -4.6),
    asset('P09', 'lamp', 12, -4.6),
    asset('P10', 'hut', 0, -3.95),
    { id: 'T01', kind: 't11', x: 0, y: 0, angle: 0 },
    { id: 'S01', kind: 'interlocking', x: 10, y: -10, angle: 0 },
  ];
}
