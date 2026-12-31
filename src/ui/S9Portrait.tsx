import { XVIIIH } from '../shared/xviiih-geometry';
import { BAY55 } from '../shared/bay55-geometry';
import { placedXviiih, xviiihPlates } from '../rendering/xviiih-model';
import { placedBay55, bay55Plates } from '../rendering/bay55-model';
import { G34H } from '../shared/g34h-geometry';
import { placedG34h, g34hPlates } from '../rendering/g34h-model';
import { P35N } from '../shared/p35n-geometry';
import { placedP35n, p35nPlates } from '../rendering/p35n-model';
import { placedS36, s36Plates } from '../rendering/s36-model';
import { useEffect, useRef, useState } from 'react';
import { placedS9Parts, s9DisplayOffset } from '../rendering/s9-model';
import { portraitPlates } from '../rendering/loco-plates';
import { S9_NUMBER, S9_PLAQUES } from '../rendering/s9-drawing';
import { mountWagonPortrait } from '../rendering/g10-portrait';
const goods = {
  xviiih: { g: XVIIIH, place: placedXviiih, plates: xviiihPlates },
  bay55: { g: BAY55, place: placedBay55, plates: bay55Plates },
  g34h: { g: G34H, place: placedG34h, plates: g34hPlates },
};
type Props = {
  freight?: keyof typeof goods;
  bayern?: boolean;
  passenger?: boolean;
  number?: string;
};
function portraitName({ freight, passenger, bayern }: Props) {
  return freight
    ? goods[freight].g.model
    : passenger
      ? P35N.model
      : bayern
        ? 'Bayerische S 3/6'
        : 'Preußische S 9';
}
function plateNumber({ freight, passenger, number }: Props) {
  return freight
    ? number || goods[freight].g.serial
    : passenger
      ? number || P35N.serial
      : undefined;
}
function portraitParts(
  freight?: keyof typeof goods,
  serial?: string,
  bayern?: boolean,
) {
  if (freight) return goods[freight].place();
  if (serial) return placedP35n();
  return bayern ? placedS36() : placedS9Parts();
}
export function S9Portrait(props: Props) {
  const { freight, bayern } = props;
  const p35n = plateNumber(props);
  const host = useRef<HTMLDivElement>(null),
    [failed, setFailed] = useState(false);
  useEffect(
    () =>
      mountWagonPortrait(
        host.current!,
        portraitParts(freight, p35n, bayern),
        p35n || bayern
          ? [(ctx) => paintS36Plates(ctx, p35n, freight)]
          : portraitPlates(S9_PLAQUES, S9_NUMBER, s9DisplayOffset('model')),
        () => setFailed(true),
      ),
    [bayern, p35n, freight],
  );
  return (
    <div
      ref={host}
      className="vehicle-side-image"
      role="img"
      aria-label={'Seitenansicht: ' + portraitName(props) + ' mit Tender'}
    >
      {failed ? 'Seitenansicht konnte nicht geladen werden.' : null}
    </div>
  );
}

function paintS36Plates(
  ctx: CanvasRenderingContext2D,
  p35n?: string,
  freight?: keyof typeof goods,
) {
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#efcc80';
  for (const [text, x, , z, width, height] of freight
    ? goods[freight].plates(p35n)
    : p35n
      ? p35nPlates(p35n)
      : s36Plates) {
    ctx.font = 'bold ' + height + 'px Arial';
    ctx.fillText(text, x, -z, width);
  }
}
