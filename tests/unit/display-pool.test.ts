import { Container } from 'pixi.js';
import { expect, it } from 'vitest';
import { DisplayPool } from '../../src/rendering/display-pool';

it('verwendet Darstellungsobjekte bei gleichem Aussehen wieder und baut sie nur bei Änderung neu', () => {
  const pool = new DisplayPool<Container>();
  let created = 0;
  const make = () => {
    created++;
    return new Container();
  };
  const first = pool.take('wagen-01', 'leer', make);
  pool.sweep();
  expect(pool.take('wagen-01', 'leer', make)).toBe(first);
  pool.sweep();
  expect(created).toBe(1);
  const loaded = pool.take('wagen-01', 'beladen', make);
  pool.sweep();
  expect(loaded).not.toBe(first);
  expect(first.destroyed).toBe(true);
  expect(pool.layer.children).toEqual([loaded]);
});

it('räumt Objekte ab, die in einem Bild nicht mehr vorkommen', () => {
  const pool = new DisplayPool<Container>();
  const a = pool.take('a', 'x', () => new Container());
  const b = pool.take('b', 'x', () => new Container());
  pool.sweep();
  pool.take('b', 'x', () => new Container());
  pool.sweep();
  expect(a.destroyed).toBe(true);
  expect(b.destroyed).toBe(false);
  expect(pool.size).toBe(1);
  expect(pool.layer.children).toEqual([b]);
});
