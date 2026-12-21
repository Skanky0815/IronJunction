import { startStation } from '../../simulation/district';
import { parked, type TestLevel } from '../kit';

export const level: TestLevel = {
  id: 'e2e-kleinwalde-entladeziel',
  title: { name: 'Kleinwalde', kind: 'Fahrziel zur Kohleentladung' },
  build: () => {
    const s = startStation('kleinwalde', false);
    const [train] = s.consists;
    train.vehicleIds = ['wagen-03', 't11-01'];
    train.movementMode = 'shunt';
    train.path = [{ edgeId: 'kwRamp', direction: 1 }];
    train.head = 30;
    s.consists.push(
      parked(
        'c2',
        ['personenwagen-1', 'personenwagen-2'],
        'platform',
        130,
        'Abgestellt',
      ),
      parked('c3', ['wagen-04', 'wagen-05'], 'head', 30, 'Abgestellt'),
    );
    return s;
  },
};
