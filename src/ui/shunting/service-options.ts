import type { ServiceStep } from '../../shared/shunting-types';

const SITE_NAMES: Record<ServiceStep['kind'], string> = {
  sand: 'Sandturm Bw',
  water: 'Wasserkran Bw',
  coal: 'Bekohlung Bw',
  deslag: 'Schlackengrube · Bw-Gleis 4',
  smokebox: 'Rauchkammerplatz Süd',
  repair: 'Lokschuppen',
};

export function serviceStepFor(
  kind: ServiceStep['kind'],
  craneId: string,
): ServiceStep {
  return {
    kind,
    craneId,
    label: SITE_NAMES[kind],
  };
}
