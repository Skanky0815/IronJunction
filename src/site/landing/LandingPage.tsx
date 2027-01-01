import { AlbrechtQuote, TutorialLink } from './AlbrechtQuote';
import { useEffect } from 'react';
import { BrandPlaque } from '../../ui/common/BrandPlaque';
import { ShiftStart, Depot, Rescue, Evening } from './Shift';
import { Hero } from './Hero';
import { Features } from './Features';
import { Region } from './region/Region';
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
          <p className="landing-kicker">SPIELBARER PROTOTYP</p>
          <h2 id="invitation-title">Deine Schicht beginnt.</h2>
          <AlbrechtQuote>
            In Kleinwalde muss die Lok ans andere Zugende. Wenn Sie möchten,
            gehen wir das zusammen durch.
          </AlbrechtQuote>
        </div>
        <div className="landing-start">
          <PlayLink />
          <TutorialLink />
        </div>
      </div>
    </section>
  );
}

function useSectionAnchor() {
  useEffect(() => {
    const id =
      location.hash === '#betriebsfunk' ? 'meldungen' : location.hash.slice(1);
    if (
      [
        'inhalt',
        'spiel',
        'region',
        'betriebstag',
        'fuehrerstand',
        'signale',
        'meldungen',
        'warenverkehr',
        'lokdienst',
        'bergung',
        'abend',
        'bahnverwaltungen',
        'fuhrpark',
        'personal',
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
        <Region />
        <ShiftStart />
        <Signals />
        <RadioFeature />
        <EconomyFeature />
        <Depot />
        <Rescue />
        <Evening />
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
