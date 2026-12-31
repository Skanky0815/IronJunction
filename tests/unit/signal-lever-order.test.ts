import { expect, it } from 'vitest';
import { startStation } from '../../src/simulation/district';
import { interlockingConfiguration } from '../../src/simulation/interlocking-system';
import { signalDesignation } from '../../src/shared/signal-labels';
import { sortSignalLevers } from '../../src/ui/signal/signal-lever-order';

it.each([
  [
    'falkenried',
    'Fo',
    'Hs G|Hs M|N|Hs O|Hs P 3|Hs P 4|Hs P 5|P|Hs P1|P1|Hs P2|P2|Hs S',
  ],
  ['falkenried', 'Fw', 'A|Hs D|Hs Q 3|Hs Q 4|Hs Q 5|Q|Hs Q1|Q1|Hs Q2|Q2|Hs W'],
  ['westhafen', 'Aw', 'A|D1|D2'],
  [
    'westhafen',
    'Gw',
    'Hs Bw|Hs F|F|Hs Kai|Hs R 1|Hs R 2|Hs R 3|Hs R 4|R|Hs Rn 5|Hs Rn 6|Rn|Hs West',
  ],
] as const)(
  'stellt die Hs in %s %s vor ihr Hauptsignal, alphabetisch und dann nach Zahlen',
  (station, box, expected) => {
    const { network } = startStation(station, false);
    const { signals } = interlockingConfiguration(network, box)!;
    const levers = signals.filter((signal) => signal.kind !== 'distant');
    expect(
      sortSignalLevers(network, levers)
        .map((signal) => signalDesignation(network, signal))
        .join('|'),
    ).toBe(expected);
  },
);
