import type { KeyboardEvent, ReactNode, SVGProps } from 'react';
import type { Railway } from '../../shared/railways';
import { RailwayEmblem } from '../common/RailwayEmblem';
import { useMapCamera, type Fit } from './use-map-camera';

export function MapButton(
  props: { label: string; onPick: () => void } & SVGProps<SVGGElement>,
) {
  const { label, onPick, className = '', ...rest } = props;
  return (
    <g
      role="button"
      tabIndex={0}
      aria-label={label}
      className={`map-button ${className}`}
      onClick={onPick}
      onKeyDown={(e: KeyboardEvent) => {
        if (e.key !== 'Enter' && e.key !== ' ') return;
        e.preventDefault();
        onPick();
      }}
      {...rest}
    />
  );
}

export function Crest(props: {
  railway: Railway;
  x: number;
  y: number;
  size: number;
}) {
  const { railway, x, y, size } = props;
  const corner = `${x - size / 2} ${y - size / 2}`;
  return (
    <g
      className="map-crest"
      transform={`translate(${corner}) scale(${size / 40})`}
      aria-hidden="true"
    >
      <RailwayEmblem region={railway} size={40} />
    </g>
  );
}

function Zoom(props: { zoom: (by: number) => void; reset: () => void }) {
  return (
    <div className="line-map-zoom" role="group" aria-label="Kartengröße">
      <button
        className="secondary"
        aria-label="Verkleinern"
        onClick={() => props.zoom(0.8)}
      >
        −
      </button>
      <button
        className="secondary"
        aria-label="Vergrößern"
        onClick={() => props.zoom(1.25)}
      >
        +
      </button>
      <button className="secondary" onClick={props.reset}>
        Ganze Karte
      </button>
    </div>
  );
}

export function MapFrame(props: {
  fit: Fit;
  label: string;
  title?: ReactNode;
  children: ReactNode;
}) {
  const { frame, transform, zoom, reset, handlers } = useMapCamera(props.fit);
  return (
    <div className="line-map">
      <svg ref={frame} role="group" aria-label={props.label} {...handlers}>
        <g transform={transform}>{props.children}</g>
      </svg>
      {props.title}
      <Zoom zoom={zoom} reset={reset} />
    </div>
  );
}
