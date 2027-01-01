import { Section } from './Figure';
import {
  trackAreaCss,
  type TrackAreaKind,
} from '../../rendering/track-area-colors';

const AREAS: [TrackAreaKind, string, string][] = [
  [
    'connection',
    'Anschluss',
    'Stelle den Wagen vollständig in die Ladezone seines Auftrags. Prüfe bei mehreren Ladestellen am selben Gleis, wo die Markierung beginnt und endet.',
  ],
  [
    'operation',
    'Ausziehgleise',
    'Blau markiert den Bereich zum Freifahren von Weichen. Bei Ausziehgleisen mit Rangiersignal richtet ein Klick die Fahrt hinter das Signal ein. Ohne Rangiersignal wählst du den Haltepunkt vor Ra 10 oder dem Prellbock selbst.',
  ],
  [
    'station',
    'Bahnhofsgleise',
    'Das schmale hellblaue Band markiert die nutzbare Länge zwischen den Weichenbereichen. Die H-Tafel markiert den Haltepunkt für Zugfahrten am Bahnsteig. Beim Rangieren bestimmst du den Haltepunkt selbst.',
  ],
  [
    'service',
    'Wartung',
    'Wähle mit der Lok ohne Wagen den passenden Wartungsplatz. An der Drehscheibe bleiben die Standgleise ohne Farbfläche. Am Mauszeiger siehst du, welchen Dienst du dort starten kannst.',
  ],
];

export function TrackAreasSection() {
  return (
    <Section title="Markierte Gleisbereiche">
      <ul className="hb-areas" data-testid="track-area-legend">
        {AREAS.map(([kind, name, text]) => (
          <li key={kind}>
            <span
              className="hb-swatch"
              style={{ background: trackAreaCss(kind) }}
            />
            <span>
              <b>{name}:</b> {text}
            </span>
          </li>
        ))}
      </ul>
      <p>
        Ein- und ausblenden unter „Optionen → Karte & Hilfen“: „Ladezonen“ sowie
        „Betrieb und Wartung“. Mit gedrückter Shift-Taste erscheinen alle
        Bereiche.
      </p>
    </Section>
  );
}
