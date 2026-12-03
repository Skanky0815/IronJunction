import { useState } from 'react';
type Kind = 'stop' | 'shuntLimit' | 'halt';
const artwork = {
  stop: new URL(
    '../../rendering/assets/handbook/stop-detail.webp?no-inline',
    import.meta.url,
  ).href,
  shuntLimit: new URL(
    '../../rendering/assets/handbook/shuntLimit-detail.webp?no-inline',
    import.meta.url,
  ).href,
  halt: new URL(
    '../../rendering/assets/handbook/halt-detail.webp?no-inline',
    import.meta.url,
  ).href,
};
export function MarkerArtwork({
  kind,
  x = 35,
  width = 50,
}: {
  kind: Kind;
  x?: number;
  width?: number;
}) {
  const [failed, setFailed] = useState(false);
  return failed ? (
    <Fallback kind={kind} x={x} width={width} />
  ) : (
    <image
      href={artwork[kind]}
      x={x}
      y="2"
      width={width}
      height="38"
      preserveAspectRatio="xMidYMid meet"
      data-testid={`handbook-marker-${kind}`}
      onError={() => setFailed(true)}
    />
  );
}
type FallbackProps = { kind: Kind; x: number; width: number };
function Fallback({ kind, x, width }: FallbackProps) {
  const center = x + width / 2;
  if (kind === 'halt') return <HaltFallback x={x} width={width} />;
  return (
    <g data-testid="handbook-marker-fallback">
      <rect
        x={center - 12}
        y="4"
        width="24"
        height="30"
        rx={kind === 'shuntLimit' ? 10 : 0}
        fill="#f0ecdf"
        stroke="#51534a"
        strokeWidth="1"
      />
      <FallbackText kind={kind} center={center} />
    </g>
  );
}
function HaltFallback({ x, width }: Pick<FallbackProps, 'x' | 'width'>) {
  return (
    <rect
      x={x + 5}
      y="8"
      width={width - 10}
      height="22"
      fill="#a53b2c"
      stroke="#f0ecdf"
      strokeWidth="3"
      data-testid="handbook-marker-fallback"
    />
  );
}
function FallbackText({ kind, center }: { kind: Kind; center: number }) {
  return (
    <text
      x={center}
      y={kind === 'stop' ? 27 : 22}
      textAnchor="middle"
      fill="#222c26"
      fontFamily="Arial, sans-serif"
      fontSize={kind === 'stop' ? 24 : 7}
      fontWeight="700"
    >
      {kind === 'stop' ? 'H' : 'HALT'}
    </text>
  );
}
