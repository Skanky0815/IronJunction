import { expect, it } from 'vitest';
import { createWorld } from '../../src/simulation/world';
import { interlockingBlocks } from '../../src/simulation/blocks-local';

function ids(boxId: string) {
  const { network } = createWorld();
  return interlockingBlocks(network, boxId)!.local.map((b) => b.id);
}

it('zeigt im Stellwerk Ai nur den Abschnitt der östlichen Zufahrt vor W05', () => {
  const ai = ids('Ai');
  expect(ai).toContain('block-de-55');
  expect(ai).not.toContain('block-de-5');
  expect(ai).toEqual(
    expect.arrayContaining([
      'block-W05',
      'block-W06',
      'block-ef-39',
      'block-east-41',
      'block-east-90',
      'block-saw-39',
      'block-mine-41',
    ]),
  );
});

it('ordnet Zufahrtsabschnitte nur dem Stellwerk mit Signal oder angrenzender Weiche zu', () => {
  expect(ids('Fo')).toEqual(
    expect.arrayContaining(['block-de-5', 'block-de-55']),
  );
  expect(ids('Fw')).not.toContain('block-west-5');
  expect(ids('Fw')).toEqual(
    expect.arrayContaining(['block-west-55', 'block-west-185']),
  );
  expect(ids('Bw')).not.toContain('block-west-185');
  expect(ids('Bw')).toEqual(
    expect.arrayContaining(['block-west-5', 'block-west-55', 'block-depot-50']),
  );
});
