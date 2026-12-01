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
    'Rückblock von Lindenau steht noch aus',
    'Warten, bis der ausgefahrene Zug den Nachbarbahnhof erreicht.',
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
      <p>
        Ausführliche Anleitung mit Beispielen:{' '}
        <a
          href="https://github.com/Skanky0815/IronJunction/blob/main/docs/STELLWERK.md"
          target="_blank"
          rel="noreferrer"
        >
          Stellwerksanleitung
        </a>
        .
      </p>
    </Section>
  );
}
