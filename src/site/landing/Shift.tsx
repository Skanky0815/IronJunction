import { AlbrechtQuote } from './AlbrechtQuote';
import cab from '../../rendering/assets/promotion/fuehrerstand.webp';
import depot from '../../rendering/assets/promotion/lokdienst.webp';
import gauges from '../../rendering/assets/promotion/lokstatus.webp';
import warning from '../../rendering/assets/promotion/wasserwarnung.webp';
import request from '../../rendering/assets/promotion/abschlepplok.webp';
import tow from '../../rendering/assets/promotion/bergung.webp';
import { ShiftViews } from './ShiftViews';

function ShiftRoute() {
  return (
    <nav className="shift-route" aria-label="Stationen des Betriebstags">
      <a href="#fuehrerstand">Führerstand</a>
      <a href="#signale">Stellwerk</a>
      <a href="#meldungen">Meldungen</a>
      <a href="#warenverkehr">Güterverkehr</a>
      <a href="#lokdienst">Lokdienst</a>
      <a href="#bergung">Bergung</a>
      <a href="#abend">Abend am Kai</a>
    </nav>
  );
}

function CabCopy() {
  return (
    <div className="landing-operation-copy">
      <p className="landing-kicker">FÜHRERSTAND · T 3</p>
      <AlbrechtQuote>
        Die T 3 steht unter Dampf. Fahren Sie heute selbst?
      </AlbrechtQuote>
      <p>
        Am Sägewerk warten drei leere Wagen. Du kannst einen Rangierauftrag
        erteilen oder selbst auf die Lok steigen. Dann bestimmst du mit der
        Steuerung die Fahrtrichtung und öffnest den Regler.
      </p>
      <p>
        Mit der Lokbremse hältst du die Maschine an, die Zugbremse wirkt auch
        auf Wagen mit Druckluftbremse. Zeigt das Signal Halt, bittest du den
        Fahrdienstleiter um Freigabe. Wer ohne Freigabe weiterfährt, zahlt
        Strafe.
      </p>
    </div>
  );
}

export function ShiftStart() {
  return (
    <section
      className="landing-width shift-opening"
      id="betriebstag"
      aria-labelledby="shift-title"
    >
      <div className="landing-section-heading">
        <p className="landing-kicker">FALKENRIED · FRÜHSCHICHT</p>
        <h2 id="shift-title">
          Ein Betriebstag <em>um 1920</em>
        </h2>
      </div>
      <ShiftRoute />
      <div id="fuehrerstand" className="landing-operation shift-cab">
        <img
          className="shift-photo"
          src={cab}
          width="1200"
          height="630"
          loading="lazy"
          decoding="async"
          alt="Blick aus dem Führerstand der T 3 über Regler, Manometer und Bremshebel."
        />
        <CabCopy />
      </div>
    </section>
  );
}

function DepotCopy() {
  return (
    <div className="landing-operation-copy">
      <p className="landing-kicker">MITTAG · BAHNBETRIEBSWERK</p>
      <h2 id="depot-title">
        Noch ein Kilometer <em>bis zur Wartung.</em>
      </h2>
      <AlbrechtQuote>
        Der Wasserkasten ist halb voll. Sehen Sie sich auch die Zeile ganz unten
        an.
      </AlbrechtQuote>
      <p>
        Für die nächste Fahrt reichen die Vorräte, doch unterwegs wird die
        Wartung fällig. Schickst du die T 3 vorher in den Lokschuppen?
        Überziehst du die Wartung, verschleißt sie dreimal so schnell. Die
        fällige Wartung dauert zehn Minuten.
      </p>
      <p>
        Wo fasst du Wasser und Kohle? Am Sandturm kostet das Kilo Sand zwei
        Pfennig. An der Grube lässt du die Lok entschlacken, am nächsten Stand
        die Rauchkammer reinigen. In Westhafen drehst du die Bühne zum freien
        Stand im Ringlokschuppen.
      </p>
    </div>
  );
}

function Gauges() {
  return (
    <figure className="shift-gauges">
      <img
        src={gauges}
        width="308"
        height="368"
        loading="lazy"
        alt="Lokstatus der T 3 mit je 50 Prozent Kohle, Wasser und Sand. Wartung in einer Fahrstunde oder einem Kilometer."
      />
    </figure>
  );
}

export function Depot() {
  return (
    <section
      className="landing-width shift-depot"
      id="lokdienst"
      aria-labelledby="depot-title"
    >
      <div className="landing-operation">
        <DepotCopy />
        <Gauges />
      </div>
      <img
        className="shift-photo"
        src={depot}
        width="1800"
        height="945"
        loading="lazy"
        decoding="async"
        alt="Die T 3 an den Behandlungsständen im Bahnbetriebswerk Falkenried."
      />
    </section>
  );
}

function Warning() {
  return (
    <li>
      <h3>Die Warnung</h3>
      <p>
        Otto meldet den niedrigen Wasserstand. Jetzt ist noch Zeit für den
        Wasserkran. Auch vor zu viel Schlacke im Feuerraum oder zu viel Asche in
        der Rauchkammer warnt er dich.
      </p>
      <img
        src={warning}
        width="414"
        height="110"
        loading="lazy"
        alt="Otto Krüger meldet, dass der Wasserkasten fast leer ist."
      />
    </li>
  );
}

function Assistance() {
  return (
    <li>
      <h3>Hilfe aus Westhafen</h3>
      <p>
        Ist auch die letzte Wasserreserve verbraucht, löscht Otto das Feuer.
        Hast du keine eigene Lok frei, schickt der Nachbar für 150 Mark eine
        Abschlepplok.
      </p>
      <img
        src={request}
        width="308"
        height="180"
        loading="lazy"
        alt="Im Lokstatus ist Westhafen für die Anforderung der Abschlepplok ausgewählt."
      />
    </li>
  );
}

function Tow() {
  return (
    <li>
      <h3>Im Schlepp zum Kran</h3>
      <p>
        Du kuppelst die T 11 an und schleppst die T 3 zum Wasserkran. Hier
        genügt Wasser. Mit einem beschädigten Kessel müsste sie zur Reparatur in
        den Schuppen.
      </p>
      <img
        src={tow}
        width="1200"
        height="630"
        loading="lazy"
        decoding="async"
        alt="Die T 11 aus Westhafen schleppt die T 3 am Empfangsgebäude von Falkenried vorbei."
      />
    </li>
  );
}

function RescueSteps() {
  return (
    <ol className="shift-steps">
      <Warning />
      <Assistance />
      <Tow />
    </ol>
  );
}

export function Rescue() {
  return (
    <section
      className="landing-width shift-rescue"
      id="bergung"
      aria-labelledby="rescue-title"
    >
      <div className="landing-section-heading">
        <p className="landing-kicker">NACHMITTAG · BERGUNG</p>
        <h2 id="rescue-title">
          Wenn die T 3 <em>liegen bleibt</em>
        </h2>
      </div>
      <AlbrechtQuote>
        Hören Sie auf den Lokführer. Ein kurzer Halt am Kran kostet weniger Zeit
        als eine Bergung.
      </AlbrechtQuote>
      <RescueSteps />
    </section>
  );
}

export function Evening() {
  return (
    <section
      className="landing-width landing-operation shift-evening"
      id="abend"
      aria-labelledby="evening-title"
    >
      <ShiftViews />
      <div className="landing-operation-copy">
        <p className="landing-kicker">ABEND · WESTHAFEN</p>
        <h2 id="evening-title">
          Die letzte Fracht <em>am Kai</em>
        </h2>
        <AlbrechtQuote>
          Die Bretter sind da. Welche Wagen geben Sie auf die Rückfahrt mit?
        </AlbrechtQuote>
        <p>
          In Kleinwalde schlägt die Kirchturmuhr vier. Die Schatten werden
          länger. Bis auf dem Dorfplatz die Laternen angehen, bleibt noch Zeit
          für eine letzte Fahrt nach Westhafen.
        </p>
        <p>
          Am Kai liegt der Dampfer. Du siehst der Kolonne beim Verladen zu.
          Sobald die Wagen bereitstehen, stellst du die nächste Übergabe
          zusammen.
        </p>
      </div>
    </section>
  );
}
