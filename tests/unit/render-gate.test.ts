import { expect, it } from 'vitest';
import {
  HEARTBEAT_MS,
  createRenderGate,
  visualKey,
  sameVisualState,
} from '../../src/rendering/render-gate';
import type { WorldContext } from '../../src/rendering/world-view-types';
import type { Camera } from '../../src/rendering/world-view-camera';
import { createWorld } from '../../src/simulation/world';

it('erkennt sichtbare Zustandsänderungen und ignoriert die reine Uhrzeit', () => {
  const s = createWorld();
  const base = visualKey(structuredClone(s));
  const later = structuredClone(s);
  later.time += 60;
  expect(sameVisualState(s, later)).toBe(true);
  expect(visualKey(later)).toBe(base);
  const changes: ((x: typeof s) => void)[] = [
    (x) => (x.network.switches[0].active = x.network.switches[0].branches[1]),
    (x) => (x.network.signals[0].enabled = !x.network.signals[0].enabled),
    (x) => (x.consists[0].head += 1),
    (x) => (x.vehicles['wagen-01'].load = 3),
    (x) => (x.interlockingMode = 'automatic'),
  ];
  for (const change of changes) {
    const copy = structuredClone(s);
    change(copy);
    expect(sameVisualState(s, copy)).toBe(false);
    expect(visualKey(copy)).not.toBe(base);
  }
});

function gate() {
  let renders = 0;
  const view = { scale: 1, tx: 0, ty: 0 };
  const app = {
    render: () => renders++,
    renderer: { width: 800, height: 600 },
  };
  const props = { current: { shadows: true } };
  const ctx = {
    app,
    props,
    element: { dataset: {} },
  } as unknown as WorldContext;
  const render = createRenderGate(ctx, { view } as Camera);
  return {
    render,
    view,
    app,
    props,
    data: ctx.element.dataset,
    count: () => renders,
  };
}

it('zeichnet nur bei Änderung, Kamerabewegung, Größenänderung oder als Herzschlag', () => {
  const { render, view, app, count } = gate();
  expect(render(false, 0)).toBe(true);
  expect(render(false, 16)).toBe(false);
  expect(render(false, 500)).toBe(false);
  expect(render(true, 516)).toBe(true);
  view.tx = 5;
  expect(render(false, 532)).toBe(true);
  app.renderer.width = 900;
  expect(render(false, 548)).toBe(true);
  expect(render(false, 548 + HEARTBEAT_MS - 1)).toBe(false);
  expect(render(false, 548 + HEARTBEAT_MS)).toBe(true);
  expect(count()).toBe(5);
});

it('zeichnet den Schattenwechsel auch bei ruhender Karte sofort', () => {
  const { render, props } = gate();
  expect(render(false, 0)).toBe(true);
  props.current.shadows = false;
  expect(render(false, 16)).toBe(true);
  expect(render(false, 32)).toBe(false);
  props.current.shadows = true;
  expect(render(false, 48)).toBe(true);
});

it('keeps idle status through the heartbeat and clears it on a camera change', () => {
  const { render, data, view } = gate();
  render(false, 0);
  render(false, 16);
  expect(data.renderIdle).toBeUndefined();
  render(false, 500);
  render(false, HEARTBEAT_MS);
  expect(data.renderIdle).toBe('true');
  view.tx++;
  render(false, HEARTBEAT_MS + 10);
  expect(data.renderIdle).toBeUndefined();
});
