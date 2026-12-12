import { signalDesignation } from '../../shared/signal-labels';
import {
  groundSignalPolygons,
  groundSignalVariant,
  groundSignalNumberAnchor,
} from '../../rendering/ground-signal-model';
import type { GroundSignalVariant } from '../../rendering/ground-signal-model';
import type { Signal } from '../../shared/types';
type Props = {
  clear: boolean;
  variant?: GroundSignalVariant;
  signal?: Signal;
  yaw?: number;
};
export function GroundSignalArtwork({
  clear,
  variant = 'mast',
  signal,
  yaw = -Math.PI / 8,
}: Props) {
  const kind = signal ? groundSignalVariant(signal) : variant;
  return (
    <GroundView
      variant={kind}
      clear={clear}
      yaw={yaw}
      id={signal ? signalDesignation(signal) : 'Hs'}
    />
  );
}
type ViewProps = {
  variant: GroundSignalVariant;
  clear: boolean;
  yaw: number;
  id: string;
};
function GroundView({ variant, clear, yaw, id }: ViewProps) {
  const scale = variant === 'low' ? 125 : 45;
  const polygons = groundSignalPolygons(variant, clear ? Math.PI / 4 : 0, yaw);
  return (
    <g
      transform={`translate(82 143) scale(${scale})`}
      data-testid={`ground-art-${variant}`}
      data-yaw={yaw.toFixed(3)}
    >
      <SignalPolygons polygons={polygons} />
      <SignalNumber variant={variant} yaw={yaw} id={id} />
    </g>
  );
}
function SignalPolygons({
  polygons,
}: {
  polygons: ReturnType<typeof groundSignalPolygons>;
}) {
  return (
    <>
      {polygons.map((p, i) => (
        <polygon
          key={i}
          points={p.points.join(' ')}
          opacity={p.alpha ?? 1}
          fill={`#${p.color.toString(16).padStart(6, '0')}`}
        />
      ))}
    </>
  );
}
function SignalNumber({ variant, yaw, id }: Omit<ViewProps, 'clear'>) {
  const number = groundSignalNumberAnchor(variant, yaw);
  return (
    <text
      x={number.x}
      y={number.y}
      fontSize="0.09"
      textAnchor="middle"
      dominantBaseline="central"
      fill="#273128"
    >
      {id}
    </text>
  );
}
