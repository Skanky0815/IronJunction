import { describe, expect, it } from 'vitest';
import { cargoDoorState } from '../../src/test-levels/kit-cargo-doors';
import { cargoDoorStates } from '../../src/simulation/cargo-doors';
import { loadingZone } from '../../src/simulation/loading-zones';
import { createWorld } from '../../src/simulation/world';
import { vehiclePoses } from '../../src/simulation/track';
import { reverseConsist } from '../../src/simulation/engine-coupling';
import { point, transform } from '../../src/rendering/modular/assembly';
import { omkDoorPose } from '../../src/rendering/omk-door-motion';

function working() {
  const s = cargoDoorState();
  expect(s.orders.every((o) => o.phase === 'working')).toBe(true);
  return s;
}

describe('Türen zur bestätigten Ladeseite', () => {
  it('öffnet G10 beim Be- und Entladen sowie Omk beim Entladen in beiden Wagenrichtungen', () => {
    const s = working();
    const doors = cargoDoorStates(s);
    expect(doors.size).toBe(8);
    for (const pose of vehiclePoses(s)) {
      const state = doors.get(pose.id)!;
      expect(state.door).toBe(1);
      const site = s.orders.find((o) => o.vehicleId === pose.id)!.site;
      expect(Math.cos(pose.angle) * state.doorSide).toBeCloseTo(
        loadingZone(s.network, site).side,
      );
    }
    expect(new Set(s.orders.map((o) => o.operation))).toEqual(
      new Set(['load', 'unload']),
    );
    expect(new Set(Object.values(s.vehicles).map((v) => v.brakeCab))).toEqual(
      new Set([false, true]),
    );
  });

  it('behält beim Richtungswechsel dieselbe physische Türseite', () => {
    const s = working(),
      c = s.consists[0];
    const before = cargoDoorStates(s).get(c.vehicleIds[0]);
    reverseConsist(s, c);
    expect(cargoDoorStates(s).get(c.vehicleIds[0])).toEqual(before);
  });

  it('leitet Öffnen, Schließen und Pause aus dem gespeicherten Arbeitsfortschritt ab', () => {
    const s = working(),
      o = s.orders[0];
    o.remaining = o.duration - 1.5;
    expect(cargoDoorStates(s).get(o.vehicleId)?.door).toBeCloseTo(0.5);
    const doors = cargoDoorStates(s);
    s.paused = !s.paused;
    s.time += 100;
    expect(cargoDoorStates(s)).toEqual(doors);
    expect(cargoDoorStates(JSON.parse(JSON.stringify(s)))).toEqual(doors);
    o.remaining = 1.5;
    expect(cargoDoorStates(s).get(o.vehicleId)?.door).toBeCloseTo(0.5);
    o.phase = 'ready';
    expect(cargoDoorStates(s).has(o.vehicleId)).toBe(false);
  });

  it.each([
    'pending',
    'collected',
    'moving',
    'outside',
    'unknown-side',
    'omk-load',
  ])('hält bei %s die Türen geschlossen', (reason) => {
    const s = working(),
      o = s.orders[4],
      c = s.consists[4];
    if (reason === 'pending') o.phase = 'pending';
    if (reason === 'collected') o.phase = 'collected';
    if (reason === 'moving') c.speed = 1;
    if (reason === 'outside') c.head = 20;
    if (reason === 'unknown-side') {
      s.network.edges.mine = { ...s.network.edges.saw, id: 'mine' };
      c.path[0].edgeId = 'mine';
      o.site = 'mine';
    }
    if (reason === 'omk-load') o.operation = 'load';
    expect(cargoDoorStates(s).has(o.vehicleId)).toBe(false);
  });

  it('hinterlegt Seiten bei allen seitlich bedienten Anlagen und keine bei der Schüttverladung', () => {
    const s = createWorld();
    expect(loadingZone(s.network, 'saw').side).toBe(-1);
    expect(loadingZone(s.network, 'goodsShed').side).toBe(1);
    expect(loadingZone(s.network, 'coal').side).toBe(1);
    expect(loadingZone(s.network, 'mine').side).toBe(0);
  });
});

it.each([-1, 1])(
  'hält die Scharniere des Omk bei Seitenauswahl %s und Wagendrehung an derselben Stelle',
  (selected) => {
    for (const angle of [0, Math.PI / 3, Math.PI])
      for (const side of [-1, 1])
        for (const leaf of [-1, 1]) {
          const pivot = point(leaf * 0.75, side * 1.3, 1.32);
          const pose = omkDoorPose(pivot, side, leaf, 1, selected, angle);
          const actual = transform(pivot, point(pose.x, pose.y), pose.angle);
          const expected = transform(pivot, point(), angle);
          expect(actual.x).toBeCloseTo(expected.x, 10);
          expect(actual.y).toBeCloseTo(expected.y, 10);
          expect(Math.abs(pose.angle - angle) > 0).toBe(side === selected);
        }
  },
);

it.each([-1, 1])(
  'verschiebt beim G10 nur Türseite %s entlang der tatsächlichen Wagenachse',
  async (side) => {
    const { Container } = await import('../../src/rendering/scene');
    const { ModelLayer } = await import('../../src/rendering/model-layer');
    const { registerG10Motion, updateG10Motion, orientG10Motion } =
      await import('../../src/rendering/g10-animation');
    const object = new Container();
    const doors = [new Container(), new Container()];
    for (const door of doors) door.addChild(new ModelLayer());
    const spokes = new ModelLayer();
    object.addChild(spokes, ...doors);
    registerG10Motion(object, {
      doors,
      spokes,
      angle: 0,
      cab: false,
      sideView: true,
    });
    updateG10Motion(object, { door: 1, doorSide: side, wheelAngle: 0 });
    for (const yaw of [0, Math.PI / 3, Math.PI]) {
      orientG10Motion(object, yaw);
      for (const [i, door] of doors.entries()) {
        const shift = (i === 0 ? -1 : 1) === side ? 1.87 : 0;
        expect(door.position.x).toBeCloseTo(Math.cos(yaw) * shift);
        expect(door.position.y).toBeCloseTo(Math.sin(yaw) * shift);
      }
    }
    object.destroy({ children: true });
  },
);

it.each(['26971', '36978'])(
  'öffnet beim Km %s zum Beladen die Deckel und zum Entladen die Seitentüren',
  (number) => {
    const s = working(),
      o = s.orders[0];
    s.vehicles[o.vehicleId].model = 'Km · Sachsen ' + number;
    o.operation = 'load';
    expect(cargoDoorStates(s).get(o.vehicleId)).toEqual({
      door: 1,
      doorSide: 0,
    });
    o.operation = 'unload';
    expect(Math.abs(cargoDoorStates(s).get(o.vehicleId)!.doorSide)).toBe(1);
  },
);
