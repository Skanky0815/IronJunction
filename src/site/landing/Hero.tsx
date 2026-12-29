import scene from '../../rendering/assets/promotion/falkenried.webp';
import { AlbrechtQuote, TutorialLink } from './AlbrechtQuote';
import { BrandPlaque } from '../../ui/common/BrandPlaque';
import { SAVE_VERSION } from '../../shared/save-version';
import { APP_VERSION, PlayLink } from './links';

function DevelopmentNotice() {
  return (
    <aside className="landing-development" aria-label="Entwicklungsstand">
      <span>Kostenlos im Browser · Ohne Konto</span>
      <strong>In Entwicklung · Spielbarer Prototyp</strong>
      <span>
        Ältere Spielstände lassen sich nach einem Formatwechsel nicht mehr
        laden. {!APP_VERSION && <>Vorschau · Spielstandformat {SAVE_VERSION}</>}
      </span>
    </aside>
  );
}

export function Hero() {
  return (
    <section className="landing-hero" aria-labelledby="landing-title">
      <div className="landing-panorama">
        <img
          src={scene}
          alt="Personenzug am Bahnsteig von Falkenried im Morgenlicht."
          fetchPriority="high"
          width="1200"
          height="630"
        />
        <h1 id="landing-title">
          <BrandPlaque />
          <span>Eisenbahnbetrieb in Deutschland um 1920</span>
        </h1>
        <AlbrechtQuote>
          Guten Morgen. Sie übernehmen heute den Bahnhof. Ich zeige Ihnen,
          worauf es ankommt.
        </AlbrechtQuote>
        <div className="landing-hero-actions">
          <PlayLink />
          <TutorialLink />
        </div>
      </div>
      <DevelopmentNotice />
    </section>
  );
}
