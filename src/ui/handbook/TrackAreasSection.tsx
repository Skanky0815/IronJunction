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
    'Betrieb',
    'Ausziehgleise zwischen Rangiersignal und Rangierhalttafel. Ein Klick zieht den Verband hinter das Signal; über die Tafel nur mit Freigabe.',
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
