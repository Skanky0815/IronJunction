import { Figure } from './Figure';
import { clearanceMarkerFront } from '../../rendering/clearance-marker-front';

export function ClearanceMarkerFigure() {
  const polygons = clearanceMarkerFront();
  return (
    <Figure
      caption="Grenzzeichen · Grenze der Gleisfreiheit"
      viewBox="0 0 120 90"
      label="Rot-weißes Grenzzeichen"
    >
      <g
        transform="translate(60 78) scale(190)"
        data-testid="handbook-marker-clearance"
        data-view="front"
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
