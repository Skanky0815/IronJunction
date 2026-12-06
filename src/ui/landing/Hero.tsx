import { ArrowDown } from 'lucide-react';
import scene from '../../rendering/assets/promotion/falkenried.webp';
import { PlayLink } from './links';

function HeroActions() {
  return (
    <div className="landing-hero-actions">
      <PlayLink />
      <span>
        Kostenlos spielen.
        <br />
        Direkt im Browser.
      </span>
    </div>
  );
}

function DevelopmentNotice() {
  return (
    <aside className="landing-development" aria-label="Entwicklungsstand">
      <strong>In Entwicklung · Spielbarer Prototyp</strong>
      <p>
        Funktionen und Bedienung werden weiterentwickelt. Fehler sind möglich;
        Spielstände können nach Updates inkompatibel sein.
      </p>
    </aside>
  );
}

function HeroCopy() {
  return (
    <div className="landing-hero-copy">
      <p className="landing-kicker">
        <span /> PREUSSEN · UM 1920
      </p>
      <h1>
        Eisenbahnbetrieb
        <br />
        in Preußen
        <br />
        <em>um 1920.</em>
      </h1>
      <p className="landing-lead">
        Übernimm Rangierdienst, Stellwerk und Betriebsplanung in Falkenried.
        Bediene Gleisanschlüsse und koordiniere Güter- und Personenzüge nach
        Fahrplan.
      </p>
      <DevelopmentNotice />
      <HeroActions />
      <a className="landing-discover" href="#spiel">
        Betriebsumfang ansehen
        <ArrowDown size={16} aria-hidden="true" />
      </a>
    </div>
  );
}

function Scene() {
  return (
    <figure className="landing-scene">
      <div className="landing-scene-image">
        <img
          src={scene}
          width="1200"
          height="630"
          fetchPriority="high"
          alt="Ein preußischer Personenzug und Güterwagen am Bahnhof Falkenried in der 3D-Spielwelt."
        />
      </div>
      <figcaption>
        <span>
          <b>Falkenried</b>Rangierdienst und Zugverkehr im Bahnhof.
        </span>
        <span className="landing-scene-note">
          AUFNAHME AUS DEM SPIEL
          <br />
          DREHBARE 3D-WELT
        </span>
      </figcaption>
      <span className="landing-scene-tag" aria-hidden="true">
        GLEIS 1 / FALKENRIED
      </span>
    </figure>
  );
}

export function Hero() {
  return (
    <section
      className="landing-hero landing-width"
      aria-label="Willkommen in Rail & Freight"
    >
      <HeroCopy />
      <Scene />
      <div className="landing-hero-foot">
        <span>HISTORISCHER EISENBAHNBETRIEB</span>
        <span>RANGIEREN · STELLWERK · FAHRPLAN</span>
        <span>SPIELBARER PROTOTYP</span>
      </div>
    </section>
  );
}
