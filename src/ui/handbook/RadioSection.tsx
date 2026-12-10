import { RadioAvatar } from '../radio/RadioAvatar';
import type { AvatarKind } from '../radio/radio-view';
import { Section } from './Figure';
import type { CharacterId } from '../../shared/characters';

type Sample = [AvatarKind, CharacterId, string, string, string[]];
const SAMPLES: Sample[] = [
  [
    'driver',
    'otto-krueger',
    'Otto Krüger · Lok T 3 · 6101',
    'Steh vor Signal A. Dit Ziel hab ick mir jemerkt.',
    ['Zum Zug', 'Stellwerk Fw'],
  ],
  [
    'dispatcher',
    'friedrich-lehmann',
    'Friedrich Lehmann · Fdl Lindenau',
    'Hier Lindenau. Ick schick dir Üg 6705 rüber, Ankunft gegen 08:31.',
    ['Zum Zug'],
  ],
  [
    'industry',
    'willi-boettcher',
    'Willi Böttcher · Sägewerk',
    '3 Wagen sind leer und frei. Könn wieder weg.',
    ['Zum Wagen', 'Betrieb öffnen'],
  ],
];

function SampleCard([kind, speaker, from, text, jumps]: Sample) {
  return (
    <div key={from} className="radio-toast hb-radio-card">
      <RadioAvatar kind={kind} speaker={speaker} />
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

function RadioPeople() {
  return (
    <p>
      Jede persönliche Meldung kommt von einer festen Person mit Name und
      Porträt: Otto Krüger fährt die Falkenrieder T 3, Friedrich Lehmann und
      Gustav Martens sind die Fahrdienstleiter in Lindenau und Westhafen. Für
      die Betriebe sprechen Willi Böttcher (Sägewerk), Emil Kroll
      (Schotterwerk), Paul Ebert (Güterschuppen) und Männe Schulze (Bekohlung),
      für die Bahnaufsicht Albrecht von Hagen. Allgemeine Betriebsmeldungen
      bleiben ohne Gesicht. Persönliche Sätze klingen leicht
      berlin-brandenburgisch; unter Optionen → Ansicht → Funk stellst du auf
      Hochdeutsch um. Zug, Gleis, Zeit und Anzahl bleiben dabei gleich.
    </p>
  );
}

function RadioSenders() {
  return (
    <ul>
      <li>
        <b>Lokführer</b> melden den Beginn eines Rangierauftrags, den Halt vor
        einem Signal, auf welchen Zug sie warten, wenn er ihren Fahrweg belegt,
        und den erledigten Auftrag mit dem letzten Fahrziel. Hält eine falsch
        liegende Weiche im Fahrweg die Lok auf, nennen sie die Weiche und die
        nötige Lage; stellst du sie um, fährt die Lok weiter. Übergabe und D
        melden abgesetzte Wagen mit Anzahl und Gleis. Nach Halt oder Abschluss
        wartet die Lok auf dich: Fahrstraße stellen oder einen neuen Fahrauftrag
        geben.
      </li>
      <li>
        <b>Fahrdienstleiter</b> in Lindenau und Westhafen kündigen Züge mit der
        erwarteten Ankunft an, bevor sie einfahren. So bleibt Zeit, ein Gleis
        freizuhalten.
      </li>
      <li>
        <b>Betriebe</b> melden, sobald die Entladung tatsächlich beginnt, und
        wenn ein Lade- oder Entladeauftrag ganz fertig ist, jeweils mit allen
        Wagen in einer Meldung. Die fertigen Wagen können dann abgeholt werden.
        Zum Schichtbeginn erinnert der Sägewerksmeister an Wagen, die dort noch
        zur Abholung stehen.
      </li>
    </ul>
  );
}

export function RadioSection() {
  return (
    <Section title="Funkmeldungen">
      <RadioFigure />
      <RadioPeople />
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
          ausgeblendet, deine Auswahl bleibt erhalten. <b>Protokoll leeren</b>{' '}
          entfernt die bisherigen Meldungen dauerhaft aus dem Protokoll, auch im
          Spielstand; neue Meldungen erscheinen wie gewohnt.
        </li>
      </ul>
    </Section>
  );
}
