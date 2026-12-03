import { Figure, FigureRow } from './Figure';

export function SwitchLanternFigures() {
  return (
    <FigureRow>
      <LanternFigure caption="Weichenlaterne · gerader Strang" />
      <LanternFigure
        caption="Weichenlaterne · Linksweiche im Abzweig"
        side={-1}
      />
      <LanternFigure
        caption="Weichenlaterne · Rechtsweiche im Abzweig"
        side={1}
      />
    </FigureRow>
  );
}
function LanternFigure({
  caption,
  side = 0,
}: {
  caption: string;
  side?: number;
}) {
  return (
    <Figure caption={caption} label={caption} viewBox="0 0 120 64">
      <path d="M60 49V59M10 60H110" stroke="#5c6e55" strokeWidth="2" />
      <LanternArtwork side={side} />
    </Figure>
  );
}

function LanternSymbol({ side }: { side: number }) {
  return side === 0 ? (
    <rect x="56" y="14" width="8" height="26" fill="#f7f0d7" />
  ) : (
    <path
      d={`M47 ${27 - side * 9}L73 ${27 + side * 9}M58 ${27 + side * 9}H73V${27 - side * 4}`}
      stroke="#f7f0d7"
      strokeWidth="4.5"
      strokeLinejoin="round"
      fill="none"
    />
  );
}

function LanternArtwork({ side }: { side: number }) {
  return (
    <g
      data-testid="handbook-switch-lantern"
      data-view="front"
      data-position={side === 0 ? 'straight' : side < 0 ? 'left' : 'right'}
    >
      <rect
        x="40"
        y="7"
        width="40"
        height="40"
        rx="2.5"
        fill="#2d4233"
        stroke="#899277"
        strokeWidth="1.5"
      />
      <LanternSymbol side={side} />
    </g>
  );
}
