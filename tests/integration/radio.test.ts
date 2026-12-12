import { loadingWorld } from '../../src/test-levels/loading-world';
import { describe, expect, it } from 'vitest';
import type { CargoOrder, GameState } from '../../src/shared/types';
import { createWorld } from '../../src/simulation/world';
import { applyCommand, tick } from '../../src/simulation/engine';
import { reportCargo } from '../../src/simulation/cargo-radio';
import { validateSave } from '../../src/persistence/save';
import { runUntil } from '../helpers/scenario';

function haltAtSpW() {
  const s = createWorld(),
    c = s.consists[0];
  applyCommand(s, { type: 'lockDetectedRoute', signalId: 'SpW' });
  applyCommand(s, {
    type: 'driveTo',
    consistId: c.id,
    edgeId: 'g1',
    distance: 300,
  });
  for (let i = 0; i < 30000 && c.target !== null; i++) tick(s);
  return s;
}

function sawJob(s: GameState, phases: CargoOrder['phase'][]) {
  const base = s.orders[0];
  s.orders = phases.map((phase, i) => ({
    ...base,
    id: `o${i}`,
    vehicleId: s.orders[i].vehicleId,
    site: 'saw',
    operation: 'unload',
    phase,
  }));
  return s.orders;
}

const radioEvents = (s: GameState) => s.events.filter((e) => e.radio);

describe('Funkmeldungen', () => {
  it('meldet den Halt vor einem Signal als Lokführer mit Lok und Signal als Sprungziel', () => {
    const s = haltAtSpW();
    expect(s.events.at(-1)).toMatchObject({
      message: expect.stringMatching(
        /^Stehe vor Signal Fw · Hs W, will nach .+\.$/,
      ),
      radio: {
        role: 'driver',
        targets: [
          { kind: 'vehicle', id: 'lok-01' },
          { kind: 'signal', id: 'SpW' },
        ],
      },
    });
    expect(validateSave(JSON.parse(JSON.stringify(s)))).toEqual(s);
  });

  it('fragt einen Übergabezug an und kündigt ihn nach Zustimmung als Fahrdienstleiter des Nachbarbahnhofs an', () => {
    const s = loadingWorld();
    applyCommand(s, { type: 'requestFreight' });
    runUntil(s, (s) => radioEvents(s).length > 0);
    const [offer] = radioEvents(s);
    expect(offer.message).toMatch(
      /^Hier Lindenau\. Kann ich Üb \d+ zu dir schicken\?$/,
    );
    applyCommand(s, { type: 'grantDispatch', consistId: 'uebergabe' });
    runUntil(s, (s) => radioEvents(s).length > 1);
    const call = radioEvents(s)[1];
    expect(call.radio).toMatchObject({
      role: 'dispatcher',
      from: expect.stringMatching(
        /^(Friedrich Lehmann · Fdl Lindenau|Gustav Martens · Fdl Westhafen)$/,
      ),
      speaker: expect.stringMatching(/^(friedrich-lehmann|gustav-martens)$/),
    });
    expect(call.message).toMatch(
      /^Ich schicke \S+ \d+ in deine Richtung, Ankunft gegen \d\d:\d\d\.$/,
    );
  });

  it('meldet fertig entladene Wagen einzeln und bündelt nur gleichzeitig abgeschlossene Entladungen', () => {
    const s = createWorld();
    const orders = sawJob(s, ['ready', 'working', 'ready']);
    reportCargo(s, [orders[0]]);
    expect(radioEvents(s)).toHaveLength(1);
    expect(s.events.at(-1)?.message).toContain('ist leer und frei');
    orders[1].phase = 'ready';
    reportCargo(s, [orders[1], orders[2]]);
    expect(radioEvents(s)).toHaveLength(2);
    expect(s.events.at(-1)).toMatchObject({
      message: '2 Wagen entladen, sind leer und frei.',
      radio: {
        role: 'industry',
        from: 'Willi Böttcher · Sägewerk · Schnittholzgleis',
        speaker: 'willi-boettcher',
      },
    });
  });

  it('meldet den Abschluss der Schotterverladung nur für den gesamten Auftrag', () => {
    const s = createWorld();
    const orders = sawJob(s, ['ready']);
    orders[0].site = 'mine';
    reportCargo(s, orders);
    expect(radioEvents(s)).toHaveLength(0);
  });

  it('weist Spielstände mit ungültigen Funkangaben ab', () => {
    const s = haltAtSpW();
    const broken = JSON.parse(JSON.stringify(s));
    broken.events.at(-1).radio.role = 'pilot';
    expect(() => validateSave(broken)).toThrow();
  });
});
