import { Figure, FigureRow } from './Figure';

function Track() {
  return (
    <>
      <path d="M4 44H116" stroke="#7d7a68" strokeWidth="2" />
      <path d="M4 52H116" stroke="#7d7a68" strokeWidth="2" />
    </>
  );
}

function StopBoard() {
  return (
    <Figure
      caption="Halttafel H · Zughalt am Bahnsteig"
      viewBox="0 0 120 64"
      label="Halttafel"
    >
      <Track />
      <path d="M60 36V22" stroke="#3d433a" strokeWidth="2" />
      <rect
        x="49"
        y="6"
        width="22"
        height="22"
        fill="#f7f4e6"
        stroke="#1f241f"
        strokeWidth="2"
      />
      <path
        d="M54 11V23M66 11V23M54 17H66"
        stroke="#1f241f"
        strokeWidth="2.5"
      />
    </Figure>
  );
}

function ShuntLimit() {
  return (
    <Figure
      caption="Rangierhalttafel Ra 10 · Rangiergrenze"
      viewBox="0 0 120 64"
      label="Rangierhalttafel"
    >
      <Track />
      <path d="M60 36V22" stroke="#3d433a" strokeWidth="2" />
      <rect
        x="49"
        y="6"
        width="22"
        height="22"
        fill="#f7f4e6"
        stroke="#1f241f"
        strokeWidth="2"
      />
      <path d="M52 19A8 8 0 0 1 68 19Z" fill="#1f241f" />
    </Figure>
  );
}

function BufferStop() {
  return (
    <Figure
      caption="Prellbock mit Haltscheibe Sh 2"
      viewBox="0 0 120 64"
      label="Prellbock"
    >
      <path d="M4 44H92M4 52H92" stroke="#7d7a68" strokeWidth="2" />
      <path d="M94 36V60" stroke="#4a3326" strokeWidth="7" />
      <rect x="84" y="10" width="20" height="20" fill="#f4f0dc" />
      <rect x="87" y="13" width="14" height="14" fill="#b23a2b" />
    </Figure>
  );
}

export function MarkerFigures() {
  return (
    <FigureRow>
      <StopBoard />
      <ShuntLimit />
      <BufferStop />
    </FigureRow>
  );
}
