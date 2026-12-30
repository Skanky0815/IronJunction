import { describe, expect, it } from 'vitest';
import { stationLevels } from '../../src/levels/catalog';
import { startStation } from '../../src/simulation/district';
import {
  contradictingFlanks,
  crowdedMains,
  leverNumbers,
  misplacedJoints,
  repeatedNames,
  splitSlips,
  strayPullOuts,
} from '../helpers/signal-rules';

const finished = stationLevels
  .filter((level) => !level.menu.unfinished)
  .map((level) => level.id);

describe.each(finished)('Signalregeln in %s', (id) => {
  const { network } = startStation(id, false);

  it('hält Hauptsignale vom nächsten Gleisknoten entfernt', () => {
    expect(crowdedMains(network)).toEqual([]);
  });

  it('stellt Sperrsignale unmittelbar vor ihr Hauptsignal', () => {
    expect(misplacedJoints(network)).toEqual([]);
  });

  it('gibt Rangierhalttafeln ein Ausziehsignal in Gegenrichtung', () => {
    expect(strayPullOuts(network)).toEqual([]);
  });

  it('nummeriert Weichenhebel von West nach Ost lückenlos', () => {
    for (const box of network.interlockings) {
      const numbers = leverNumbers(network, box.id);
      expect(numbers, box.id).toEqual(numbers.map((_, i) => String(i + 1)));
    }
  });

  it('vergibt jeden Signalnamen je Stellwerk nur einmal', () => {
    expect(repeatedNames(network)).toEqual([]);
  });

  it('führt gekuppelte Weichen unter einer Nummer', () => {
    expect(splitSlips(network)).toEqual([]);
  });

  it('verlangt keinen Flankenschutz, der dem Fahrweg widerspricht', () => {
    expect(contradictingFlanks(network)).toEqual([]);
  });
});
