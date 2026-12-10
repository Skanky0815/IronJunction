import { useEffect, useState } from 'react';

const WINDOW = 500;

export function FpsCounter() {
  const [fps, setFps] = useState<number | null>(null);
  useEffect(() => {
    let frames = 0,
      start = performance.now(),
      id = 0;
    const tick = (now: number) => {
      frames++;
      if (now - start >= WINDOW) {
        setFps(Math.round((frames * 1000) / (now - start)));
        frames = 0;
        start = now;
      }
      id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, []);
  return (
    <div className="fps-counter" role="status" aria-label="Bilder pro Sekunde">
      {fps ?? '–'} FPS
    </div>
  );
}
