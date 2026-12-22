import { bay339PairPlates } from '../rendering/bay339';
import type { Railway } from '../shared/railways';
import { goodsPlates, ownedPlate } from '../rendering/goods-wagon-plates';
import { hrmzPairPoses } from '../rendering/hrmz-pair';
import { hrmzUnitOffset } from '../rendering/hrmz-unit';
import { useEffect, useRef, useState } from 'react';
import { hrmzUnitParts } from '../rendering/hrmz-unit';
import { mountWagonPortrait } from '../rendering/g10-portrait';
type Props = {
  administration?: Railway;
  cab: boolean;
  bayNumber?: string;
  loaded?: boolean;
};
export function HrmzPortrait(props: Props) {
  const { administration, cab, bayNumber, loaded } = props;
  const host = useRef<HTMLDivElement>(null),
    [failed, setFailed] = useState(false);
  useEffect(
    () =>
      mountWagonPortrait(
        host.current!,
        hrmzUnitParts(cab, loaded, !!bayNumber),
        bayNumber
          ? bay339PairPlates(bayNumber, cab)
          : hrmzPlates(cab, administration),
        () => setFailed(true),
      ),
    [administration, cab, bayNumber, loaded],
  );
  const label = bayNumber ? 'Hrz · Blatt 339' : 'HH · Drehschemelpaar';
  return (
    <div
      ref={host}
      className="vehicle-side-image"
      role="img"
      aria-label={`Seitenansicht: ${label}${cab ? ' mit Bremserhaus' : ''}`}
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
