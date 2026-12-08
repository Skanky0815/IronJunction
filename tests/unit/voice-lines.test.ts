import { expect, it } from 'vitest';
import type { CharacterId } from '../../src/shared/characters';
import { CHARACTERS } from '../../src/shared/characters';
import { voiceText } from '../../src/shared/voice-lines';
import type { VoiceLine } from '../../src/shared/voice-lines';

const FACTS: [VoiceLine, string[]][] = [
  [
    {
      id: 'block-free',
      vars: { neighbour: 'Lindenau', route: 'Strecke Lindenau–Falkenried' },
    },
    ['Strecke Lindenau–Falkenried'],
  ],
  [
    {
      id: 'train-announce',
      vars: { train: 'Üg 6705', via: '', eta: ', Ankunft gegen 08:31' },
    },
    ['Üg 6705', '08:31'],
  ],
  [
    { id: 'shunt-start', vars: { plan: ', Ziel: Gleis 5', first: '' } },
    ['Ziel: Gleis 5'],
  ],
  [{ id: 'shunt-done', vars: { goal: 'Gleis 4' } }, ['Gleis 4']],
  [{ id: 'signal-halt', vars: { signal: 'A' } }, ['Signal A']],
  [
    {
      id: 'pull-out-permit',
      vars: { signal: 'SpW', marker: 'Rangierhalttafel West' },
    },
    ['Zum Ausziehen hinter SpW: Erbitte Freigabe über Rangierhalttafel West.'],
  ],
  [{ id: 'transfer-signal', vars: { signal: 'A' } }, ['Signal A']],
  [
    { id: 'transfer-track', vars: { track: 'Gleis 3 · Übergabe I' } },
    ['Gleis 3 · Übergabe I'],
  ],
  [
    { id: 'missed-stop', vars: { track: 'Gleis 4' } },
    ['Gleis 4', 'planmäßiger Halt entfällt'],
  ],
  [
    { id: 'shift-start', vars: { empty: '2', loaded: '1', hour: '6' } },
    ['Sägewerk'],
  ],
  [
    {
      id: 'cargo-loaded',
      vars: { wagons: '3 Wagen', count: '3', to: 'Lindenau' },
    },
    ['3 Wagen', 'Lindenau'],
  ],
  [
    {
      id: 'cargo-unloaded',
      vars: { wagons: 'Wagen 12345', count: '1', to: '' },
    },
    ['Wagen 12345', 'leer und frei'],
  ],
  [
    {
      id: 'fine',
      vars: { facts: 'Dafür wurden 100 M Strafe gebucht.', code: 'pwg' },
    },
    ['Begleitwagen', 'Dafür wurden 100 M Strafe gebucht.'],
  ],
];

const speakers = Object.keys(CHARACTERS) as CharacterId[];

it('keeps every fact in both dialects for every speaker', () => {
  for (const [line, facts] of FACTS)
    for (const speaker of [undefined, ...speakers])
      for (const dialect of ['standard', 'falkenried'] as const) {
        const text = voiceText(line, speaker, dialect);
        expect(text, `${line.id} ${speaker} ${dialect}`).toBeTruthy();
        for (const fact of facts)
          expect(text, `${line.id} ${speaker} ${dialect}`).toContain(fact);
      }
});

it('lets the characters sound different in the regional variant', () => {
  const [line] = FACTS.find(([l]) => l.id === 'cargo-loaded')!;
  const texts = (['willi-boettcher', 'emil-kroll', 'paul-ebert'] as const).map(
    (speaker) => voiceText(line, speaker, 'falkenried'),
  );
  expect(new Set(texts).size).toBe(3);
  expect(voiceText(line, 'willi-boettcher', 'falkenried')).not.toBe(
    voiceText(line, 'willi-boettcher', 'standard'),
  );
});
