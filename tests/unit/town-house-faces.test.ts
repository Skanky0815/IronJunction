import { urban } from '../../src/levels/falkenried/town';
import { describe, expect, it } from 'vitest';
import { townSettlementSites } from '../../src/rendering/town-house-settlement';
import { placedTownHouseParts } from '../../src/rendering/town-house-model';
import { townHouseFaces } from '../../src/rendering/town-house-faces';

describe('town house faces', () => {
  it('give every face a finite unit normal', () => {
    const keys = new Set(townSettlementSites(urban).map((site) => site.key));
    const broken = [...keys].flatMap((key) =>
      townHouseFaces(placedTownHouseParts(key))
        .filter(
          ({ normal: n }) => !(Math.abs(Math.hypot(n.x, n.y, n.z) - 1) < 1e-6),
        )
        .map((face) => `${key} ${face.material}`),
    );
    expect(broken).toEqual([]);
  });
});
