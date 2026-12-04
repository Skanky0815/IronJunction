const SPOKES = Array.from({ length: 10 }, (_, i) => (i * 360) / 10);

function Wheel() {
  return (
    <svg
      className="map-loading-wheel"
      viewBox="-50 -50 100 100"
      aria-hidden="true"
    >
      <circle r="44" className="rim" />
      <circle r="38" className="tread" />
      {SPOKES.map((angle) => (
        <line
          key={angle}
          x1="0"
          y1="-9"
          x2="0"
          y2="-37"
          transform={`rotate(${angle})`}
        />
      ))}
      <circle r="10" className="hub" />
      <circle r="3.5" className="axle" />
    </svg>
  );
}

export function MapLoading() {
  return (
    <div
      className="map-loading"
      role="status"
      aria-live="polite"
      data-testid="map-loading"
    >
      <Wheel />
      <p className="map-loading-title">Karte wird aufgebaut</p>
      <p className="map-loading-detail">
        Gleise, Signale und Gebäude werden gezeichnet
      </p>
      <span className="map-loading-bar" />
    </div>
  );
}
