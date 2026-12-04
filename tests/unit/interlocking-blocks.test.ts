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
      'block-ef-35',
      'block-east-36',
      'block-east-90',
      'block-saw-35',
      'block-mineLead-36',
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
    expect.arrayContaining(['block-west-5', 'block-west-55', 'block-depot-45']),
  );
});

it('sortiert die Freimeldung jedes Stellwerks von West nach Ost', () => {
  expect(ids('Ai').indexOf('block-de-55')).toBeLessThan(
    ids('Ai').indexOf('block-W05'),
  );
  expect(ids('Ai').indexOf('block-W05')).toBeLessThan(
    ids('Ai').indexOf('block-east-90'),
  );
  expect(ids('Fw')[0]).toBe('block-west-55');
  expect(ids('Fo').indexOf('block-W04')).toBeLessThan(
    ids('Fo').indexOf('block-de-5'),
  );
});
