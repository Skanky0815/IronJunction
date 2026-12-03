import { expect, it } from 'vitest';
import { validateSave } from '../../src/persistence/save';
import { portalIssues } from '../../src/simulation/portals';
import { createWorld } from '../../src/simulation/world';
import { lineIssues } from '../../src/simulation/world-lines';
import { applyCommand } from '../../src/simulation/engine';

it('beschreibt jedes Streckenende als gültiges Portal mit verknüpfter Szene', () => {
  const { network } = createWorld();
  expect(network.portals.map((p) => [p.id, p.lineId, p.link])).toEqual([
    ['west', 'west', { kind: 'virtual', neighbourId: 'westhafen' }],
    ['east', 'east', { kind: 'virtual', neighbourId: 'lindenau' }],
  ]);
  expect(portalIssues(network, ['west', 'east'])).toEqual([]);
  const broken = structuredClone(network);
  broken.portals[0].position.distance = 10;
  broken.portals[1].lineId = 'nord';
  broken.portals.push({ ...broken.portals[0], zone: 0 });
  expect(portalIssues(broken, ['west', 'east'])).toEqual([
    'Portal west liegt nicht an einem Gleisende.',
    'Portal east: unbekannter Streckenblock.',
    'Portal west doppelt.',
    'Portal west liegt nicht an einem Gleisende.',
    'Portal west: ungültige Zone.',
  ]);
});

it('weist Spielstände mit veränderten oder unbekannten Portalen ab', () => {
  const s = createWorld();
  expect(validateSave(structuredClone(s))).toEqual(s);
  const linked = structuredClone(s);
  linked.network.portals[1].link = {
    kind: 'scene',
    sceneId: 'unbekannt',
    portalId: 'west',
  };
  expect(() => validateSave(linked)).toThrow();
  const extra = structuredClone(s);
  extra.network.portals.push({ ...extra.network.portals[0], id: 'nord' });
  expect(() => validateSave(extra)).toThrow();
  const missing = structuredClone(s);
  missing.network.portals = [];
  expect(() => validateSave(missing)).toThrow();
});

it('beschreibt die Streckenblöcke im Netz und prüft ihre Bezüge', () => {
  const s = createWorld();
  expect(s.network.lines.map((l) => [l.id, l.homeSignal, l.edges])).toEqual([
    ['east', 'N', ['east', 'approachEast']],
    ['west', 'V', ['lead']],
  ]);
  expect(lineIssues(s.network)).toEqual([]);
  const broken = structuredClone(s.network);
  broken.lines[0].homeSignal = 'X';
  broken.lines[1].edges = ['nirgends'];
  expect(lineIssues(broken)).toEqual([
    'Strecke east: Einfahrsignal fehlt.',
    'Strecke west: unbekanntes Gleis.',
  ]);
  applyCommand(s, {
    type: 'requestLinePermission',
    lineId: 'nord',
    direction: 'outbound',
  });
  expect(s.events.at(-1)?.message).toContain('Unbekannte Strecke');
});
