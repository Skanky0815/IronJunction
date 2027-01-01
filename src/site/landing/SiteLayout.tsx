import { APP_VERSION, PlayLink, REPOSITORY } from './links';

export function Header({ home = '' }: { home?: string }) {
  return (
    <header className="landing-header">
      <nav className="landing-width" aria-label="Seitennavigation">
        <a className="landing-nav-link" href={`${home}#spiel`}>
          Das Spiel
        </a>
        <a className="landing-nav-link" href={`${home}#region`}>
          Region
        </a>
        <a className="landing-nav-link" href={`${home}#betriebstag`}>
          Betriebstag
        </a>
        <a className="landing-nav-link" href={`${home}#bahnverwaltungen`}>
          Länderbahnen
        </a>
        <a className="landing-nav-link" href={`${home}#fuhrpark`}>
          Fuhrpark
        </a>
        <a className="landing-nav-link" href={`${home}#personal`}>
          Personal
        </a>
        <a className="landing-nav-link" href={`${home}#einblicke`}>
          Einblicke
        </a>
        <PlayLink compact />
      </nav>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="landing-footer landing-width">
      <span>
        Dampf und Eisen{' '}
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
