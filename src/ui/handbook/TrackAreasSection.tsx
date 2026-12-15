import { Section } from './Figure';
import {
  trackAreaCss,
  type TrackAreaKind,
} from '../../rendering/track-area-colors';

const AREAS: [TrackAreaKind, string, string][] = [
  [
    'connection',
    'Anschluss',
    'Ladezonen an Sägewerk, Schotterwerk, Güterschuppen und Kohlenbansen. Wagen ganz hineinstellen, dann be- oder entladen.',
  ],
  [
    'operation',
    'Ausziehgleise',
    'Blau markiert den Bereich zum Freifahren von Weichen. Bei Ausziehgleisen mit Rangiersignal richtet ein Klick die Fahrt hinter das Signal ein. In Kleinwalde wählst du den Haltepunkt vor Ra 10 oder vor dem Prellbock selbst.',
  ],
  [
    'station',
    'Bahnhofsgleise',
    'Das schmale hellblaue Band markiert die nutzbare Länge zwischen den Weichenbereichen. Wählst du in Kleinwalde das Bahnsteigband als Fahrziel für eine Zugfahrt, hält die Zugspitze an der H-Tafel. Beim Rangieren bestimmst du den Haltepunkt selbst.',
  ],
  [
    'service',
    'Wartung',
    'Auf Bw-Gleis 4 liegen zwei markierte Halte. Klicke zum Entschlacken auf die Grube und zur Rauchkammerwartung auf Gestell, Lore oder Gleisende beim Wasserturm. Auch beide Schuppenstände nehmen einzelne Loks zur Reparatur an.',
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
