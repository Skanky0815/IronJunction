import {
  serviceLines,
  serviceLocomotive,
} from '../../simulation/train-services';
import { wagonVehicle } from '../../simulation/wagon-vehicles';
import { wagonClasses } from '../../simulation/wagon-classes';
import { EXPRESS_IDENTITIES } from '../../rendering/express-coach-spec';
import {
  falkenriedFleet,
  levelNetwork,
  levelState,
  parked,
  straight,
  type TestLevel,
} from '../kit';
const length = 165;
function track() {
  const start = { x: 0, y: 0 },
    end = { x: length, y: 0 };
  return levelNetwork({ start, end }, [
    {
      id: 'probe',
      name: 'Abnahmegleis',
      from: 'start',
      to: 'end',
      shuntOnly: true,
      segments: straight(start, end),
    },
  ]);
}
function build() {
  const net = track();
  const loco = serviceLocomotive(falkenriedFleet(), serviceLines.express);
  const cars = [
    loco,
    ...(['b4u', 'ab4u', 'ab6u', 'wl6u', 'bc4u', 'c4u'] as const).map((key) =>
      wagonVehicle(
        wagonClasses.find((c) => c.key === key)!,
        {
          id: key,
          number: EXPRESS_IDENTITIES[key].number,
          owner: 'K.P.E.V.',
        },
      ),
    ),
  ];
  const train = parked(
    'preussen',
    cars.map((c) => c.id),
    'probe',
    (length + cars.reduce((n, v) => n + v.length, 0)) / 2,
    'Preußische D-Zugwagen',
  );
  const state = levelState(net, cars, [train]);
  state.paused = true;
  return state;
}
export const level: TestLevel = {
  id: 'preussen-zierlinien',
  title: {
    name: 'Preußische D-Zugwagen',
    kind: 'B4ü · AB4ü · AB6ü · WL6ü · BC4ü · C4ü',
  },
  build,
};
