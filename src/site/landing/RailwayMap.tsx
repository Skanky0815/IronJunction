import { AlbrechtQuote } from './AlbrechtQuote';
import { useEffect, useState } from 'react';
import { markCanvas } from '../../rendering/lettering/ownership/marks';
import { availability, regions, type Region } from './railway-regions';
import borders from '../../shared/germany-1920.json';

type Selection = {
  current: Region;
  selected: Region;
  preview: (region: Region | null) => void;
  select: (region: Region) => void;
};

function useMapSelection(): Selection {
  const [selected, setSelected] = useState(regions[0]);
  const [hovered, preview] = useState<Region | null>(null);
  function select(region: Region) {
    setSelected(region);
    preview(null);
  }
  return { selected, current: hovered ?? selected, preview, select };
}

function regionEvents(region: Region, { preview, select }: Selection) {
  return {
    onPointerEnter(event: React.PointerEvent) {
      if (event.pointerType === 'mouse') preview(region);
    },
    onPointerLeave: () => preview(null),
    onClick: () => select(region),
  };
}

function Badge({ region }: { region: Region }) {
  const [src, setSrc] = useState('');
  useEffect(() => {
    if (region.mark && typeof Path2D !== 'undefined')
      setSrc(markCanvas(region.mark).toDataURL());
    else setSrc('');
  }, [region]);
  return (
    <>
      <circle r="27" fill="#25261f" stroke="#674727" strokeWidth="2" />
      <circle r="24" fill="none" stroke="#d6b66f" />
      {src ? (
        <image x="-20" y="-20" width="40" height="40" href={src} />
      ) : (
        <text y="4" fill="#f3db9f" fontSize="12">
          {region.initials}
        </text>
      )}
    </>
  );
}

function Territory({ region }: { region: Region }) {
  return (
    <>
      {borders[region.id].map((d, i) => (
        <path key={i} d={d} />
      ))}
      {region.id === 'preussen' && (
        <path d={borders.hessen[0]} fill="#91b5c8" strokeDasharray="3 2" />
      )}
    </>
  );
}

function Marker({ region }: { region: Region }) {
  const [x, y] = region.badge;
  const [px, py] = region.point;
  return (
    <>
      {x !== px && (
        <g stroke="#493520">
          <path d={`M${px} ${py}L${x} ${y}`} />
          <circle cx={px} cy={py} r="3" fill="#493520" />
        </g>
      )}
      <g transform={`translate(${x} ${y})`}>
        <g className="atlas-badge">
          <Badge region={region} />
        </g>
        <text className="atlas-name" y="46">
          {region.id === 'preussen' ? region.initials : region.name}
        </text>
        {region.playable && (
          <text className="atlas-playable" y="63">
            PREUSSEN · SPIELBAR
          </text>
        )}
      </g>
    </>
  );
}

function Compass() {
  return (
    <g transform="translate(553 455)" fill="#6a5132">
      <text y="-52">N</text>
      <circle r="32" fill="none" stroke="currentColor" />
      <circle r="28" fill="none" stroke="currentColor" />
      {[0, 90, 180, 270].map((angle) => (
        <g transform={`rotate(${angle})`} key={angle}>
          <path d="M0 -46L7 -7L0 0L-7 -7Z" stroke="currentColor" />
          <path d="M0 -43L6 -7L0 0Z" fill="#e8dfc8" />
        </g>
      ))}
      <circle r="4" />
    </g>
  );
}

function MapLayer(props: Selection & { markers?: boolean }) {
  const { current, markers } = props;
  const Layer = markers ? Marker : Territory;
  return (
    <g className={markers ? 'atlas-markers' : 'atlas-land'}>
      {regions.map((region) => (
        <g
          key={region.id}
          fill={region.color}
          data-region={region.id}
          data-active={current === region}
          {...regionEvents(region, props)}
        >
          <Layer region={region} />
        </g>
      ))}
    </g>
  );
}

function Chart(selection: Selection) {
  return (
    <svg className="atlas-chart" viewBox="-58 0 720 580" aria-hidden="true">
      <Compass />
      <text className="atlas-sea" x="30" y="42">
        Nordsee
      </text>
      <text className="atlas-sea" x="402" y="62">
        Ostsee
      </text>
      <g className="atlas-land" fill="#d3c7ac">
        {borders.other.map((d, i) => (
          <path d={d} key={i} />
        ))}
      </g>
      <MapLayer {...selection} />
      <MapLayer {...selection} markers />
      <text className="atlas-hesse" x="121" y="369">
        Hessen
      </text>
    </svg>
  );
}

function RecordPanel({ current }: Pick<Selection, 'current'>) {
  return (
    <div className="atlas-record" aria-live="polite" aria-atomic="true">
      <svg viewBox="-30 -30 60 60" aria-hidden="true">
        <Badge key={current.id} region={current} />
      </svg>
      <p className="landing-kicker">
        {current.name} · {availability(current)}
      </p>
      <h3>
        <span>{current.initials}</span>
        {current.administration}
      </h3>
      <p>{current.description}</p>
      <AlbrechtQuote>{current.remark}</AlbrechtQuote>
      {current.playable && <a href="#spiel">Bahnhof wählen →</a>}
    </div>
  );
}

function Register(selection: Selection) {
  return (
    <div
      className="atlas-register"
      role="group"
      aria-label="Bahnverwaltung auswählen"
    >
      {regions.map((region) => (
        <button
          key={region.id}
          type="button"
          aria-pressed={selection.selected === region}
          data-active={selection.current === region}
          onFocus={() => selection.select(region)}
          {...regionEvents(region, selection)}
        >
          {region.playable && region.initials + ' · '}
          {region.name}
          <small>{region.playable ? 'Spielbar' : 'Ausblick'}</small>
        </button>
      ))}
    </div>
  );
}

function SourceNote() {
  return (
    <figcaption>
      Schematische Nachkriegskarte. Die Ländergrenzen zeigen nur die
      geografische Lage der Verwaltungen.
      <br />
      Kartengrundlage:{' '}
      <a href="https://commons.wikimedia.org/wiki/File:Weimar_Republic_states_and_provinces.svg">
        Shadowxfox und Master Uegly
      </a>{' '}
      · Bearbeitung unter{' '}
      <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>
    </figcaption>
  );
}

function AtlasHeading() {
  return (
    <>
      <p className="landing-kicker">EINE ANDERE EISENBAHNGESCHICHTE</p>
      <h2 id="atlas-title">Die Länderbahnen um 1920</h2>
      <p className="atlas-story">
        Was wäre, wenn die Länderbahnen nach dem Ersten Weltkrieg eigenständig
        geblieben wären? In Dampf und Eisen fahren sie unter ihren alten Namen
        weiter. So rangierst du mit einer preußischen T 3 auch Wagen aus Bayern
        und Sachsen. Fahrzeuge, Signale und Betriebsabläufe folgen historischen
        Vorbildern.
      </p>
    </>
  );
}

export function RailwayMap() {
  const selection = useMapSelection();
  return (
    <section
      className="landing-atlas landing-width"
      id="bahnverwaltungen"
      aria-labelledby="atlas-title"
    >
      <AtlasHeading />
      <div className="atlas-sheet">
        <figure>
          <Chart {...selection} />
          <SourceNote />
        </figure>
        <div className="atlas-index">
          <RecordPanel current={selection.current} />
          <Register {...selection} />
        </div>
      </div>
    </section>
  );
}
