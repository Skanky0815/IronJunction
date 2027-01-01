import { elFinish, elSigns } from '../rendering/elsass-freight';
import { useEffect, useRef, useState } from 'react';
import { placedG3Parts, g3DisplayOffset } from '../rendering/g3-model';
import { portraitPlates } from '../rendering/loco-plates';
import { G3_NUMBER, G3_PLAQUES } from '../rendering/g3-drawing';
import { mountWagonPortrait } from '../rendering/g10-portrait';
type Props = { model: string; number?: string };
function signs(el: boolean, number?: string) {
  return portraitPlates(
    el ? elSigns(G3_PLAQUES, 'G 3') : G3_PLAQUES,
    number ?? (el ? 'G 3 · 1212' : G3_NUMBER),
    g3DisplayOffset('model'),
  );
}
export function G3Portrait({ model, number }: Props) {
  const el = model === 'Elsaß-Lothringische G 3';
  const host = useRef<HTMLDivElement>(null),
    [failed, setFailed] = useState(false);
  useEffect(
    () =>
      mountWagonPortrait(
        host.current!,
        el
          ? elFinish(placedG3Parts(0, 'model', undefined, true))
          : placedG3Parts(),
        signs(el, number),
        () => setFailed(true),
      ),
    [el, number],
  );
  return (
    <div
      ref={host}
      className="vehicle-side-image"
      role="img"
      aria-label={`Seitenansicht: ${model} mit Tender`}
    >
      {failed ? 'Seitenansicht konnte nicht geladen werden.' : null}
    </div>
  );
}
