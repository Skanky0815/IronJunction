import { expect, it } from 'vitest';
import { createWorld } from '../../src/simulation/world';
import { interlockingBlocks } from '../../src/simulation/blocks-local';

function ids(boxId: string) {
  const { network } = createWorld();
  return interlockingBlocks(network, boxId)!.local.map((b) => b.id);
}

it('zeigt im Stellwerk Fo die gesamte östliche Zufahrt', () => {
  const fo = ids('Fo');
  expect(fo).not.toContain('block-de-55');
  expect(fo).toContain('block-de-5');
  expect(fo).toEqual(
    expect.arrayContaining([
      'block-W13',
      'block-W18',
      'block-ef-35',
      'block-east-36',
      'block-east-400',
      'block-sawLead-35',
      'block-mineLead-36',
    ]),
  );
});

it('ordnet Zufahrtsabschnitte nur dem Stellwerk mit Signal oder angrenzender Weiche zu', () => {
  expect(ids('Fo')).toEqual(
    expect.arrayContaining(['block-de-5', 'block-ef-35']),
  );
  expect(ids('Fw')).not.toContain('block-west-5');
  expect(ids('Fw')).toEqual(
    expect.arrayContaining([
      'block-lead-170',
      'block-bwLead-48',
      'block-W17',
      'block-W16',
    ]),
  );
});

it('sortiert die Freimeldung jedes Stellwerks von West nach Ost', () => {
  expect(ids('Fo').indexOf('block-de-5')).toBeLessThan(
    ids('Fo').indexOf('block-W13'),
  );
  expect(ids('Fo').indexOf('block-W13')).toBeLessThan(
    ids('Fo').indexOf('block-east-400'),
  );
  expect(ids('Fw')[0]).toBe('block-lead-170');
  expect(ids('Fo').indexOf('block-W09')).toBeLessThan(
    ids('Fo').indexOf('block-de-5'),
  );
});
