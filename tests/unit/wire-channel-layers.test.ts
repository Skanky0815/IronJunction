import { Container } from '../../src/rendering/scene';
import { describe, expect, it } from 'vitest';
import { placeLabInfrastructure } from '../../src/review/asset-lab-infrastructure';
import { wireChannelModel } from '../../src/rendering/tracks/wire-channel-model';
import { SLEEPER } from '../../src/rendering/tracks/sleeper-model';
import { transform, point } from '../../src/rendering/modular/assembly';

describe('Drahtzugkanäle unter dem Gleis', () => {
  it('trennt bei einer verschobenen Querung Bettung und Kanal vom Gleis', () => {
    const root = new Container(),
      nested = new Container();
    const bed = new Container({ label: 'track-bed' });
    const channel = new Container({ label: 'wire-channel:duct' });
    const rails = new Container({ label: 'sleeper:track-double' });
    root.addChild(nested);
    nested.addChild(bed, channel, rails);
    const view = { bedding: new Container(), channels: new Container() };
    const asset = {
      id: 'Q',
      kind: 'turnout:wire-underpass',
      x: 7,
      y: -3,
      angle: Math.PI / 2,
    };
    expect(placeLabInfrastructure(view, asset, root)).toBe(false);
    expect(view.bedding.children[0].children).toEqual([bed]);
    expect(view.channels.children[0].children).toEqual([channel]);
    expect(nested.children).toEqual([rails]);
    expect(channel.parent!.position.x).toBe(7);
    expect(channel.parent!.position.y).toBe(-3);
  });

  it('hält die flache Unterführung unter der Schwellenoberkante und ihre Anschlüsse fluchtend', () => {
    const model = wireChannelModel('duct', 6);
    for (const part of model.parts)
      for (const shape of part.shapes)
        if (shape.kind === 'box')
          expect(shape.from.z + shape.size.z).toBeLessThan(SLEEPER.height);
    for (const yaw of [0, Math.PI / 2, Math.PI, 0.47]) {
      const a = transform(model.anchors.inlet, point(4, -2), yaw);
      const b = transform(model.anchors.outlet, point(4, -2), yaw);
      expect(Math.hypot(b.x - a.x, b.y - a.y)).toBeCloseTo(6, 10);
      expect(a.z).toBe(b.z);
    }
  });
});
