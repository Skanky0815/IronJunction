import type { Consist, GameState } from '../shared/types';
import { distanceCall } from '../shared/voice-operations';
import { staffCall } from './level-voices';
import { radio, voiced } from './radio';

const marks = [2, 5, 10];

export function reportApproach(s: GameState, c: Consist, distance: number) {
  const cab = c.cab;
  if (!cab || c.movementMode !== 'shunt' || c.target === null || distance <= 0)
    return;
  if (!cab.mapTarget && cab.request?.phase !== 'granted') return;
  const before = c.target - c.head;
  const after = c.target - (c.head + distance);
  const mark = after <= 1e-7 ? 0 : marks.find((m) => before >= m && after < m);
  if (mark === undefined) return;
  const vars = { meters: String(mark) };
  const call = voiced(
    {
      role: 'driver',
      ...staffCall(s, 'shunter'),
      targets: [{ kind: 'vehicle', id: cab.locomotiveId }],
    },
    'shunt-distance',
    vars,
  );
  radio(s, call, distanceCall(vars));
}
