import { describe, expect, it } from 'vitest';
import {
  createHeldPan,
  PAN_SPEED,
  TAP_DISTANCE,
} from '../../src/ui/keyboard/held-pan';

function setup() {
  const moves: [number, number][] = [];
  let frame: ((time: number) => void) | null = null,
    time = 0;
  const clock = {
    schedule: (f: (t: number) => void) => {
      frame = f;
      return 1;
    },
    cancel: () => {
      frame = null;
    },
    now: () => time,
  };
  const pan = createHeldPan((dx, dy) => moves.push([dx, dy]), clock);
  const advance = (ms: number, step = 1000 / 60) => {
    for (let i = 0; i < Math.round(ms / step); i++) {
      time += step;
      const f = frame;
      frame = null;
      f?.(time);
    }
  };
  const total = () =>
    moves.reduce(([x, y], [dx, dy]) => [x + dx, y + dy], [0, 0]);
  return { pan, moves, advance, total, running: () => frame !== null };
}

describe('gehaltene Kameratasten', () => {
  it('verschiebt bei kurzem Antippen um einen vollen Schritt', () => {
    const { pan, total, running } = setup();
    pan.press('ArrowLeft', { x: 1, y: 0 });
    pan.release('ArrowLeft');
    expect(total()[0]).toBeCloseTo(TAP_DISTANCE, 6);
    expect(running()).toBe(false);
  });

  it('läuft beim Halten sofort und gleichmäßig je Bild', () => {
    const { pan, moves, advance, total } = setup();
    pan.press('W', { x: 0, y: 1 });
    expect(moves).toHaveLength(1);
    advance(1000);
    const steps = moves.slice(1).map(([, dy]) => dy);
    expect(Math.max(...steps) - Math.min(...steps)).toBeLessThan(1e-6);
    expect(total()[1]).toBeCloseTo(PAN_SPEED * (1 + 1 / 60), 0);
    pan.release('W');
    advance(500);
    expect(total()[1]).toBeCloseTo(PAN_SPEED * (1 + 1 / 60), 0);
  });

  it('ignoriert Tastenwiederholung, kombiniert Richtungen und lässt nichts hängen', () => {
    const { pan, moves, advance, running } = setup();
    pan.press('D', { x: -1, y: 0 });
    pan.press('D', { x: -1, y: 0 });
    pan.press('S', { x: 0, y: -1 });
    advance(100);
    const [dx, dy] = moves.at(-1)!;
    expect(dx).toBeCloseTo(dy, 9);
    pan.clear();
    expect(running()).toBe(false);
    const count = moves.length;
    advance(200);
    expect(moves).toHaveLength(count);
  });
});
