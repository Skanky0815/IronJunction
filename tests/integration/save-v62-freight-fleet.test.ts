import { describe, expect, it } from 'vitest';
import { validateSave } from '../../src/persistence/save';
import { savedVisitingFleet } from '../../src/persistence/save-v62-freight-fleet';
import { createGame } from '../../src/simulation/fixed-timetable';
import { offstageAt } from '../../src/simulation/portals';
import { consistLength } from '../../src/simulation/track';
import { createWorld, visitingFleet } from '../../src/simulation/world';

function oldDg() {
  const state = createGame();
  const oldSlots = [
    [4, 9, 15, 'Kohle', 'Omk'],
    [5, 8, 14, 'Kohle', 'Omk'],
    [12, 8, 15, 'Kohle', 'Omk'],
    [14, 9, 13, 'Schotter', 'Omk'],
    [17, 6, 14, 'Rundholz', 'Sml (Ru)'],
  ] as const;
  for (const [slot, source, load, cargo, mark] of oldSlots) {
    const id = `dg-wagen-${slot}`;
    state.vehicles[id] = {
      ...state.vehicles[`dg-wagen-${source}`],
      id,
      number: `K.P.E.V. ${mark} ${61300 + slot}`,
      cargo,
      load,
    };
  }
  const train = state.consists.find((c) => c.id === state.goods!.consistId)!;
  const portal = state.network.portals.find((p) => p.id === train.offstage)!;
  Object.assign(train, offstageAt(portal, consistLength(state, train)));
  return state;
}

describe('Kompatibilität der Güterwagen in Spielstandformat 62', () => {
  it('behält den alten Dg unverändert und akzeptiert auch die neue Reihung', () => {
    const old = oldDg();
    const current = createGame();
    expect(old.vehicles['dg-wagen-4'].length).toBe(8.8);
    expect(current.vehicles['dg-wagen-4'].length).toBe(9.8);
    expect(validateSave(old)).toEqual(old);
    expect(validateSave(current)).toEqual(current);
  });

  it('weist eine nicht ausgegebene Mischung der Dg-Reihungen zurück', () => {
    const old = oldDg();
    old.vehicles['dg-wagen-4'] = createGame().vehicles['dg-wagen-4'];
    expect(() => validateSave(old)).toThrow('Ungültiges Fahrzeug.');
  });

  it('bestimmt die Üb-Wagen getrennt für frühere und spätere Besuche', () => {
    const state = createWorld();
    const base = { ...state.vehicles };
    const second = visitingFleet(base, 2);
    const fourth = visitingFleet(base, 4);
    Object.assign(state.vehicles, second, fourth, {
      'zug-2-wagen-2': { ...base['wagen-02'], id: 'zug-2-wagen-2' },
      'zug-2-wagen-3': { ...base['wagen-03'], id: 'zug-2-wagen-3' },
    });
    const old = savedVisitingFleet(state, base, 2);
    expect(old['zug-2-wagen-2'].length).toBe(8.8);
    expect(old['zug-2-wagen-3'].length).toBe(8.8);
    expect(savedVisitingFleet(state, base, 4)).toEqual(fourth);
  });
});
