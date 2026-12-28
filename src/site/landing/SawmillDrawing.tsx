import { useEffect, useRef, useState } from 'react';
import { mountSawmillPortrait } from '../../rendering/sawmill-portrait';

export default function SawmillDrawing() {
  const host = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);
  useEffect(
    () => mountSawmillPortrait(host.current!, () => setFailed(true)),
    [],
  );
  return (
    <div ref={host} className="landing-sawmill-drawing">
      {failed && <span>Gebäudeansicht konnte nicht geladen werden.</span>}
    </div>
  );
}
