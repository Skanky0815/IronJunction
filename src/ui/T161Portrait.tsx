import { t18Variant } from '../rendering/t18-variant';
import { t18Models } from '../shared/t18-geometry';
import { useEffect, useRef, useState } from 'react';
import { placedT161Parts } from '../rendering/t161-model';
import { mountWagonPortrait } from '../rendering/g10-portrait';
import { portraitPlates } from '../rendering/loco-plates';
import { T161_NUMBER, T161_PLAQUES } from '../rendering/t161-drawing';
type PortraitProps = { number?: string; model?: string };
export function T161Portrait({ number, model }: PortraitProps) {
  const t18 = model
    ? t18Variant(model === t18Models.wuerttemberg ? 'wuerttemberg' : 'preussen')
    : undefined;
  const host = useRef<HTMLDivElement>(null),
    [failed, setFailed] = useState(false);
  useEffect(
    () =>
      mountWagonPortrait(
        host.current!,
        t18?.placed() ?? placedT161Parts(),
        portraitPlates(
          t18?.signs ?? T161_PLAQUES,
          number ?? t18?.number ?? T161_NUMBER,
        ),
        () => setFailed(true),
      ),
    [number, t18],
  );
  return (
    <div
      ref={host}
      className="vehicle-side-image"
      role="img"
      aria-label={`Seitenansicht: ${model ?? 'Preußische T 16.1'}`}
    >
      {failed ? 'Seitenansicht konnte nicht geladen werden.' : null}
    </div>
  );
}
