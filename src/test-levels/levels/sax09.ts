import { viiiv1Vehicle } from '../../review/s3-vehicle';
import { saxCoachPreview } from '../../review/sax-express-preview';
import {
  levelNetwork,
  levelState,
  parked,
  straight,
  type TestLevel,
} from '../kit';

export const level = saxonTrain('sax09', 'ABBü 113');
export function saxonTrain(
  id: string,
  label: string,
  extra?: typeof saxCoachPreview,
  first = saxCoachPreview,
  third?: typeof saxCoachPreview,
): TestLevel {
  return {
    id,
    title: {
      name: third ? 'Dreiachsige Durchgangswagen' : 'Sächsischer Schnellzug',
      kind: 'VIII V1 · 146 mit ' + label,
    },
    build: () => buildTrain(label, first, extra, third),
  };
}
function buildTrain(
  label: string,
  first: typeof saxCoachPreview,
  extra?: typeof saxCoachPreview,
  third?: typeof saxCoachPreview,
) {
  const start = { x: 0, y: 0 },
    end = { x: extra ? 72 : 52, y: 0 };
  const net = track(start, end);
  const cars = [viiiv1Vehicle(), first()];
  if (extra) cars.push(extra());
  if (third) cars.push(third());
  const train = parked(
    'sachsen',
    cars.map((c) => c.id),
    'probe',
    (end.x + cars.reduce((n, c) => n + c.length, 0)) / 2,
    'VIII V1 mit ' + label,
  );
  const state = levelState(net, cars, [train]);
  state.paused = true;
  return state;
}

function track(start: { x: number; y: number }, end: { x: number; y: number }) {
  const net = levelNetwork({ start, end }, [
    {
      id: 'probe',
      name: 'Abnahmegleis',
      from: 'start',
      to: 'end',
      shuntOnly: true,
      segments: straight(start, end),
    },
  ]);
  return net;
}
