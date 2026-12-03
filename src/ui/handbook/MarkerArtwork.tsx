import { boardOutline, BOARD_SPECS } from '../../rendering/static-board-model';
import type { BoardKind } from '../../rendering/static-board-model';

type Props = { kind: BoardKind; x?: number; width?: number };
export function MarkerArtwork({ kind, x = 35, width = 50 }: Props) {
  const spec = BOARD_SPECS[kind],
    center = x + width / 2;
  const scale = Math.min((width - 4) / spec.width, 40 / spec.height);
  const outline = boardOutline(kind)
    .map((p) => `${center + p.x * scale},${4 + (spec.top - p.z) * scale}`)
    .join(' ');
  return (
    <g data-testid={`handbook-marker-${kind}`} data-view="front">
      <polygon
        points={outline}
        fill="#f0ecdf"
        stroke="#51534a"
        strokeWidth="1"
      />
      <MarkerSymbol kind={kind} center={center} scale={scale} />
    </g>
  );
}
type SymbolProps = { kind: BoardKind; center: number; scale: number };
function MarkerSymbol(p: SymbolProps) {
  if (p.kind === 'halt')
    return <HaltSymbol center={p.center} scale={p.scale} />;
  if (p.kind === 'stop')
    return (
      <text
        x={p.center}
        y="37"
        textAnchor="middle"
        fill="#222c26"
        fontFamily="Arial, sans-serif"
        fontSize="34"
        fontWeight="700"
      >
        H
      </text>
    );
  return <ShuntSymbol center={p.center} />;
}
function HaltSymbol({ center, scale }: Omit<SymbolProps, 'kind'>) {
  const spec = BOARD_SPECS.halt;
  return (
    <rect
      x={center - (spec.width / 2 - 0.035) * scale}
      y={4 + 0.035 * scale}
      width={(spec.width - 0.07) * scale}
      height={(spec.height - 0.07) * scale}
      fill="#a53b2c"
    />
  );
}
function ShuntSymbol({ center }: { center: number }) {
  return (
    <g
      fill="#26312a"
      textAnchor="middle"
      fontFamily="Arial, sans-serif"
      fontWeight="700"
    >
      <text x={center} y="22" fontSize="10">
        HALT
      </text>
      <text x={center} y="30" fontSize="5">
        FÜR
      </text>
      <text
        x={center}
        y="37"
        fontSize="3.6"
        textLength="24"
        lengthAdjust="spacingAndGlyphs"
      >
        RANGIERFAHRTEN
      </text>
    </g>
  );
}
