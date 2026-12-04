import { describe, expect, it } from 'vitest';
import { wireBundles } from '../../src/rendering/wire-bundles';
import { outdoorTensionerRequired } from '../../src/rendering/wire-rules';
import type { WireRun } from '../../src/rendering/wire-route-model';
import { point } from '../../src/rendering/modular/assembly';

describe('Gemeinsame Drahtzugtrassen', () => {
  it('zeichnet eine gemeinsame Führung bis zum Abzweig und erhält beide Gerätezuordnungen', () => {
    const make = (id: string, end: number): WireRun => ({
      id,
      kind: 'signal',
      boxId: 'Fw',
      bank: null,
      bankYaw: 0,
      length: 10 + Math.abs(end),
      baySegment: -1,
      points: [point(), point(10, 0), point(10, end)],
      ports: [point(10, end), point(10, end)],
    });
    const bundles = wireBundles([make('A', 5), make('B', -5)], []);
    const common = bundles.filter((b) => b.members.length === 2);
    expect(common).toHaveLength(1);
    expect(common[0].length).toBe(10);
    expect(common[0].members.map((m) => m.id).sort()).toEqual(['A', 'B']);
    expect(bundles.filter((b) => b.members.length === 1)).toHaveLength(2);
    expect(
      bundles.reduce((sum, b) => sum + b.length * b.members.length, 0),
    ).toBe(30);
  });

  it('wendet die sichtbare Außenaufstellung ab der dokumentierten Grenze an', () => {
    expect(outdoorTensionerRequired('switch', 99.9)).toBe(false);
    expect(outdoorTensionerRequired('switch', 100)).toBe(true);
    expect(outdoorTensionerRequired('signal', 199.9)).toBe(false);
    expect(outdoorTensionerRequired('signal', 200)).toBe(true);
  });
});
