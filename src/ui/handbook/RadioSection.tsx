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
      für die Bahnaufsicht Albrecht von Hagen. In Kleinwalde meldet sich Ida
      Lenz von der Rampe, Fritz Kroll von der Ladestraße und Hannes Brink vom
      Holzplatz. Allgemeine Betriebsmeldungen bleiben ohne Gesicht. Persönliche
      Sätze klingen leicht berlin-brandenburgisch; unter Optionen → Ansicht →
      Funk stellst du auf Hochdeutsch um. Zug, Gleis, Zeit und Anzahl bleiben
      dabei gleich.
    </p>
  );
}

function RadioSenders() {
  return (
    <ul>
      <li>
        <b>Lokführer</b> melden Beginn und Ende des Rangierauftrags. Fehlt ein
        Wagen, nennen sie den Schritt. Bei einem Halt nennen sie Signal,
        blockierenden Zug oder die nötige Weichenlage. Übergabe und D melden
        abgesetzte Wagen mit Anzahl und Gleis. Im Bw meldet der Lokführer jeden
        abgeschlossenen Dienst einzeln. Reicht der Kohle- oder Sandvorrat nicht,
        sagt er das dazu. Auch freie Werkstattplätze und das Nachrücken hörst du
        hier.
      </li>
      <li>
        <b>Fahrdienstleiter</b> in Lindenau und Westhafen kündigen Züge mit der
        erwarteten Ankunft an. Bei einer eigenen Übergabe sagen sie dir, wie
        viele Wagen sie für die Rückfahrt bereitgestellt haben.
      </li>
      <li>
        <b>Betriebe</b> melden, sobald die Entladung tatsächlich beginnt, und
        wenn ein Lade- oder Entladeauftrag ganz fertig ist, jeweils mit allen
        Wagen in einer Meldung. Ist das Lager voll oder der Vorrat erschöpft,
        melden sie die Unterbrechung und den Wiederbeginn. Zum Schichtbeginn
        erinnert der Sägewerksmeister an Wagen, die dort noch zur Abholung
        stehen.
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
