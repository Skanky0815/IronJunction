import { viiiv1Vehicle } from '../../review/s3-vehicle';
import {
  saxBaggagePreview,
  saxLatePreview,
} from '../../review/sax-baggage-preview';
import {
  saxCoachPreview,
  mixedCoachPreview,
  thirdCoachPreview,
} from '../../review/sax-express-preview';
import {
  levelNetwork,
  levelState,
  parked,
  straight,
  type TestLevel,
} from '../kit';

export const level: TestLevel = {
  id: 'sax241a',
  title: {
    name: 'Sächsischer Schnellzug',
    kind: 'VIII V1 · Pw4ü Sa 07 · ABBü 113 · ABCCü 911 · C4ü 1808',
  },
  build: () => baggageTrain(),
};
export function baggageTrain(late = false) {
  const cars = formation(late);
  const start = { x: 0, y: 0 },
    end = { x: late ? 150 : 130, y: 0 };
  const network = levelNetwork({ start, end }, [
    {
      id: 'probe',
      name: 'Abnahmegleis',
      from: 'start',
      to: 'end',
      shuntOnly: true,
      segments: straight(start, end),
    },
  ]);
  const head = (end.x + cars.reduce((n, c) => n + c.length, 0)) / 2;
  const train = parked(
    'sachsen',
    cars.map((c) => c.id),
    'probe',
    head,
    late ? 'VIII V1 mit Pw4ü Sa 18 und Sa 07' : 'VIII V1 mit Pw4ü Sa 07',
  );
  const state = levelState(network, cars, [train]);
  state.paused = true;
  return state;
}

function formation(late: boolean) {
  return [
    viiiv1Vehicle(),
    ...(late ? [withBaggage(saxLatePreview())] : []),
    withBaggage(saxBaggagePreview()),
    saxCoachPreview(),
    mixedCoachPreview(),
    thirdCoachPreview(),
  ];
}
function withBaggage(v: ReturnType<typeof saxBaggagePreview>) {
  return { ...v, cargo: 'Gepäck', load: 2 };
}
