import { westhafen } from '../../simulation/westhafen';
import { type TestLevel } from '../kit';
import { testgleisState } from './e2e-testgleis';

export function harbourRadio() {
  const s = westhafen();
  s.interlockingMode = 'automatic';
  return s;
}

export function radioYard() {
  const s = testgleisState();
  const n = s.network;
  n.stations = [
    {
      id: 'muehlgrund',
      name: 'Mühlgrund',
      trackIds: ['gleis1', 'gleis2'],
      freightTrackIds: [],
    },
  ];
  n.edges.gleis1.name = 'Mühlengleis';
  n.edges.gleis2.name = 'Kai 7';
  const marker = n.stopMarkers.find((m) => m.id === 'Ra')!;
  marker.name = 'Ausziehgleis am Bach';
  marker.pullOutSignal = 'A';
  s.consists[0].path = [{ edgeId: 'gleis1', direction: -1 }];
  s.consists[0].head = 80;
  return s;
}

export const levels = (): TestLevel[] => [
  {
    id: 'e2e-hafenfunk',
    title: { name: 'Westhafen', kind: 'Anfrage · T 16.1' },
    build: harbourRadio,
  },
  {
    id: 'e2e-rangierfunk',
    title: { name: 'Mühlgrund', kind: 'Anfrage · Umsetzen' },
    build: radioYard,
  },
];
