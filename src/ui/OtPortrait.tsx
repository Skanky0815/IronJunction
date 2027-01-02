import { useEffect, useRef, useState } from 'react';
import { placedOt, otPlates } from '../rendering/ot-model';
import { mountWagonPortrait } from '../rendering/g10-portrait';
type Props = { model: string } & Parameters<typeof placedOt>[0];
export function OtPortrait(props: Props) {
  const { model, load, cargo, capacity, administration, number } = props;
  const host = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);
  useEffect(
    () =>
      mountWagonPortrait(
        host.current!,
        placedOt({ model, load, cargo, capacity }),
        otPlates({ model, administration, number }),
        () => setFailed(true),
      ),
    [model, load, cargo, capacity, administration, number],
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
