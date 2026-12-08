import { ArrowRight, Radio, TrendingUp } from 'lucide-react';
import { RadioAvatar } from '../radio/RadioAvatar';
import { SawmillPicture } from './SawmillPicture';
import type { AvatarKind } from '../radio/radio-view';
import type { CharacterId } from '../../shared/characters';

const MESSAGES: {
  kind: AvatarKind;
  speaker: CharacterId;
  from: string;
  text: string;
}[] = [
  {
    kind: 'dispatcher',
    speaker: 'friedrich-lehmann',
    from: 'Friedrich Lehmann · Fdl Lindenau',
    text: 'Hier Lindenau. Ick schick dir Üg 6705 rüber, Ankunft gegen 08:31.',
  },
  {
    kind: 'driver',
    speaker: 'otto-krueger',
    from: 'Otto Krüger · Lok T 3 · 6101',
    text: 'Steh vor Signal A. Dit Ziel hab ick mir jemerkt.',
  },
  {
    kind: 'industry',
    speaker: 'willi-boettcher',
    from: 'Willi Böttcher · Sägewerk',
    text: '3 Wagen sind leer und frei. Könn wieder weg.',
  },
];

function RadioExamples() {
  return (
    <div
      className="landing-radio-examples"
      aria-label="Beispiele für Funkmeldungen"
    >
      <p className="landing-kicker">
        <Radio size={15} aria-hidden="true" /> BETRIEBSFUNK · MELDUNGSBEISPIELE
      </p>
      {MESSAGES.map((message) => (
        <article key={message.from} className="landing-radio-message">
          <RadioAvatar kind={message.kind} speaker={message.speaker} />
          <div>
            <h3>{message.from}</h3>
            <p>„{message.text}“</p>
          </div>
        </article>
      ))}
    </div>
  );
}

function RadioCopy() {
  return (
    <div className="landing-operation-copy">
      <p className="landing-kicker">BETRIEBLICHE KOMMUNIKATION</p>
      <h2 id="radio-title">
        Betriebsmeldungen
        <br />
        <em>im Überblick.</em>
      </h2>
      <p>
        Der Betriebsfunk hält dich auf dem Laufenden: Nachbarbahnhöfe kündigen
        Züge an, Lokführer melden Signalhalte und Betriebe geben fertig beladene
        oder entladene Wagen frei.
      </p>
      <p>
        Aus der Meldung gelangst du im Spiel direkt zur Lok, zum Wagen oder zum
        zuständigen Stellwerk. Im Funkprotokoll behältst du den Überblick.
      </p>
    </div>
  );
}

export function RadioFeature() {
  return (
    <section
      className="landing-operation landing-width"
      aria-labelledby="radio-title"
    >
      <RadioCopy />
      <RadioExamples />
    </section>
  );
}

function LedgerExample() {
  return (
    <dl className="landing-ledger">
      <div>
        <dt>Fracht & Zugleistungen</dt>
        <dd>Einnahmen</dd>
      </div>
      <div>
        <dt>Vorräte & Reparaturen</dt>
        <dd>Ausgaben</dd>
      </div>
      <div>
        <dt>Fahrzeugunterhalt</dt>
        <dd>Laufende Kosten</dd>
      </div>
    </dl>
  );
}

function EconomyExample() {
  return (
    <div
      className="landing-economy-example"
      aria-label="Vom Warenkreislauf zum Kassenbuch"
    >
      <p className="landing-kicker">
        <TrendingUp size={15} aria-hidden="true" /> PRODUKTION UND TRANSPORT
      </p>
      <SawmillPicture />
      <div className="landing-supply-chain">
        <span>Rundholz</span>
        <ArrowRight size={17} aria-hidden="true" />
        <span>Sägewerk</span>
        <ArrowRight size={17} aria-hidden="true" />
        <span>Schnittholz</span>
      </div>
      <p className="landing-supply-destination">
        Weiter nach Westhafen · Neue Fracht für deine Bahn
      </p>
      <LedgerExample />
      <p className="landing-ledger-result">
        Betriebsergebnis als Grundlage für Fahrzeugkäufe.
      </p>
    </div>
  );
}

function EconomyCopy() {
  return (
    <div className="landing-operation-copy">
      <p className="landing-kicker">WAREN, WAGEN UND MARK</p>
      <h2 id="economy-title">
        Warenströme
        <br />
        <em>und Betriebskosten.</em>
      </h2>
      <p>
        Betriebe haben Vorräte, Arbeitszeiten und Warenbedarf. Das Sägewerk
        verarbeitet Rundholz zu Schnittholz, das Schotterwerk produziert
        Baustoffe und der Güterschuppen versorgt den Ort mit Stückgut. Daraus
        entstehen deine Transportaufträge.
      </p>
      <p>
        Fracht und abgefertigte Züge bringen Geld in die Kasse. Kohle, Wasser,
        Reparaturen und Fahrzeugunterhalt kosten Geld. Behalte das Kassenbuch im
        Blick und investiere in zusätzliche Loks und Wagen.
      </p>
    </div>
  );
}

export function EconomyFeature() {
  return (
    <section
      className="landing-operation landing-operation-economy landing-width"
      aria-labelledby="economy-title"
    >
      <EconomyCopy />
      <EconomyExample />
    </section>
  );
}
