import type { ServiceStep } from '../../shared/shunting-types';

const SITE_NAMES: Record<ServiceStep['kind'], string> = {
  water: 'Wasserkran Bw',
  coal: 'Bekohlung Bw',
  repair: 'Lokschuppen',
};

export function serviceStepFor(
  kind: ServiceStep['kind'],
  craneId: string,
): ServiceStep {
  return { kind, craneId, label: SITE_NAMES[kind] };
}
