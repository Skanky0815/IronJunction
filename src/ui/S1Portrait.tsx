import { useEffect, useRef, useState } from 'react';
import { placedS1Parts, s1DisplayOffset } from '../rendering/s1-model';
import {
  placedS3Parts,
  placedS4Parts,
  placedS52Parts,
  placedS6Parts,
  placedS10Parts,
  placedS101Parts,
  placedS51Parts,
  expressOffset,
  s3DisplayOffset,
} from '../rendering/s3-model';
import { portraitPlates } from '../rendering/loco-plates';
import { S1_NUMBER, S1_PLAQUES } from '../rendering/s1-drawing';
import {
  S3_NUMBER,
  S3_PLAQUES,
  S4_NUMBER,
  S52_NUMBER,
  S6_NUMBER,
  S10_NUMBER,
  S101_NUMBER,
  S51_NUMBER,
  S52_PLAQUES,
  S6_PLAQUES,
  S10_PLAQUES,
  S101_PLAQUES,
  S51_PLAQUES,
  S4_PLAQUES,
} from '../rendering/s3-drawing';
import { mountWagonPortrait } from '../rendering/g10-portrait';
const views = {
  1: [placedS1Parts, S1_PLAQUES, S1_NUMBER, s1DisplayOffset('model')],
  3: [placedS3Parts, S3_PLAQUES, S3_NUMBER, s3DisplayOffset('model')],
  5.2: [placedS52Parts, S52_PLAQUES, S52_NUMBER, expressOffset('model', 's52')],
  6: [placedS6Parts, S6_PLAQUES, S6_NUMBER, expressOffset('model', 's6')],
  10: [placedS10Parts, S10_PLAQUES, S10_NUMBER, expressOffset('model', 's10')],
  10.1: [
    placedS101Parts,
    S101_PLAQUES,
    S101_NUMBER,
    expressOffset('model', 's101'),
  ],
  5.1: [placedS51Parts, S51_PLAQUES, S51_NUMBER, expressOffset('model', 's51')],
  4: [placedS4Parts, S4_PLAQUES, S4_NUMBER, s3DisplayOffset('model', true)],
} as const;
export function S1Portrait({
  number,
  series = 1,
}: {
  number?: string;
  series?: keyof typeof views;
}) {
  const host = useRef<HTMLDivElement>(null),
    [failed, setFailed] = useState(false);
  useEffect(() => {
    const [parts, plates, fallback, offset] = views[series];
    return mountWagonPortrait(
      host.current!,
      parts(),
      portraitPlates(plates, number ?? fallback, offset),
      () => setFailed(true),
    );
  }, [number, series]);
  return (
    <div
      ref={host}
      className="vehicle-side-image"
      role="img"
      aria-label={`Seitenansicht: Preußische S ${series} mit Tender`}
    >
      {failed ? 'Seitenansicht konnte nicht geladen werden.' : null}
    </div>
  );
}
