import type { Railway } from '../shared/railways';
import { goodsPlates, ownedPlate } from '../rendering/goods-wagon-plates';
import { useEffect, useRef, useState } from 'react';
import { placedSmlParts } from '../rendering/sml-model';
import { mountWagonPortrait } from '../rendering/g10-portrait';
import type { SmlLoad } from '../rendering/sml-spec';

type Props = {
  administration?: Railway;
  cab: boolean;
  load: SmlLoad;
};
export function SmlPortrait({ administration, cab, load }: Props) {
  const host = useRef<HTMLDivElement>(null),
    [failed, setFailed] = useState(false);
  useEffect(
    () =>
      mountWagonPortrait(
        host.current!,
        placedSmlParts(cab, load),
        [ownedPlate(goodsPlates.sml, administration)],
        () => setFailed(true),
      ),
    [administration, cab, load],
  );
  return (
    <div
      ref={host}
      className="vehicle-side-image"
      role="img"
      aria-label="Seitenansicht: Sml · Rungenwagen"
    >
      {failed ? 'Seitenansicht konnte nicht geladen werden.' : null}
    </div>
  );
}
