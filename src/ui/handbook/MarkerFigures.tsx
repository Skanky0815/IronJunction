import { SwitchLanternFigures } from './SwitchLanternFigures';
import { ClearanceMarkerFigure } from './ClearanceMarkerFigure';
import { Figure, FigureRow } from './Figure';
import { MarkerArtwork } from './MarkerArtwork';
function Track() {
  return (
    <>
      <path d="M10 59H110" stroke="#7d7a68" strokeWidth="1" />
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
      <path d="M60 59V44" stroke="#655d49" strokeWidth="2" />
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
      <path d="M60 59V44" stroke="#655d49" strokeWidth="2" />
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
      <Track />
      <path d="M35 41V58M85 41V58M29 48H91" stroke="#4a3326" strokeWidth="5" />
      <MarkerArtwork kind="halt" />
    </Figure>
  );
}
export function MarkerFigures() {
  return (
    <>
      <FigureRow>
        <StopBoard />
        <ShuntLimit />
        <BufferStop />
        <ClearanceMarkerFigure />
      </FigureRow>
      <SwitchLanternFigures />
    </>
  );
}
