import type { Railway } from '../shared/railways';
import { goodsPlates, ownedPlate } from '../rendering/goods-wagon-plates';
import { hrmzPairPoses } from '../rendering/hrmz-pair';
import { hrmzUnitOffset } from '../rendering/hrmz-unit';
import { useEffect, useRef, useState } from 'react';
import { hrmzUnitParts } from '../rendering/hrmz-unit';
import { mountWagonPortrait } from '../rendering/g10-portrait';
export function HrmzPortrait({
  administration,
  cab,
}: {
  administration?: Railway;
  cab: boolean;
}) {
  const host = useRef<HTMLDivElement>(null),
    [failed, setFailed] = useState(false);
  useEffect(
    () =>
      mountWagonPortrait(
        host.current!,
        hrmzUnitParts(cab),
        hrmzPlates(cab, administration),
        () => setFailed(true),
      ),
    [administration, cab],
  );
  return (
    <div
      ref={host}
      className="vehicle-side-image"
      role="img"
      aria-label={`Seitenansicht: HH · Drehschemelpaar${cab ? ' mit Bremserhaus' : ''}`}
    >
      {failed ? 'Seitenansicht konnte nicht geladen werden.' : null}
    </div>
  );
}

function hrmzPlates(cab: boolean, administration?: Railway) {
  const plate = ownedPlate(goodsPlates.hrmz, administration);
  return hrmzPairPoses(0, cab).map((pose) => ({
    ...plate,
    x: pose.x + hrmzUnitOffset(cab) + Math.cos(pose.angle) * plate.x,
  }));
}
