import { placedPostParts } from '../rendering/post-model';
import { postPlates, postText } from '../rendering/pwpost-lettering';
import { coachPlates } from '../rendering/coach-plates';
import { useEffect, useRef, useState } from 'react';
import { placedPwPostParts } from '../rendering/pwpost-model';
import { mountWagonPortrait } from '../rendering/g10-portrait';
import type { PortraitLabel } from '../rendering/g10-portrait';
type Props = { load?: number; post?: boolean; number?: string };
function labels(post: boolean, number?: string): PortraitLabel[] {
  return post
    ? [
        ...postPlates,
        ...postText(number).map(([s, x, z]): [string, number, number] => [
          s,
          x,
          z,
        ]),
      ]
    : [
        coachPlates.pwpost,
        ['2678', -3.49, 3.18],
        ['Erfurt · PwPost', -0.5, 1.22],
      ];
}
export function PwPostPortrait({ load = 0, post = false, number }: Props) {
  const host = useRef<HTMLDivElement>(null),
    [failed, setFailed] = useState(false);
  useEffect(
    () =>
      mountWagonPortrait(
        host.current!,
        post
          ? placedPostParts(0, 0, load > 0)
          : placedPwPostParts(0, 0, load > 0),
        labels(post, number),
        () => setFailed(true),
      ),
    [load, post, number],
  );
  return (
    <div
      ref={host}
      className="vehicle-side-image"
      role="img"
      aria-label={
        post
          ? 'Seitenansicht: Bahnpostwagen der Reichspost'
          : 'Seitenansicht: PwPost · Gepäck- und Postwagen'
      }
    >
      {failed ? 'Seitenansicht konnte nicht geladen werden.' : null}
    </div>
  );
}
