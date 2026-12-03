import { Figure, FigureRow } from './Figure';
import { MarkerArtwork } from './MarkerArtwork';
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
      <path d="M60 44V32" stroke="#655d49" strokeWidth="2" />
      <MarkerArtwork kind="stop" />
    </Figure>
  );
}
function ShuntLimit() {
  return (
    <Figure
      caption="Rangierhalttafel · Rangiergrenze"
      viewBox="0 0 120 64"
      label="Rangierhalttafel"
    >
      <Track />
      <path d="M60 44V32" stroke="#655d49" strokeWidth="2" />
      <MarkerArtwork kind="shuntLimit" />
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
      <MarkerArtwork kind="halt" x={68} width={50} />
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
