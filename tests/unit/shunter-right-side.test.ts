import { expect, it } from 'vitest';
import { createGame } from '../../src/simulation/fixed-timetable';
import { wagonPersonnelAnchor } from '../../src/rendering/personnel-wagon-anchors';

it('puts the shunter on the right in the direction of travel on every wagon', () => {
  const s = createGame();
  const seen = new Set<string>();
  for (const v of Object.values(s.vehicles)) {
    if (v.kind === 'locomotive') continue;
    for (const brakeCab of [false, true]) {
      const w = { ...v, brakeCab };
      if (seen.has(`${w.model}/${brakeCab}`)) continue;
      seen.add(`${w.model}/${brakeCab}`);
      for (const end of [1, -1] as const) {
        const stand = wagonPersonnelAnchor(w, end);
        expect(stand, `${w.model} ${end}`).not.toBeNull();
        expect(
          Math.sign(stand!.y),
          `${w.model} cab ${brakeCab} end ${end}`,
        ).toBe(end);
        expect(Math.sign(stand!.x)).toBe(end);
      }
    }
  }
  expect(seen.size).toBeGreaterThan(20);
});
