import { createRef } from 'react';
import { render } from '@testing-library/react';
import { expect, it } from 'vitest';
import { EquipmentNameplates } from '../../src/rendering/EquipmentNameplates';
import { placeEquipmentPlates } from '../../src/rendering/equipment-nameplates';
import type { WorldContext } from '../../src/rendering/world-view-types';
import { toScreenAt } from '../../src/rendering/camera-transform';

it('platziert ausgeblendete Schilder erst beim Einblenden mit der aktuellen Kamera', () => {
  const layer = createRef<HTMLDivElement>();
  const anchor = { x: 8, y: 7, z: 2 };
  const plates = [{ kind: 'signal' as const, id: 'A', text: 'A', anchor }];
  const labels = (visible: boolean) => (
    <EquipmentNameplates plates={plates} layer={layer} visible={visible} />
  );
  const { rerender, getByText } = render(labels(false));
  const ctx = {
    plates: { equipment: layer },
    props: { current: { showNumbers: false } },
  } as unknown as WorldContext;
  const view = { scale: 4, rotation: Math.PI / 3, tx: 80, ty: 70 };
  placeEquipmentPlates(ctx, { ...view, tx: 0 });
  placeEquipmentPlates(ctx, view);
  const plate = getByText('A');
  expect(plate.style.transform).toBe('');
  rerender(labels(true));
  const { x, y } = toScreenAt(view, anchor);
  const position = /^translate\(([-\d.]+)px,\s*([-\d.]+)px\)/.exec(
    plate.style.transform,
  );
  expect(Number(position?.[1])).toBeCloseTo(x, 2);
  expect(Number(position?.[2])).toBeCloseTo(y, 2);
});
