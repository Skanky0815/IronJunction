import { expect, it } from 'vitest';
import { validateSave } from '../../src/persistence/save';
import { portalIssues } from '../../src/simulation/portals';
import { createWorld } from '../../src/simulation/world';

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
