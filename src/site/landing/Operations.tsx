import { AlbrechtQuote } from './AlbrechtQuote';
import { GoodsBadge } from '../../ui/common/WagonGoods';
import { ArrowRight, ClipboardList, TrendingUp } from 'lucide-react';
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
    text: 'Hier Lindenau. Deine Üg 6705 is unterwegs. Gegen 08:31 isse bei dir.',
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
      aria-label="Beispiele für Betriebsmeldungen"
    >
      <p className="landing-kicker">
        <ClipboardList size={15} aria-hidden="true" /> EINGEGANGENE MELDUNGEN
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
      <p className="landing-kicker">BETRIEBSMELDUNGEN · FALKENRIED</p>
      <h2 id="radio-title">
        „Hier Lindenau. <em>Übergabe kommt.“</em>
      </h2>
      <AlbrechtQuote>
        Nehmen Sie die drei Leeren gleich mit. Aber halten Sie mir die Einfahrt
        frei!
      </AlbrechtQuote>
      <p>
        Du hast in Lindenau die Wagen mit Rundholz ausgewählt und eine Übergabe
        angefordert. Um 08:31 Uhr soll sie eintreffen. Schafft die T 3 es vorher
        noch, die leeren Wagen vom Sägewerk zu holen?
      </p>
      <p>
        Der Fahrdienstleiter kündigt den Zug an, der Lokführer wartet vor Signal
        A und das Sägewerk meldet die Wagen frei. Jede Meldung führt dich direkt
        zur Lok, zum Wagen oder ins zuständige Stellwerk.
      </p>
    </div>
  );
}

export function RadioFeature() {
  return (
    <section
      className="landing-operation landing-width"
      id="meldungen"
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
      <p className="landing-kicker">GÜTERVERKEHR · SÄGEWERK</p>
      <h2 id="economy-title">
        Vom Rundholz <em>zum Brett.</em>
      </h2>
      <AlbrechtQuote>
        Die Stämme gehören ans Sägewerk. Stellen Sie den Wagen dort zu. Und
        holen Sie ihn leer wieder ab, bevor der nächste kommt.
      </AlbrechtQuote>
      <p>
        In Falkenried sägt das Werk die Stämme zu Brettern. Auf der
        Auftragskarte weist du dem Schnittholz einen leeren Rungenwagen zu.
        Wartest du auf die volle Ladung oder schickst du die ersten Bretter
        gleich nach Westhafen?
      </p>
      <p>
        Prüfe am Wagenzettel das Ziel, stelle deine Übergabe zusammen und plane
        die Rückfahrt der Leerwagen. Im Kassenbuch siehst du, ob nach den
        laufenden Kosten genug für einen weiteren Wagen bleibt.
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
