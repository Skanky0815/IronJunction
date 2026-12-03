import { useMemo } from 'react';
import { switchLanternFront } from '../rendering/switch-lantern-front';

type LanternProps = { reversed: boolean; side: 1 | -1 };

export function WeichenLantern({ reversed, side }: LanternProps) {
  const polygons = useMemo(
    () => switchLanternFront(side, reversed),
    [side, reversed],
  );
  return (
    <svg
      className="lantern-preview"
      viewBox="0 0 120 105"
      role="img"
      aria-label={
        reversed
          ? 'Weichenlaterne: Signal 13 · Abzweig'
          : 'Weichenlaterne: Signal 12 · gerader Strang'
      }
    >
      <g transform="translate(60 94) scale(110)">
        {polygons.map((p, i) => (
          <polygon
            key={i}
            points={p.points.join(' ')}
            fill={`#${p.color.toString(16).padStart(6, '0')}`}
          />
        ))}
      </g>
    </svg>
  );
}
