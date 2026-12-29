import { expect, it } from 'vitest';
import type { CharacterId } from '../../src/shared/characters';
import { CHARACTERS } from '../../src/shared/characters';
import { voiceText } from '../../src/shared/voice-lines';
import type { VoiceLine } from '../../src/shared/voice-lines';

const FACTS: [VoiceLine, string[]][] = [
  [{ id: 'service-water', vars: {} }, ['Wasser']],
  [{ id: 'service-coal', vars: { partial: '1' } }, ['Bansen']],
  [{ id: 'service-sand', vars: { partial: '1' } }, ['Sandlager']],
  [{ id: 'service-deslag', vars: {} }, ['Aschkasten']],
  [{ id: 'service-smokebox', vars: {} }, ['Rauchkammer', 'sauber']],
  [{ id: 'service-repair', vars: { maintenance: '0' } }, ['Reparatur']],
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
    {
      id: 'shift-start',
      vars: { site: 'Sägewerk', empty: '2', loaded: '1', hour: '6' },
    },
    ['Sägewerk'],
  ],
  [
    {
      id: 'cargo-loaded',
      vars: {
        wagons: '3 Wagen',
        count: '3',
        to: 'Lindenau',
        goods: 'die Bretter',
        goodsMany: '1',
      },
    },
    ['3 Wagen', 'Lindenau', 'Bretter'],
  ],
  [
    {
      id: 'cargo-unloaded',
      vars: {
        wagons: 'Wagen 12345',
        count: '1',
        to: '',
        goods: 'die Stämme',
        goodsMany: '1',
      },
    },
    ['Wagen 12345', 'Stämme', 'leer'],
  ],
  [
    {
      id: 'fine',
      vars: { facts: 'Dafür wurden 100 M Strafe gebucht.', code: 'pwg' },
    },
    ['Begleitwagen', 'Dafür wurden 100 M Strafe gebucht.'],
  ],
];

it('wechselt Albrechts Bemerkungen und bleibt bei unbekanntem Anlass sprachfähig', () => {
  const say = (code: string, turn: string) =>
    voiceText(
      { id: 'fine', vars: { facts: 'Beleg.', code, turn } },
      'albrecht-von-hagen',
      'standard',
    );
  for (const code of ['stamp-late', 'cab-signal', 'cab-limit', 'cab-speed']) {
    const lines = ['0', '1', '2'].map((turn) => say(code, turn));
    expect(new Set(lines).size).toBe(3);
    expect(say(code, '3')).toBe(lines[0]);
  }
  expect(say('unbekannt', '1')).toContain('in die Akte');
});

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

it('names the freight that was handled in the completion call', () => {
  const unloaded = {
    id: 'cargo-unloaded' as const,
    vars: {
      wagons: '2 Wagen',
      count: '2',
      to: '',
      goods: 'die Stämme',
      goodsMany: '1',
    },
  };
  expect(voiceText(unloaded, 'willi-boettcher', 'falkenried')).toBe(
    'Wir ham die Stämme runterjeholt. 2 Wagen sind leer, kannste abholen.',
  );
  const coal = {
    ...unloaded,
    vars: {
      ...unloaded.vars,
      count: '1',
      wagons: 'Wagen 7',
      goods: 'die Kohle',
      goodsMany: '0',
    },
  };
  expect(voiceText(coal, 'maenne-schulze', 'standard')).toBe(
    'Die Kohle ist im Bansen. Wagen 7 ist leer und kann wieder weg.',
  );
});

it('nennt auch ohne festen Sprecher das Werk aus der Meldung', () => {
  for (const speaker of [undefined, 'emil-kroll'] as const)
    for (const dialect of ['standard', 'falkenried'] as const) {
      const text = voiceText(
        { id: 'quarry-loading', vars: { site: 'Kieswerk' } },
        speaker,
        dialect,
      );
      expect(text).toContain('Kieswerk');
      expect(text).not.toContain('Schotterwerk');
    }
});

it('nennt bei der Entladung den tatsächlichen Ladehof in beiden Sprachvarianten', () => {
  for (const dialect of ['standard', 'falkenried'] as const) {
    const text = voiceText(
      { id: 'cargo-unloading', vars: { site: 'Nordrampe · G8', count: '1' } },
      'minna-seidel',
      dialect,
    );
    expect(text).toContain('Nordrampe · G8');
    expect(text).not.toContain('G4');
  }
});
