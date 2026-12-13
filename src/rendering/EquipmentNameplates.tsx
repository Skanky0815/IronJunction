import { memo, useLayoutEffect } from 'react';
import type { RefObject } from 'react';
import type { EquipmentPlate } from './equipment-nameplates';
import { positionEquipmentPlates } from './equipment-nameplates';

type Props = {
  plates: EquipmentPlate[];
  visible: boolean;
  layer: RefObject<HTMLDivElement | null>;
};

export const EquipmentNameplates = memo(function EquipmentNameplates({
  plates,
  visible,
  layer,
}: Props) {
  useLayoutEffect(() => {
    if (visible && layer.current)
      positionEquipmentPlates(layer.current, plates);
  }, [layer, plates, visible]);
  return (
    <div
      className="equipment-nameplates"
      ref={layer}
      aria-hidden="true"
      style={{ visibility: visible ? undefined : 'hidden' }}
    >
      {plates.map((plate) => (
        <span
          key={`${plate.kind}:${plate.id}`}
          data-kind={plate.kind}
          data-id={plate.id}
        >
          {plate.text}
        </span>
      ))}
    </div>
  );
});
