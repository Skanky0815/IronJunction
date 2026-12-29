import { xiih2Vehicle } from '../../review/s3-vehicle';
import { saxTwoPreview } from '../../review/sax-two-preview';
import {
  levelNetwork,
  levelState,
  parked,
  straight,
  type TestLevel,
} from '../kit';
export const level: TestLevel = {
  id: 'sax95',
  title: { name: 'Sächsische Zweiachser', kind: 'XII H2 · BC 1189 · C Sa 95' },
  build() {
    const start = { x: 0, y: 0 },
      end = { x: 54, y: 0 };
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
    const cars = [
      xiih2Vehicle(),
      saxTwoPreview('saxBC01'),
      saxTwoPreview('saxC95'),
    ];
    const train = parked(
      'sachsen',
      cars.map((c) => c.id),
      'probe',
      (54 + cars.reduce((n, c) => n + c.length, 0)) / 2,
      'XII H2 mit BC und C',
    );
    const state = levelState(net, cars, [train]);
    state.paused = true;
    return state;
  },
};
