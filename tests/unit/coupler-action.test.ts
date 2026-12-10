import { describe, expect, it } from 'vitest';
import { createGame } from '../../src/simulation/fixed-timetable';
import { couplerAction } from '../../src/rendering/world-view-couplers';
import type { CouplerPoint } from '../../src/simulation/couplers';

function point(kind: CouplerPoint['kind'], ids: string[]): CouplerPoint {
  return {
    x: 0,
    y: 0,
    key: `${kind}:${ids.join(':')}`,
    kind,
    consistIds: ids,
    command: { type: 'couple', consistId: ids[0] },
  };
}

describe('Aktion am Kuppelmarker', () => {
  it('bietet das Ankuppeln an, wenn beide Verbände stehen und frei sind', () => {
    const s = createGame();
    const [a, b] = s.consists.filter((c) => !c.offstage);
    expect(couplerAction(s, point('couple', [a.id, b.id]))).toEqual({
      kind: 'couple',
      title: 'Wagen ankuppeln',
    });
  });

  it('verspricht kein Ankuppeln, solange der andere Verband fährt', () => {
    const s = createGame();
    const [a, b] = s.consists.filter((c) => !c.offstage);
    b.speed = 2;
    expect(couplerAction(s, point('couple', [a.id, b.id]))).toBeNull();
  });

  it('nennt an der Trennstelle das Trennen statt des Kuppelns', () => {
    const s = createGame();
    const [a] = s.consists.filter((c) => !c.offstage);
    expect(couplerAction(s, point('split', [a.id]))?.kind).toBe('detach');
  });
});
