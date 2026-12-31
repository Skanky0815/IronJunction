import { describe, expect, it } from 'vitest';
import { createWorld } from '../../src/simulation/world';
import { interlockingConfiguration } from '../../src/simulation/interlocking-system';
import { switchLabel, switchNumber } from '../../src/shared/switch-labels';
import { signalDesignation, signalName } from '../../src/shared/signal-labels';

describe('örtliche Anzeigenamen', () => {
  it('nummeriert jede Hebelbank in ihrer Anordnung ohne Kennungen zu ändern', () => {
    const n = createWorld().network;
    const original = JSON.stringify(n);
    for (const box of n.interlockings) {
      const { switches } = interlockingConfiguration(n, box.id)!;
      expect(switches.map((sw) => switchNumber(n, sw.id))).toEqual(
        {
          Fw: ['1', '2', '2', '3', '4', '5', '6'],
          Fo: ['1', '1', '2', '3', '4', '5', '6', '7'],
        }[box.id] ?? switches.map((_, i) => String(i + 1)),
      );
    }
    expect(switchLabel(n, 'W01')).toBe('Fw · 1');
    expect(switchLabel(n, 'W18')).toBe('Fo · 7');
    expect(switchNumber(n, 'W10')).toBe('W10');
    expect(JSON.stringify(n)).toBe(original);
  });

  it('unterscheidet gleichnamige Sperrsignale durch das Stellwerk', () => {
    const n = createWorld().network;
    const id = (value: string) => n.signals.find((s) => s.id === value)!;
    expect(signalDesignation(n, id('Sp3w'))).toBe('Hs Q 3');
    expect(signalDesignation(n, id('Sp3o'))).toBe('Hs P 3');
    expect(signalName(n, 'Sp3w')).toBe('Fw · Hs Q 3');
    expect(signalName(n, 'Sp3o')).toBe('Fo · Hs P 3');
    expect(signalName(n, 'Sp2w')).toBe('Fw · Hs Q2');
    expect(signalName(n, 'SpG')).toBe('Fo · Hs G');
    expect(signalName(n, 'A')).toBe('A');
    expect(signalName(n, 'Va')).toBe('Vors A');
    expect(id('Sp3w').id).toBe('Sp3w');
  });
});
