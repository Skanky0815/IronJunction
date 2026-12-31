import { useEffect, useRef, useState } from 'react';
import { FELD_MODEL } from '../shared/beer-wagon';
import { beerPortraitSigns } from '../rendering/beer-wagon-lettering';
import { placedBeerWagon } from '../rendering/beer-wagon';
import { mountWagonPortrait } from '../rendering/g10-portrait';

type Props = { model: string; cab: boolean; number?: string };
export function BeerPortrait({ model, cab, number }: Props) {
  const feld = model === FELD_MODEL;
  const host = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);
  useEffect(
    () =>
      mountWagonPortrait(
        host.current!,
        placedBeerWagon(cab || feld, 0, undefined, feld),
        beerPortraitSigns(cab || feld, number, feld),
        () => setFailed(true),
      ),
    [cab, number, feld],
  );
  return (
    <div
      ref={host}
      className="vehicle-side-image"
      role="img"
      aria-label={'Seitenansicht: ' + model}
    >
      {failed ? 'Seitenansicht konnte nicht geladen werden.' : null}
    </div>
  );
}
