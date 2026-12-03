import { useMemo } from 'react';
import { handbookSignalPolygons } from '../../rendering/handbook-signal-model';
import type { HandbookSignal } from '../../rendering/handbook-signal-model';

export function FrontSignalArtwork(s: HandbookSignal) {
  const { kind, arms, aspect, clear, variant } = s;
  const polygons = useMemo(
    () => handbookSignalPolygons({ kind, arms, aspect, clear, variant }),
    [kind, arms, aspect, clear, variant],
  );
  return (
    <g
      transform={`translate(82 143) scale(${frontScale(s)})`}
      data-testid={frontTestId(s)}
      data-view="front"
      data-arms={arms}
      data-mirrored="false"
      data-aspect={aspect ?? (clear ? 'proceed' : 'halt')}
    >
      <ArtworkPolygons polygons={polygons} />
    </g>
  );
}
function frontScale(s: HandbookSignal) {
  if (s.kind === 'semaphore') return 13;
  if (s.kind === 'distant') return 26;
  return s.variant === 'low' ? 94 : 25;
}
function frontTestId(s: HandbookSignal) {
  if (s.kind === 'semaphore') return 'main-signal-art';
  if (s.kind === 'distant') return 'distant-signal-art';
  return `ground-art-${s.variant}`;
}
function ArtworkPolygons({
  polygons,
}: {
  polygons: ReturnType<typeof handbookSignalPolygons>;
}) {
  return (
    <>
      {polygons.map((p, i) => (
        <polygon
          key={i}
          points={p.points.join(' ')}
          fill={`#${p.color.toString(16).padStart(6, '0')}`}
          opacity={p.alpha ?? 1}
        />
      ))}
    </>
  );
}
