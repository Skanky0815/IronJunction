import { Section } from './Figure';

const MESSAGES: [string, string][] = [
  [
    'Weichenlage nicht eingestellt: W02 − umlegen',
    'Genannte Weichen umlegen, dann erneut sperren.',
  ],
  [
    'Gleis … ist belegt durch …',
    'Zugfahrt in besetztes Gleis: Gleis räumen oder als Rangierfahrt heranfahren.',
  ],
  [
    'Fahrstraßenkonflikt mit V-… (Signal … → …)',
    'Die genannte Fahrstraße zuerst auflösen.',
  ],
  [
    'Flankenschutz: … in Lage + stellen',
    'Schutzweiche umlegen bzw. Schutzsignal auf Halt lassen.',
  ],
  [
    'Strecke Lindenau: Gegenzug … unterwegs',
    'Warten, bis der Gegenzug angekommen oder eingefahren ist.',
  ],
  [
    'Strecke Lindenau: erster Abschnitt belegt durch …',
    'Warten, bis der vorausfahrende Zug den Abschnitt geräumt hat.',
  ],
  [
    'Rangierhalttafel …: Rangierfahrten enden vor der Tafel',
    'Als Zugfahrt fahren oder Ziel vor der Tafel wählen.',
  ],
];

export function MessagesSection() {
  return (
    <Section title="Typische Meldungen">
      <dl className="hb-messages">
        {MESSAGES.map(([message, fix]) => (
          <div key={message}>
            <dt>{message}</dt>
            <dd>{fix}</dd>
          </div>
        ))}
      </dl>
    </Section>
  );
}
