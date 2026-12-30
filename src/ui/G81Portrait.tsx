import { G9 } from '../shared/g9-geometry';
import { G80 } from '../shared/g80-geometry';
import { useEffect, useRef, useState } from 'react';
import { placedG81Parts } from '../rendering/g81-model';
import { portraitPlates } from '../rendering/loco-plates';
import { plaques } from '../rendering/g81-drawing';
import { mountWagonPortrait } from '../rendering/g10-portrait';
type Props = { model: string; number?: string };
const defaultNumber = (short: boolean | 'g9') =>
  short === 'g9' ? 'G 9 · 4117' : short ? 'G 8 · 4114' : 'G 8.1 · 5159';
export function G81Portrait({ model, number }: Props) {
  const short = model === G9.model ? 'g9' : model === G80.model;
  const host = useRef<HTMLDivElement>(null),
    [failed, setFailed] = useState(false);
  useEffect(
    () =>
      mountWagonPortrait(
        host.current!,
        placedG81Parts(0, 'model', short),
        portraitPlates(
          plaques('model', short),
          number ?? defaultNumber(short),
          short ? G80.shift : 0,
        ),
        () => setFailed(true),
      ),
    [short, number],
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
