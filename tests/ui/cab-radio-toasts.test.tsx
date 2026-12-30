import { act, screen } from '@testing-library/react';
import { expect, it } from 'vitest';
import type { CabAction } from '../../src/shared/protocol';
import {
  radioYard,
  harbourRadio,
} from '../../src/test-levels/levels/cab-radio';
import { approach } from '../../src/test-levels/levels/lokschaden';
import { RadioToasts } from '../../src/ui/radio/RadioToasts';
import { renderWithGame } from './harness';

function receiver(s = radioYard(), locomotiveId = 'lok-01') {
  s.paused = false;
  const game = renderWithGame(
    (ctx) => <RadioToasts ctx={ctx} />,
    s,
    locomotiveId,
  );
  const send = (action: CabAction) =>
    game.send({ type: 'cab', locomotiveId, action });
  send({ kind: 'take' });
  return { ...game, send };
}

it('ersetzt den Wartegrund durch die Freigabe des Fahrdienstleiters', () => {
  const s = radioYard();
  const signal = s.network.signals.find((x) => x.id === 'N1')!;
  signal.kind = 'ground';
  signal.enabled = false;
  const g = receiver(s);
  g.send({ kind: 'request', id: 'track/gleis2' });
  expect(screen.getByText(/Warte noch/)).toBeTruthy();
  act(() =>
    g.latest.set((s) => {
      const next = structuredClone(s);
      next.network.signals.find((x) => x.id === 'N1')!.enabled = true;
      return next;
    }),
  );
  g.run(2);
  expect(screen.queryByText(/Warte noch/)).toBeNull();
  expect(screen.getByText(/Frei bis/)).toBeTruthy();
  expect(g.latest.state.consists[0].speed).toBe(0);
});

it('blendet im Westhafen fremde Meldungen nur während der Selbstfahrt aus', () => {
  const g = receiver(harbourRadio(), 'hafen-t16');
  act(() =>
    g.latest.set((s) => {
      const next = structuredClone(s);
      for (const id of ['hafen-t16', 'other'])
        next.events.push({
          time: s.time,
          id: next.nextId++,
          message: id,
          kind: 'info',
          radio: {
            role: 'dispatcher',
            from: 'Fdl',
            targets: [{ kind: 'vehicle', id }],
          },
        });
      return next;
    }),
  );
  expect(screen.getByText(/hafen-t16/)).toBeTruthy();
  expect(screen.queryByText(/other/)).toBeNull();
  g.send({ kind: 'return' });
  expect(screen.getByText(/other/)).toBeTruthy();
});

it('zeigt Strafen der Bahnaufsicht auch während der Selbstfahrt neben den Meldungen', () => {
  const s = radioYard();
  const signal = s.network.signals.find((x) => x.id === 'Sp2')!;
  const { length } = s.network.edges.gleis1.geometry;
  signal.position = { edgeId: 'gleis1', distance: length - 82, direction: -1 };
  const g = receiver(s);
  g.send({ kind: 'direction', value: 75 });
  g.send({ kind: 'brake', value: 0 });
  g.send({ kind: 'throttle', value: 60 });
  g.run(12);
  expect(screen.getByText(/bei Halt überfahren/)).toBeTruthy();
  expect(screen.getByText(/Albrecht|Bahnaufsicht/)).toBeTruthy();
});

it('zeigt vor dem Aufprall die Warnung des Lokführers und danach den Schaden', () => {
  const g = receiver(approach('wagon'));
  g.send({ kind: 'direction', value: 75 });
  g.send({ kind: 'brake', value: 0 });
  g.send({ kind: 'throttle', value: 60 });
  g.run(25);
  expect(screen.getByText(/Zu schnell/)).toBeTruthy();
  g.run(15);
  expect(screen.getByText(/Puffer beschädigt/)).toBeTruthy();
});
