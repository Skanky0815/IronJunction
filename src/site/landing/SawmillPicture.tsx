import { lazy, Suspense } from 'react';
import { usePreviewVisibility } from './usePreviewVisibility';

const Drawing = lazy(() => import('./SawmillDrawing'));

export function SawmillPicture() {
  const { host, visible } = usePreviewVisibility();
  return (
    <figure className="landing-sawmill-picture">
      <div
        ref={host}
        className="landing-sawmill-image"
        role="img"
        aria-label="Das Sägewerk aus dem Spiel mit Sägehalle, Maschinenhaus, Schornstein und Holzlager"
      >
        {visible && (
          <Suspense fallback={<span>Gebäudeansicht wird geladen …</span>}>
            <Drawing />
          </Suspense>
        )}
      </div>
      <figcaption>
        <b>Das Sägewerk in Falkenried</b>Rundholz kommt an. Schnittholz geht auf
        die Reise.
      </figcaption>
    </figure>
  );
}
