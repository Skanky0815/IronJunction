import { T161_EL } from '../shared/t161-geometry';
import { t18Variant } from '../rendering/t18-variant';
import { t18Models, isT18 } from '../shared/t18-geometry';
import { useEffect, useRef, useState } from 'react';
import { placedT161Parts } from '../rendering/t161-model';
import { mountWagonPortrait } from '../rendering/g10-portrait';
import { portraitPlates } from '../rendering/loco-plates';
import {
  EL_PLAQUES,
  T161_NUMBER,
  T161_PLAQUES,
} from '../rendering/t161-drawing';
type PortraitProps = { number?: string; model?: string };
function portraitVariant(model?: string) {
  if (model === t18Models.elsass) return t18Variant('elsass');
  return model && isT18(model)
    ? t18Variant(model === t18Models.wuerttemberg ? 'wuerttemberg' : 'preussen')
    : undefined;
}
export function T161Portrait({ number, model }: PortraitProps) {
  const el = model === T161_EL.model;
  const t18 = portraitVariant(model);
  const host = useRef<HTMLDivElement>(null),
    [failed, setFailed] = useState(false);
  useEffect(
    () =>
      mountWagonPortrait(
        host.current!,
        t18?.placed() ?? placedT161Parts(0, false, 0, undefined, el),
        portraitPlates(
          t18?.signs ?? (el ? EL_PLAQUES : T161_PLAQUES),
          number ?? t18?.number ?? (el ? T161_EL.number : T161_NUMBER),
        ),
        () => setFailed(true),
      ),
    [number, t18, el],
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
