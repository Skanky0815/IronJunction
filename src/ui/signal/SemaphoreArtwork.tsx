import type { WingSide } from '../../rendering/semaphore-handedness';
import { semaphoreAspect } from '../../rendering/semaphore-model';
import { semaphorePolygons } from '../../rendering/semaphore-projection';
import { point, project, transform } from '../../rendering/modular/assembly';
import type { Signal } from '../../shared/types';
type Props = {
  signal: Signal;
  clear: boolean;
  aspect: string;
  yaw?: number;
  mirrored?: boolean;
  wingSide?: WingSide;
};
export function SemaphoreArtwork({
  signal,
  aspect,
  yaw = -Math.PI / 8,
  mirrored = false,
  wingSide = 1,
}: Props) {
  const target = semaphoreAspect(aspect);
  const polygons = semaphorePolygons(signal.arms ?? 2, target, yaw, wingSide);
  return (
    <g
      transform={`translate(82 143) scale(${mirrored ? -24 : 24} 24)`}
      data-testid="main-signal-art"
      data-arms={signal.arms ?? 2}
      data-wing-side={wingSide}
      data-mirrored={mirrored}
      data-aspect={target}
    >
      {polygons.map((p, i) => (
        <polygon
          key={i}
          points={p.points.join(' ')}
          fill={`#${p.color.toString(16).padStart(6, '0')}`}
          opacity={p.alpha}
        />
      ))}
      <SignalNumber id={signal.id} yaw={yaw} mirrored={mirrored} />
    </g>
  );
}
function SignalNumber({
  id,
  yaw,
  mirrored,
}: {
  id: string;
  yaw: number;
  mirrored: boolean;
}) {
  const p = project(transform(point(0, 0.285, 1.48), point(), yaw));
  return (
    <text
      x={mirrored ? -p.x : p.x}
      y={p.y}
      transform={mirrored ? 'scale(-1 1)' : undefined}
      fontSize="0.16"
      fontWeight="600"
      textAnchor="middle"
      dominantBaseline="central"
      fill="#292e28"
    >
      {id}
    </text>
  );
}
