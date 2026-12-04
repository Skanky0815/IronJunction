import { useMemo } from 'react';
import { distantPolygons } from '../../rendering/distant-signal-projection';

type Props = { clear: boolean; yaw?: number };
export function DistantSignalArtwork({ clear, yaw = -Math.PI / 8 }: Props) {
  return (
    <g
      transform="translate(82 143) scale(44)"
      data-testid="distant-signal-art"
      data-aspect={clear ? 'proceed' : 'halt'}
      data-yaw={yaw.toFixed(3)}
    >
      <Polygons clear={clear} yaw={yaw} />
    </g>
  );
}
function Polygons({ clear, yaw }: { clear: boolean; yaw: number }) {
  const polygons = useMemo(() => distantPolygons(clear, yaw), [clear, yaw]);
  return (
    <>
      {polygons.map((p, i) => (
        <polygon
          key={i}
          points={p.points.join(' ')}
          fill={`#${p.color.toString(16).padStart(6, '0')}`}
          opacity={p.alpha}
        />
      ))}
    </>
  );
}
