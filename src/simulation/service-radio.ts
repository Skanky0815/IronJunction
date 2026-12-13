import type { Consist, GameState, Vehicle } from '../shared/types';
import { voiceText } from '../shared/voice-lines';
import { supplyCapacity } from './locomotive-classes';
import { driverCall, radio, voiced } from './radio';
import { SMOKEBOX_TRACK } from './service-spans';
import { locate } from './track';

export function reportService(s: GameState, c: Consist, v: Vehicle) {
  const { kind, maintenance } = c.service!;
  const outdoor =
    kind === 'repair' &&
    locate(s.network, c.path, c.head).edgeId === SMOKEBOX_TRACK;
  const capacity = supplyCapacity(v);
  const partial =
    (kind === 'coal' && v.fuel < capacity.fuel - 1e-7) ||
    (kind === 'sand' && v.sand < capacity.sand - 1e-7);
  const call = voiced(
    driverCall(s, c),
    outdoor ? 'service-smokebox' : `service-${kind}`,
    {
      partial: partial ? '1' : '0',
      maintenance: maintenance ? '1' : '0',
    },
  );
  radio(
    s,
    call,
    voiceText(call.line, call.speaker, 'standard')!,
    partial ? 'warning' : 'success',
  );
}
