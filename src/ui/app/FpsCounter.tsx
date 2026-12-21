import { useEffect, useRef, useState } from 'react';

import type { FrameCost } from '../../rendering/three/frame-cost';
type Stats = {
  cost?: FrameCost;
  frames: number;
  totalDrawCalls: number;
  totalTriangles: number;
  culled: number;
  bands?: number[];
};
type Sample = { idle: boolean; fps: number; stats?: Stats };
const format = new Intl.NumberFormat('de-DE');
function monitor(host: HTMLElement, show: (s: Sample) => void) {
  let start = performance.now(),
    previous = 0;
  const read = () => {
    const data =
      host.parentElement?.querySelector<HTMLElement>('.world-view')?.dataset;
    const text = data?.threeStats;
    const stats: Stats | undefined = text ? JSON.parse(text) : undefined;
    const frames = stats?.frames ?? 0,
      now = performance.now();
    if (previous && frames >= previous)
      show({
        idle: data?.renderIdle === 'true',
        fps: Math.round(((frames - previous) * 1000) / (now - start)),
        stats,
      });
    previous = frames;
    start = now;
  };
  read();
  const timer = window.setInterval(read, 500);
  return () => window.clearInterval(timer);
}

const names = {
  track: 'Gleise',
  buildings: 'Bauten & Anlagen',
  vehicles: 'Fahrzeuge & Personal',
  trees: 'Vegetation',
  ground: 'Gelände',
  shadows: 'Schatten',
  other: 'Übriges',
};
function Costs({ cost }: { cost?: FrameCost }) {
  if (!cost) return null;
  return (
    <div className="fps-cost">
      {(Object.keys(names) as (keyof FrameCost)[]).map((key) => (
        <div key={key} className="fps-band">
          <span>{names[key]}</span>
          <b>{format.format(cost[key])}</b>
        </div>
      ))}
    </div>
  );
}
function Bands({ counts }: { counts?: number[] }) {
  return (
    <>
      {counts?.map((count, i) => (
        <div className="fps-band" key={i}>
          <span>{['0–50', '50–150', '150–400', '400–850'][i]} m</span>
          <b>{format.format(count)}</b>
        </div>
      ))}
    </>
  );
}
export function FpsCounter() {
  const ref = useRef<HTMLDivElement>(null);
  const [sample, setSample] = useState<Sample>();
  useEffect(() => monitor(ref.current!, setSample), []);
  const stats = sample?.stats;
  return (
    <div
      ref={ref}
      className="fps-counter"
      role="status"
      aria-label="Bilder pro Sekunde"
      aria-live="off"
    >
      <strong>{sample?.idle ? 'Ruhe' : `${sample?.fps ?? '–'} FPS`}</strong>
      <span>F3</span>
      {stats && (
        <>
          <span>Draw Calls</span>
          <b>{format.format(stats.totalDrawCalls)}</b>
          <span>Dreiecke</span>
          <b>{format.format(stats.totalTriangles)}</b>
          <Costs cost={stats.cost} />
          <span>Ausgeblendet</span>
          <b>{format.format(stats.culled)}</b>
          <Bands counts={stats.bands} />
        </>
      )}
    </div>
  );
}
