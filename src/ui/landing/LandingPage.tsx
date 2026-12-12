import { useEffect } from 'react';
import { BrandPlaque } from '../common/BrandPlaque';
import { Hero } from './Hero';
import { Features } from './Features';
import { Signals } from './Signals';
import { Scenes } from './Scenes';
import { Fleet } from './Fleet';
import { RailwayMap } from './RailwayMap';
import { RadioFeature, EconomyFeature } from './Operations';
import { People } from './People';

import { PlayLink } from './links';
import { Footer, Header } from './SiteLayout';

function Invitation() {
  return (
    <section className="landing-invitation" aria-labelledby="invitation-title">
      <div className="landing-width">
        <BrandPlaque />
        <div>
          <p className="landing-kicker">FALKENRIED · SPIELBARER PROTOTYP</p>
          <h2 id="invitation-title">Deine Schicht beginnt.</h2>
          <p>
            Übernimm die Rangierlok oder stell die Einfahrt für den nächsten
            Zug.
          </p>
        </div>
        <div className="landing-start">
          <PlayLink />
          <small>Kostenlos im Browser · Ohne Konto</small>
        </div>
      </div>
    </section>
  );
}

function useSectionAnchor() {
  useEffect(() => {
    const id = location.hash.slice(1);
    if (
      [
        'inhalt',
        'spiel',
        'betriebsfunk',
        'warenverkehr',
        'bahnverwaltungen',
        'fuhrpark',
        'signale',
        'einblicke',
      ].includes(id)
    )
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
        <RailwayMap />
        <Fleet />
        <People />
        <Scenes />
        <Invitation />
      </main>
      <Footer />
    </div>
  );
}
