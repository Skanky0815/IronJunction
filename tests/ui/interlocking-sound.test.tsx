import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, screen } from '@testing-library/react';
import { openOptions, renderShell } from './harness';
import { createWorld } from '../../src/simulation/world';
import { radio, voiced } from '../../src/simulation/radio';
import { markOf } from '../../src/ui/radio/radio-feed';
import { telegraphNotice, trainBell } from '../../src/ui/sound/useSounds';
import { soundLevel, soundVolume } from '../../src/ui/sound/sound-level';
import type { VoiceLineId } from '../../src/shared/voice-lines';

beforeEach(() => {
  window.localStorage.removeItem('ironjunction.sound');
  window.localStorage.removeItem('ironjunction.sound.office');
  window.localStorage.removeItem('ironjunction.sound.loco');
  window.localStorage.removeItem('ironjunction.sound.industry');
  window.localStorage.removeItem('ironjunction.sound.nature');
  window.dispatchEvent(new StorageEvent('storage'));
});

function called(...lines: VoiceLineId[]) {
  const state = createWorld();
  state.interlockingMode = 'manual';
  radio(state, { role: 'dispatcher', from: 'Fdl', targets: [] }, 'Vorher');
  const mark = markOf(state);
  for (const line of lines)
    radio(
      state,
      voiced({ role: 'dispatcher', from: 'Fdl', targets: [] }, line, {}),
      line,
    );
  return { state, mark };
}

describe('Klänge im Stellwerk', () => {
  it('klingelt bei Zuganfrage und Ankündigung, sonst nicht', () => {
    const bell = (...lines: VoiceLineId[]) => {
      const { state, mark } = called(...lines);
      return trainBell(mark, state);
    };
    expect(bell('train-offer')).toBe('offer');
    expect(bell('train-announce')).toBe('notice');
    expect(bell('train-announce', 'train-offer')).toBe('offer');
    expect(bell('block-free')).toBeNull();
    expect(bell()).toBeNull();
  });

  it('beschränkt den Telegraphen auf neue Streckenmeldungen im laufenden Betrieb', () => {
    const { state, mark } = called('block-free');
    state.paused = false;
    expect(telegraphNotice(mark, state)).toBe(true);
    expect(telegraphNotice(markOf(state), state)).toBe(false);
    state.paused = true;
    expect(telegraphNotice(mark, state)).toBe(false);
    const local = called('shunt-distance', 'cargo-loaded');
    local.state.paused = false;
    expect(telegraphNotice(local.mark, local.state)).toBe(false);
  });

  it('bleibt im Automatikbetrieb still', () => {
    const { state, mark } = called('train-offer');
    state.interlockingMode = 'automatic';
    expect(trainBell(mark, state)).toBeNull();
  });

  it('bleibt nach dem Laden eines anderen Stands still', () => {
    const { state } = called('train-offer');
    expect(trainBell({ id: -5, time: 0, message: 'fremd' }, state)).toBeNull();
  });

  it('merkt sich die Regler unter Audio getrennt', () => {
    renderShell();
    openOptions();
    fireEvent.click(screen.getByRole('tab', { name: 'Audio' }));
    const box = screen.getByRole('slider', { name: 'Stellwerk' });
    const loco = screen.getByRole('slider', { name: 'Züge und Schranken' });
    expect(soundLevel('interlocking')).toBe(70);
    fireEvent.change(box, { target: { value: '0' } });
    expect(box.getAttribute('aria-valuetext')).toBe('Aus');
    expect(soundVolume('interlocking')).toBe(0);
    expect(soundLevel('loco')).toBe(70);
    fireEvent.change(loco, { target: { value: '100' } });
    const works = screen.getByRole('slider', { name: 'Industrie & Gewerbe' });
    fireEvent.change(works, { target: { value: '35' } });
    const nature = screen.getByRole('slider', { name: 'Umgebung & Natur' });
    fireEvent.change(nature, { target: { value: '20' } });
    expect(localStorage.getItem('ironjunction.sound.nature')).toBe('20');
    expect(soundLevel('nature')).toBe(20);
    expect(soundLevel('industry')).toBe(35);
    expect(localStorage.getItem('ironjunction.sound.industry')).toBe('35');
    expect(soundVolume('loco')).toBe(1);
    const office = screen.getByRole('slider', { name: 'Büro & Meldungen' });
    expect(soundLevel('office')).toBe(70);
    fireEvent.change(office, { target: { value: '0' } });
    expect(soundVolume('office')).toBe(0);
    expect(localStorage.getItem('ironjunction.sound.office')).toBe('0');
  });
});

it('liest die Lautstärke erst nach einer externen Änderung erneut', () => {
  const get = vi.spyOn(Storage.prototype, 'getItem');
  try {
    expect(soundVolume('loco')).toBeGreaterThan(0);
    soundVolume('loco');
    expect(get).toHaveBeenCalledTimes(1);
    const key = 'ironjunction.sound.loco';
    localStorage.setItem(key, '0');
    window.dispatchEvent(new StorageEvent('storage', { key }));
    expect(soundVolume('loco')).toBe(0);
    expect(get).toHaveBeenCalledTimes(2);
  } finally {
    get.mockRestore();
  }
});
