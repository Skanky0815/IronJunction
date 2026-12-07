import {
  falkenriedFleet,
  levelNetwork,
  levelState,
  parked,
  straight,
  type TestLevel,
} from '../kit';
function build() {
  const start = { x: -60, y: 30 },
    end = { x: 30, y: 30 },
    lok = falkenriedFleet()['lok-01'];
  const network = levelNetwork({ start, end }, [
    {
      id: 'vergleich',
      name: 'Maßstabsvergleich · T3',
      from: 'start',
      to: 'end',
      segments: straight(start, end),
    },
  ]);
  return levelState(
    network,
    [lok],
    [parked('t3', [lok.id], 'vergleich', 47, 'Stadthäuser · Grafikprobe')],
  );
}
export const level: TestLevel = {
  id: 'stadt-strasse',
  title: { name: 'Testebene', kind: 'Stadthäuser · Straßenzeile um die Ecke' },
  build,
};
