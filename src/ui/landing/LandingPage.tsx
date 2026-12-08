import { useEffect } from 'react';
import { TrainFront } from 'lucide-react';
import { Hero } from './Hero';
import { Features } from './Features';
import { Signals } from './Signals';
import { Scenes } from './Scenes';
import { Fleet } from './Fleet';
import { RadioFeature, EconomyFeature } from './Operations';
import { People } from './People';

import { APP_VERSION, PlayLink, REPOSITORY } from './links';

function Header() {
  return (
    <header className="landing-header landing-width">
      <a
        className="landing-brand"
        href="./"
        aria-label="Rail & Freight Startseite"
      >
        <TrainFront size={27} strokeWidth={1.5} aria-hidden="true" />
        <span>
          RAIL <i>&</i> FREIGHT<small>EISENBAHNBETRIEB UM 1920</small>
        </span>
      </a>
      <nav aria-label="Seitennavigation">
        <a className="landing-nav-link" href="#spiel">
          Das Spiel
        </a>
        <a className="landing-nav-link" href="#fuhrpark">
          Fuhrpark
        </a>
        <a className="landing-nav-link" href="#einblicke">
          Einblicke
        </a>
        <PlayLink compact />
      </nav>
    </header>
  );
}

function Invitation() {
  return (
    <section className="landing-invitation" aria-labelledby="invitation-title">
      <div className="landing-width">
        <p className="landing-kicker">SPIELBARE ENTWICKLUNGSVERSION</p>
        <h2 id="invitation-title">Übernimm den Betrieb in Falkenried.</h2>
        <p>
          Erkunde den aktuellen Entwicklungsstand und erprobe die
          Betriebsabläufe.
        </p>
        <PlayLink />
        <small>Kostenlos im Browser · Ohne Download · Ohne Konto</small>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="landing-footer landing-width">
      <span>
        RAIL & FREIGHT{' '}
        <small>Eine unabhängige Eisenbahnsimulation in Entwicklung.</small>
      </span>
      <nav aria-label="Weitere Links">
        <a href={REPOSITORY}>Quellcode auf GitHub</a>
        <a href="./impressum.html">Impressum</a>
        <a href="./datenschutz.html">Datenschutz</a>
        {APP_VERSION && (
          <a href={`${REPOSITORY}/releases/tag/v${APP_VERSION}`}>
            Version {APP_VERSION}
          </a>
        )}
      </nav>
    </footer>
  );
}

function useSectionAnchor() {
  useEffect(() => {
    const id = location.hash.slice(1);
    if (['inhalt', 'spiel', 'fuhrpark', 'signale', 'einblicke'].includes(id))
      document.getElementById(id)?.scrollIntoView();
  }, []);
}

export function LandingPage() {
  useSectionAnchor();
  return (
    <div className="landing">
      <a className="landing-skip" href="#inhalt">
        Zum Inhalt
      </a>
      <Header />
      <main id="inhalt">
        <Hero />
        <Features />
        <Signals />
        <RadioFeature />
        <EconomyFeature />
        <People />
        <Fleet />
        <Scenes />
        <Invitation />
      </main>
      <Footer />
    </div>
  );
}
