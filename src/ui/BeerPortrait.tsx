import { useEffect, useRef, useState } from 'react';
import { BEER_MODEL } from '../shared/beer-wagon';
import { beerPortraitSigns } from '../rendering/beer-wagon-lettering';
import { placedBeerWagon } from '../rendering/beer-wagon';
import { mountWagonPortrait } from '../rendering/g10-portrait';

export function BeerPortrait({
  cab,
  number,
}: {
  cab: boolean;
  number?: string;
}) {
  const host = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);
  useEffect(
    () =>
      mountWagonPortrait(
        host.current!,
        placedBeerWagon(cab),
        [beerPortraitSigns(cab, number)],
        () => setFailed(true),
      ),
    [cab, number],
  );
  return (
    <div
      ref={host}
      className="vehicle-side-image"
      role="img"
      aria-label={'Seitenansicht: ' + BEER_MODEL}
    >
      {failed ? 'Seitenansicht konnte nicht geladen werden.' : null}
    </div>
  );
}
