import { describe, expect, it } from 'vitest';
import { isDayStartJump } from '../../src/ui/app/useDayEndAutosave';
import { daySummary, nightFee } from '../../src/simulation/day-end';
import { createWorld } from '../../src/simulation/world';

const H = 3600;

describe('Tageswechsel', () => {
  it('erkennt nur den Sprung vom Abend auf 08:00 des nächsten Tages', () => {
    expect(isDayStartJump(21.5 * H, 24 * H + 8 * H)).toBe(true);
    expect(isDayStartJump(8 * H, 8 * H + 50)).toBe(false);
    expect(isDayStartJump(23.99 * H, 24 * H + 0.01 * H)).toBe(false);
    expect(isDayStartJump(24 * H + 9 * H, 24 * H + 8 * H)).toBe(false);
  });

  it('rechnet die Tagesbilanz mit der Nachtpauschale', () => {
    const s = createWorld();
    s.time = 21 * H;
    s.ledger.days = [{ period: 0, income: 300, expenses: 120 }];
    const sum = daySummary(s);
    expect(sum.fee).toBe(nightFee(s).amount);
    expect(sum.result).toBe(300 - 120 - sum.fee);
  });
});
