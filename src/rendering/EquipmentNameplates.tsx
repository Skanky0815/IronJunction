import type { RefObject } from 'react';
import type { Network } from '../shared/types';
import { equipmentNameplates } from './equipment-nameplates';

export function EquipmentNameplates(props: {
  network: Network;
  visible: boolean;
  layer: RefObject<HTMLDivElement | null>;
}) {
  return (
    <div
      className="equipment-nameplates"
      ref={props.layer}
      aria-hidden="true"
      style={{ visibility: props.visible ? undefined : 'hidden' }}
    >
      {equipmentNameplates(props.network).map((plate) => (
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
}
