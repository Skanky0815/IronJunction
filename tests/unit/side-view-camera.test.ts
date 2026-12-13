import { ModelLayer } from '../../src/rendering/model-layer';
import { expect, it } from 'vitest';
import { paintG10Side } from '../../src/rendering/g10-side-view';
import { box } from '../../src/rendering/platform-primitives';
import {
  point,
  setViewAngle,
  viewAngle,
  viewElevation,
} from '../../src/rendering/modular/assembly';

function silhouette() {
  const drawing = new ModelLayer();
  paintG10Side(
    drawing,
    [
      {
        id: 'probe',
        origin: point(),
        position: point(),
        angle: 0,
        shapes: [
          box(-8, -1.5, 1, 16, 3, 3, 0x63745b),
          box(-6, -1, 0, 2, 2, 1, 0x282e2a),
        ],
      },
    ],
    {},
  );
  const bounds = drawing.getLocalBounds();
  const result = [bounds.x, bounds.y, bounds.width, bounds.height];
  drawing.destroy();
  return result;
}
it('keeps side-view proportions independent of map rotation and restores the map camera', () => {
  const original = [viewAngle(), viewElevation()] as const;
  try {
    setViewAngle(0);
    const expected = silhouette();
    for (const [angle, elevation] of [
      [Math.PI / 4, 0.6],
      [Math.PI, 1.1],
      [-0.8, 0.8],
    ]) {
      setViewAngle(angle, elevation);
      expect(silhouette()).toEqual(expected);
      expect(viewAngle()).toBe(angle);
      expect(viewElevation()).toBe(elevation);
    }
  } finally {
    setViewAngle(...original);
  }
});
