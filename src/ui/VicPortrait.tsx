import { VIB } from '../shared/vib-geometry';
import { placedVib, vibPlates } from '../rendering/vib-model';
import { WT5 } from '../shared/wt5-geometry';
import { portraitPlates } from '../rendering/loco-plates';
import { placedWt5, wt5Plates } from '../rendering/wt5-model';
import { VIC } from '../shared/vic-geometry';
import { useEffect, useRef, useState } from 'react';
import { placedVic } from '../rendering/vic-model';
import { vicNumber } from '../rendering/vic-signs';
import { mountWagonPortrait } from '../rendering/g10-portrait';

function paintNumber(ctx: CanvasRenderingContext2D, number: string) {
  const { x, z, text, size } = vicNumber(number);
  ctx.save();
  ctx.fillStyle = '#ffe6ae';
  ctx.font = 'bold ' + size + 'px Arial';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, -z, 0.76);
  ctx.restore();
}
type PortraitProps = { vib?: boolean; wt5?: boolean; number?: string };
function serial({ vib, wt5 }: PortraitProps) {
  return vib ? VIB.serial : wt5 ? WT5.serial : VIC.serial;
}
function labels(number: string, vib?: boolean, wt5?: boolean) {
  return vib
    ? portraitPlates(vibPlates, number)
    : wt5
      ? portraitPlates(wt5Plates, number)
      : [(ctx: CanvasRenderingContext2D) => paintNumber(ctx, number)];
}
export function VicPortrait(props: PortraitProps) {
  const { vib, wt5 } = props;
  const number = props.number ?? serial(props);
  const host = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);
  useEffect(
    () =>
      mountWagonPortrait(
        host.current!,
        vib ? placedVib() : wt5 ? placedWt5() : placedVic(),
        labels(number, vib, wt5),
        () => setFailed(true),
      ),
    [number, wt5, vib],
  );
  const region = wt5 ? 'Württembergische' : 'Badische';
  return (
    <div
      ref={host}
      className="vehicle-side-image"
      role="img"
      aria-label={'Seitenansicht ' + region + ' ' + number}
    >
      {failed ? 'Seitenansicht konnte nicht geladen werden.' : null}
    </div>
  );
}
