import { describe, it, expect } from 'vitest';
import { cabOptions } from '../../src/simulation/cab-destinations';
import { applyCommand, tick } from '../../src/simulation/engine';
import { arriveCab } from '../../src/simulation/cab-radio';
import {
  harbourRadio,
  radioYard,
} from '../../src/test-levels/levels/cab-radio';
import { testgleisState } from '../../src/test-levels/levels/e2e-testgleis';
import type { CabAction } from '../../src/shared/protocol';
import type { GameState } from '../../src/shared/types';

function setup(s: GameState, locomotiveId = 'lok-01') {
  s.paused = false;
  const c = s.consists.find((group) =>
    group.vehicleIds.includes(locomotiveId),
  )!;
  const send = (action: CabAction) =>
    applyCommand(s, { type: 'cab', locomotiveId, action });
  send({ kind: 'take' });
  expect(c.cab).toBeDefined();
  return { s, c, send, options: () => cabOptions(s, c) };
}

describe('Funk an Stellwerk', () => {
  it('uses only the current track names and asks no question for a single pull-out', () => {
    const { s, options } = setup(radioYard());
    const kai = options().find((o) => o.id === 'track/gleis2')!;
    expect(kai.routes).toHaveLength(1);
    expect(kai.routes[0].map((l) => l.label)).toEqual([
      'Ausziehgleis am Bach',
      'Kai 7',
    ]);
    s.network.edges.gleis2.name = 'Neuer Kai';
    expect(options().find((o) => o.id === kai.id)?.phrase).toContain(
      'Neuer Kai',
    );
    s.network.stations![0].trackIds = ['gleis1'];
    expect(options().some((o) => o.id === kai.id)).toBe(false);
    s.network.stopMarkers.find((m) => m.id === 'Ra')!.position.distance = 109;
    expect(options().some((o) => o.id === 'pull/Ra')).toBe(false);
  });
  it('derives harbour goals from the harbour network', () => {
    const { options } = setup(harbourRadio(), 'hafen-t16');
    const phrases = options().map((o) => o.phrase);
    expect(phrases).toContain('Nach Gleis G6');
    expect(phrases.join(' ')).toContain('Ausziehgleis Hafen');
    expect(phrases.join(' ')).not.toContain('Güterschuppen');
  });
  it('waits with the points unchanged and grants once after a signal clears', () => {
    const { s, c, send } = setup(radioYard());
    const signal = s.network.signals.find((x) => x.id === 'N1')!;
    signal.kind = 'ground';
    signal.enabled = false;
    const points = s.network.switches.map((sw) => sw.active);
    send({ kind: 'request', id: 'track/gleis2' });
    expect(c.cab?.request?.phase).toBe('waiting');
    expect(s.network.switches.map((sw) => sw.active)).toEqual(points);
    const messages = () =>
      s.events.filter((e) => e.radio?.role === 'dispatcher').length;
    const count = messages();
    for (let i = 0; i < 45; i++) tick(s);
    expect(messages()).toBe(count);
    signal.enabled = true;
    for (let i = 0; i < 45; i++) tick(s);
    expect(messages()).toBe(count + 1);
    expect(c.cab?.request?.phase).toBe('granted');
    expect(c.speed).toBe(0);
    expect(c.cab?.throttle).toBe(0);
    expect(s.reservations.filter((r) => r.consistId === c.id)).toHaveLength(1);
  });
  it('waits for clearance and a direction change with attached wagons', () => {
    const s = radioYard();
    s.consists[0].vehicleIds.push(...s.consists.pop()!.vehicleIds);
    const { c, send } = setup(s);
    send({ kind: 'request', id: 'track/gleis2' });
    expect(c.cab?.request?.phase).toBe('granted');
    send({ kind: 'reportFree' });
    expect(c.cab?.request?.legs).toHaveLength(2);
    c.head = c.target!;
    arriveCab(s, c);
    expect(c.cab?.request?.phase).toBe('clear');
    const head = c.head;
    c.head -= 50;
    send({ kind: 'reportFree' });
    expect(c.cab?.request?.legs).toHaveLength(2);
    c.head = head;
    send({ kind: 'reportFree' });
    expect(c.cab?.request?.phase).toBe('waiting');
    send({ kind: 'direction', value: -75 });
    expect(c.cab?.request?.phase).toBe('granted');
    expect(c.speed).toBe(0);
  });
  it('retains a manual request, allows withdrawal and drops requests on handback', () => {
    const { s, c, send } = setup(testgleisState());
    s.interlockingMode = 'manual';
    send({ kind: 'request', id: 'wagon/wagen' });
    expect(c.cab?.request?.phase).toBe('waiting');
    s.interlockingMode = 'automatic';
    for (let i = 0; i < 25; i++) tick(s);
    expect(c.cab?.request?.phase).toBe('granted');
    expect(c.stopReason).toBe('occupied');
    send({ kind: 'withdraw' });
    expect(c.target).toBeNull();
    expect(c.cab?.request).toBeUndefined();
    send({ kind: 'request', id: 'wagon/wagen' });
    send({ kind: 'return' });
    expect(c.cab).toBeUndefined();
    expect(s.reservations.some((r) => r.consistId === c.id)).toBe(false);
  });
});
