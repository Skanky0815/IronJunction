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
  if (kind === 'water' && craneId === 'platform')
    return { kind, craneId, label: 'Wasserkran P3/P4' };
  return {
    kind,
    craneId,
    label: SITE_NAMES[kind],
  };
}
