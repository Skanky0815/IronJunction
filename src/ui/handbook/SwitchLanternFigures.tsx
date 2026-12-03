import { Figure, FigureRow } from './Figure';
import { switchLanternFront } from '../../rendering/switch-lantern-front';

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
      <LanternFigure
        caption="Weichenlaterne · Abzweig vom Herzstück"
        side={1}
        rear
      />
    </FigureRow>
  );
}
function LanternFigure({
  caption,
  side = 0,
  rear = false,
}: {
  caption: string;
  side?: -1 | 0 | 1;
  rear?: boolean;
}) {
  const polygons = switchLanternFront(side === -1 ? -1 : 1, side !== 0, rear);
  return (
    <Figure caption={caption} label={caption} viewBox="0 0 120 90">
      <g
        transform="translate(60 80) scale(90)"
        data-testid="handbook-switch-lantern"
        data-view="front"
        data-position={lanternPosition(side, rear)}
      >
        {polygons.map((p, i) => (
          <polygon
            key={i}
            points={p.points.join(' ')}
            fill={`#${p.color.toString(16).padStart(6, '0')}`}
          />
        ))}
      </g>
    </Figure>
  );
}

function lanternPosition(side: number, rear: boolean) {
  return rear ? 'rear' : side === 0 ? 'straight' : side < 0 ? 'left' : 'right';
}
