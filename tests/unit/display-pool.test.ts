import { Container, Graphics } from '../../src/rendering/scene';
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

it('gibt Grafikkontexte bei wechselnden Ladungsbildern und beim Entfernen frei', () => {
  const pool = new DisplayPool<Graphics>();
  let previous: Graphics['context'] | null = null;
  for (let frame = 0; frame < 100; frame++) {
    const item = pool.take('kohlewagen', String(frame), () =>
      new Graphics().rect(0, 0, 1, 1).fill(0x333333),
    );
    if (previous) expect(previous.destroyed).toBe(true);
    previous = item.context;
    pool.sweep();
  }
  pool.sweep();
  expect(previous!.destroyed).toBe(true);
  expect(pool.size).toBe(0);
});

it('blendet erhaltenes Personal bei wiederholtem Halt ohne erneuten Aufbau ein und aus', () => {
  const pool = new DisplayPool<Container>();
  let created = 0;
  const make = () => {
    created++;
    return new Container({ label: 'wagen-01' });
  };
  const first = pool.take('wagen-01:shunter:1', 'g10', make);
  for (let stop = 0; stop < 120; stop++) {
    pool.sweep((item) => item.label === 'wagen-01');
    pool.sweep((item) => item.label === 'wagen-01');
    expect(first.visible).toBe(false);
    expect(first.destroyed).toBe(false);
    expect(pool.take('wagen-01:shunter:1', 'g10', make)).toBe(first);
    expect(first.visible).toBe(true);
  }
  expect(created).toBe(1);
  pool.sweep();
  pool.sweep((item) => item.label !== 'wagen-01');
  expect(first.destroyed).toBe(true);
  expect(pool.size).toBe(0);
});

it('verändert die Sichtbarkeit gewöhnlicher wiederverwendeter Objekte nicht', () => {
  const pool = new DisplayPool<Container>();
  const make = () => new Container({ visible: false });
  const object = pool.take('tafel', 'rueckseite', make);
  pool.sweep();
  expect(pool.take('tafel', 'rueckseite', make)).toBe(object);
  expect(object.visible).toBe(false);
});
