import { RadioAvatar } from '../radio/RadioAvatar';
import type { AvatarKind } from '../radio/radio-view';
import { Section } from './Figure';

const SAMPLES: [AvatarKind, string, string, string[]][] = [
  [
    'driver',
    'Lokführer · Ng 6702',
    'Stehe vor Signal A, Ziel bleibt vorgemerkt.',
    ['Zum Zug', 'Stellwerk Fw'],
  ],
  [
    'dispatcher',
    'Fdl Lindenau',
    'Ich schicke Üg 6705 in deine Richtung, Ankunft gegen 08:31.',
    ['Zum Zug'],
  ],
  [
    'industry',
    'Sägewerk',
    '3 Wagen entladen, sind leer und frei.',
    ['Zum Wagen', 'Betrieb öffnen'],
  ],
];

function SampleCard([kind, from, text, jumps]: (typeof SAMPLES)[number]) {
  return (
    <div key={from} className="radio-toast hb-radio-card">
      <RadioAvatar kind={kind} />
      <div className="radio-body">
        <div className="radio-head">
          <b>{from}</b>
        </div>
        <p>„{text}“</p>
        <div className="radio-jumps">
          {jumps.map((j) => (
            <span key={j}>{j}</span>
          ))}
        </div>
      </div>
    </div>
  );
}

function RadioFigure() {
  return (
    <figure className="hb-figure hb-radio-figure">
      <div role="img" aria-label="Beispiele für Funkmeldungen">
        {SAMPLES.map(SampleCard)}
      </div>
      <figcaption>
        Funkmeldungen von Lokführer, Nachbarbahnhof und Betrieb
      </figcaption>
    </figure>
  );
}

function RadioSenders() {
  return (
    <ul>
      <li>
        <b>Lokführer</b> melden den Beginn eines Rangierauftrags, den Halt vor
        einem Signal und den erledigten Auftrag mit dem letzten Fahrziel. Nach
        Halt oder Abschluss wartet die Lok auf dich: Fahrstraße stellen oder
        einen neuen Fahrauftrag geben.
      </li>
      <li>
        <b>Fahrdienstleiter</b> in Lindenau und Westhafen kündigen Züge mit der
        erwarteten Ankunft an, bevor sie einfahren. So bleibt Zeit, ein Gleis
        freizuhalten.
      </li>
      <li>
        <b>Betriebe</b> melden, wenn ein Lade- oder Entladeauftrag ganz fertig
        ist, mit allen Wagen in einer Meldung. Die Wagen können dann abgeholt
        werden.
      </li>
    </ul>
  );
}

export function RadioSection() {
  return (
    <Section title="Funkmeldungen">
      <RadioFigure />
      <RadioSenders />
      <ul>
        <li>
          Meldungen erscheinen oben links auf der Karte und verschwinden nach
          einigen Sekunden; mit der Maus darauf bleiben sie stehen. „Zum Zug“,
          „Zur Lok“ oder „Zum Wagen“ springt zum Fahrzeug, „Stellwerk …“ öffnet
          das Stellwerk des genannten Signals.
        </li>
        <li>
          Im Zeitraffer fasst eine Karte die Meldungen desselben Absenders
          zusammen. Der Knopf <b>Funk</b> in der Kopfzeile zählt ungelesene
          Meldungen und öffnet das Protokoll. Dort schaltest du Kategorien ein
          und aus; allgemeine Betriebsmeldungen (<b>Betrieb</b>) sind zunächst
          ausgeblendet, deine Auswahl bleibt erhalten.
        </li>
      </ul>
    </Section>
  );
}
