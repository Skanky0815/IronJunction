import { beforeEach, describe, expect, it } from 'vitest';
import { fireEvent, screen, within } from '@testing-library/react';
import { openOptions, renderShell } from './harness';
import { createWorld } from '../../src/simulation/world';
import { radio, voiced } from '../../src/simulation/radio';
import { markOf } from '../../src/ui/radio/radio-feed';
import { trainBell } from '../../src/ui/sound/useSounds';
import { soundLevel } from '../../src/ui/sound/sound-level';
import type { VoiceLineId } from '../../src/shared/voice-lines';

beforeEach(() => window.localStorage.removeItem('ironjunction.sound'));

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

  it('bleibt im Automatikbetrieb still', () => {
    const { state, mark } = called('train-offer');
    state.interlockingMode = 'automatic';
    expect(trainBell(mark, state)).toBeNull();
  });

  it('bleibt nach dem Laden eines anderen Stands still', () => {
    const { state } = called('train-offer');
    expect(trainBell({ id: -5, time: 0, message: 'fremd' }, state)).toBeNull();
  });

  it('merkt sich die gewählte Lautstärke', () => {
    renderShell();
    openOptions();
    const choice = screen.getByRole('radiogroup', {
      name: 'Lautstärke im Stellwerk',
    });
    expect(soundLevel()).toBe('normal');
    fireEvent.click(within(choice).getByRole('radio', { name: 'Aus' }));
    expect(soundLevel()).toBe('off');
  });
});
