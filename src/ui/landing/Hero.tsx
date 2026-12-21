import scene from '../../rendering/assets/promotion/falkenried.webp';
import { BrandPlaque } from '../common/BrandPlaque';
import { PlayLink } from './links';

function DevelopmentNotice() {
  return (
    <aside className="landing-development" aria-label="Entwicklungsstand">
      <strong>In Entwicklung · Spielbarer Prototyp</strong>
      <span>
        Fehler sind möglich. Spielstände können nach Updates inkompatibel sein.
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
          width="1200"
          height="630"
          fetchPriority="high"
          alt="Personenzug am Bahnsteig vor dem Empfangsgebäude von Falkenried im Morgenlicht."
        />
        <h1 id="landing-title">
          <BrandPlaque />
          <span>Eisenbahnbetrieb in Deutschland um 1920</span>
        </h1>
        <div className="landing-hero-actions">
          <PlayLink />
          <span>Kostenlos im Browser · Ohne Konto</span>
        </div>
      </div>
      <DevelopmentNotice />
    </section>
  );
}
