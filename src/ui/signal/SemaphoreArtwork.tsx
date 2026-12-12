import { semaphoreAspect } from '../../rendering/semaphore-model';
import { semaphorePolygons } from '../../rendering/semaphore-projection';
import { project } from '../../rendering/modular/assembly';
import { mastDesignation, mastPlate } from '../../rendering/signal-plates';
import type { Signal } from '../../shared/types';
type Props = {
  signal: Signal;
  clear: boolean;
  aspect: string;
  yaw?: number;
};
export function SemaphoreArtwork({
  signal,
  aspect,
  yaw = -Math.PI / 8,
}: Props) {
  const target = semaphoreAspect(aspect);
  const id = mastDesignation(signal);
  const polygons = semaphorePolygons(signal.arms ?? 2, target, yaw, id);
  return (
    <g
      transform="translate(82 143) scale(24)"
      data-testid="main-signal-art"
      data-arms={signal.arms ?? 2}
      data-yaw={yaw.toFixed(3)}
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
      {id && <SignalNumber id={id} yaw={yaw} />}
    </g>
  );
}
function SignalNumber({ id, yaw }: { id: string; yaw: number }) {
  const p = project(mastPlate(id, false, yaw).spec.anchor);
  return (
    <text
      x={p.x}
      y={p.y}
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
