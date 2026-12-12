import { applyCommand } from '../../simulation/engine';
import { createWorld } from '../../simulation/world';
import { portalById } from '../../simulation/portals';
import { parked } from '../kit';
import type { TestLevel } from '../kit';

function build() {
  const s = createWorld();
  const { position, zone } = portalById(s.network, 'west');
  const head = position.distance - zone - 110;
  const loco = parked('c1', ['lok-01'], position.edgeId, head, 'Bereit');
  s.consists = s.consists.map((c) => (c.id === loco.id ? loco : c));
  applyCommand(s, { type: 'interlockingMode', mode: 'automatic' });
  applyCommand(s, {
    type: 'departTransfer',
    consistId: loco.id,
    neighbourId: 'westhafen',
  });
  return s;
}

export const level: TestLevel = {
  id: 'e2e-kartenrand',
  title: { name: 'Falkenried', kind: 'T 3 am Übergang nach Westhafen' },
  build,
};
