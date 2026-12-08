import { describe, expect, it } from 'vitest';
import type { AppCtx } from '../../src/ui/app/derive';
import { resolveAction } from '../../src/ui/keyboard/resolve';

const selecting = (kind?: string) =>
  ({
    ui: { nav: { selection: kind ? { kind, id: 'x' } : null } },
  }) as unknown as AppCtx;

describe('Kameradrehung mit Q und E', () => {
  it('dreht mit Q und E in jeder Auswahl, auch bei geöffnetem Stellwerk', () => {
    for (const kind of [undefined, 'vehicle', 'interlocking', 'switch']) {
      expect(resolveAction(selecting(kind), 'Q')?.id).toBe('rotate-left');
      expect(resolveAction(selecting(kind), 'E')?.id).toBe('rotate-right');
    }
  });

  it('behält Komma und Punkt und legt den Stellwerkwechsel auf Y und X', () => {
    expect(resolveAction(selecting(), ',')?.id).toBe('rotate-left');
    expect(resolveAction(selecting(), '.')?.id).toBe('rotate-right');
    expect(resolveAction(selecting('interlocking'), 'Y')?.id).toBe('box-prev');
    expect(resolveAction(selecting('interlocking'), 'X')?.id).toBe('box-next');
  });
});
