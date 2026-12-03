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
  mirrored?: boolean;
};
export function GroundSignalArtwork({
  clear,
  variant = 'mast',
  signal,
  mirrored,
}: Props) {
  const kind = signal ? groundSignalVariant(signal) : variant;
  return (
    <GroundView
      variant={kind}
      clear={clear}
      mirrored={mirrored ?? signal?.position.direction === 1}
      id={signal?.id ?? 'Hs'}
    />
  );
}
type ViewProps = {
  variant: GroundSignalVariant;
  clear: boolean;
  mirrored: boolean;
  id: string;
};
function GroundView({ variant, clear, mirrored, id }: ViewProps) {
  const scale = variant === 'low' ? 125 : 45;
  const polygons = groundSignalPolygons(
    variant,
    clear ? Math.PI / 4 : 0,
    -Math.PI / 8,
    mirrored,
  );
  return (
    <g
      transform={`translate(82 143) scale(${mirrored ? -scale : scale} ${scale})`}
      data-testid={`ground-art-${variant}`}
      data-mirrored={mirrored}
    >
      <SignalPolygons polygons={polygons} />
      <SignalNumber variant={variant} mirrored={mirrored} id={id} />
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
function SignalNumber({ variant, mirrored, id }: Omit<ViewProps, 'clear'>) {
  const number = groundSignalNumberAnchor(variant, -Math.PI / 8);
  return (
    <text
      x={mirrored ? -number.x : number.x}
      y={number.y}
      transform={mirrored ? 'scale(-1 1)' : undefined}
      fontSize="0.09"
      textAnchor="middle"
      dominantBaseline="central"
      fill="#273128"
    >
      {id}
    </text>
  );
}
