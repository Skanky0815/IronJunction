import { SMOKEBOX_TRACK } from '../../simulation/service-spans';
import type { ServiceStep } from '../../shared/shunting-types';

const SITE_NAMES: Record<ServiceStep['kind'], string> = {
  sand: 'Sandturm Bw',
  water: 'Wasserkran Bw',
  coal: 'Bekohlung Bw',
  deslag: 'Schlackengrube · Bw-Gleis 4',
  repair: 'Lokschuppen',
};

export function serviceStepFor(
  kind: ServiceStep['kind'],
  craneId: string,
): ServiceStep {
  const outdoor = kind === 'repair' && craneId === SMOKEBOX_TRACK;
  return {
    kind,
    craneId,
    label: outdoor ? 'Rauchkammerplatz Süd' : SITE_NAMES[kind],
  };
}
