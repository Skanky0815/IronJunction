import { Figure } from './Figure';

export function ClearanceMarkerFigure() {
  return (
    <Figure
      caption="Grenzzeichen · Grenze der Gleisfreiheit"
      viewBox="0 0 120 64"
      label="Rot-weißes Grenzzeichen"
    >
      <path d="M10 56H110" stroke="#7d7a68" strokeWidth="1" />
      <g data-testid="handbook-marker-clearance" data-view="front">
        <MarkerStripes />
        <rect
          x="24"
          y="33"
          width="72"
          height="20"
          fill="none"
          stroke="#675d4a"
          strokeWidth="0.7"
        />
      </g>
    </Figure>
  );
}

function MarkerStripes() {
  return [0, 1, 2, 3].map((i) => (
    <rect
      key={i}
      x={24 + i * 18}
      y="33"
      width="18"
      height="20"
      fill={i % 2 ? '#f9f3dd' : '#a14e3a'}
    />
  ));
}
