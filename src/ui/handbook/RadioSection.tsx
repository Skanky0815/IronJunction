import { RadioAvatar } from '../radio/RadioAvatar';
import type { AvatarKind } from '../radio/radio-view';
import { Section } from './Figure';

type Sample = [AvatarKind, string, string, string[]];
const SAMPLES: Sample[] = [
  [
    'driver',
    'Richard Busch · D 202',
    'Ich warte am Signal. Das Fahrziel bleibt vorgemerkt.',
    ['Zum Zug', 'Stellwerk'],
  ],
  [
    'dispatcher',
    'Fahrdienstleiter',
    'Der Zug ist unterwegs. Ankunft gegen 08:31.',
    ['Zum Zug'],
  ],
  [
    'industry',
    'Betrieb',
    'Drei Wagen sind entladen und können abgeholt werden.',
    ['Zum Wagen', 'Betrieb öffnen'],
  ],
];

function SampleCard([kind, from, text, jumps]: Sample) {
  return (
    <div key={from} className="radio-toast hb-radio-card">
      <RadioAvatar
        kind={kind}
        speaker={kind === 'driver' ? 'richard-busch' : undefined}
      />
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
      Ein Lokführer kann verschiedene Züge fahren. Prüfe deshalb bei
      Zugmeldungen die Zugnummer und den Nachbarbahnhof. Bei Ladearbeiten
      erkennst du den Ansprechpartner aus dem Betriebsdialog wieder. Über die
      Meldung springst du direkt zum Fahrzeug oder Betrieb. Bei Selbstfahrt
      erscheint der neueste Funkspruch von Fahrdienstleiter oder Rangierer für
      deinen Zug in beiden Kameraansichten. Alle Meldungen findest du im
      Funkverlauf. Unter „Optionen → Ansicht → Funk“ wählst du Mundart oder
      Hochdeutsch.
    </p>
  );
}

function RadioSenders() {
  return (
    <ul>
      <li>
        <b>Lokführer</b> melden Beginn und Ende des Rangierauftrags. Fehlt ein
        Wagen, nennen sie den Schritt. Bei einem Halt nennen sie Signal,
        blockierenden Zug oder die nötige Weichenlage. Im Bahnbetriebswerk
        melden sie abgeschlossene Dienste und fehlende Vorräte.
      </li>
      <li>
        <b>Fahrdienstleiter</b> beantworten deine Fahrwünsche. Die Nachbarn
        melden Ankunftszeiten und bereitgestellte Rückfahrwagen. Sie sagen auch
        Bescheid, wenn sich eine Übergabe lohnt oder ein Gleis voll wird.
      </li>
      <li>
        <b>Rangierer</b> melden den Abstand zum Ziel, den Halt und
        abgeschlossene Kuppelarbeiten.
      </li>
      <li>
        <b>Betriebe</b> melden den Beginn der Entladung und sagen dir, wann der
        Lade- oder Entladeauftrag ganz fertig ist. In Westhafen hörst du auch,
        wann die Beladung beginnt. Öffne den Betrieb über die Meldung, um zu
        erfahren, welche Wagen du abholen kannst. Ist das Lager voll oder der
        Vorrat erschöpft, melden sie die Unterbrechung und den Wiederbeginn.
      </li>
    </ul>
  );
}

export function RadioSection() {
  return (
    <Section title="Funkmeldungen">
      <RadioFigure />
      <h3>Absender und Meldungen</h3>
      <RadioPeople />
      <RadioSenders />
      <ul>
        <li>
          Meldungen verschwinden nach neun Sekunden. Solange der Mauszeiger über
          einer Meldung steht, bleiben alle sichtbar. „Zum Zug“, „Zur Lok“ oder
          „Zum Wagen“ springt zum Fahrzeug, „Stellwerk …“ öffnet das Stellwerk
          des genannten Signals.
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
