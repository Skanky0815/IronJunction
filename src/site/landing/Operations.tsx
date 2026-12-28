import { AlbrechtQuote } from './AlbrechtQuote';
import { GoodsBadge } from '../../ui/common/WagonGoods';
import { ArrowRight, Radio, TrendingUp } from 'lucide-react';
import { RadioAvatar } from '../../ui/radio/RadioAvatar';
import { SawmillPicture } from './SawmillPicture';
import type { AvatarKind } from '../../ui/radio/radio-view';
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
        „Hier Lindenau. <em>Übergabe kommt.“</em>
      </h2>
      <p>
        Um 08:31 Uhr soll der Güterzug aus Lindenau eintreffen. Die T 3 wartet
        noch vor Signal A und im Sägewerk stehen drei leere Wagen zur Abholung
        bereit. Was lässt sich vor der Einfahrt noch erledigen?
      </p>
      <p>
        Im Betriebsfunk melden sich die Nachbarbahnhöfe, die Lokführer und die
        Betriebe. Aus der Meldung springst du direkt zur Lok, zum Wagen oder ins
        zuständige Stellwerk.
      </p>
    </div>
  );
}

export function RadioFeature() {
  return (
    <section
      className="landing-operation landing-width"
      id="betriebsfunk"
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

function SupplyChain() {
  return (
    <div className="landing-supply-chain">
      <GoodsBadge id="Rundholz" size={24} />
      <ArrowRight size={17} aria-hidden="true" />
      <span>Sägewerk</span>
      <ArrowRight size={17} aria-hidden="true" />
      <GoodsBadge id="Schnittholz" size={24} />
    </div>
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
      <SupplyChain />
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
        Vom Rundholz <em>zum Brett.</em>
      </h2>
      <AlbrechtQuote>
        Die Stämme gehören ans Sägewerk. Stellen Sie den Wagen dort zu. Und
        holen Sie ihn leer wieder ab, bevor der nächste kommt.
      </AlbrechtQuote>
      <p>
        Aus Lindenau kommt Rundholz für Falkenried. Zwischen 6 und 18 Uhr
        verarbeitet das Sägewerk die Stämme zu Schnittholz. Am zweiten Gleis
        warten die Wagen für Westhafen. Fehlt der Nachschub, steht die Säge
        still.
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
      id="warenverkehr"
      aria-labelledby="economy-title"
    >
      <EconomyCopy />
      <EconomyExample />
    </section>
  );
}
