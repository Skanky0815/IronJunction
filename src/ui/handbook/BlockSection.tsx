import { BlockApparatusFace } from '../interlocking/BlockApparatusFace';
import { BlockCrank } from '../interlocking/BlockPermissionControl';
import { Section } from './Figure';

function BlockFields({ forward }: { forward: boolean }) {
  const fields: [string, boolean][] = [
    [forward ? 'Vorblocken' : 'Anfangsfeld', false],
    ['Empfang', true],
    ['Rückgabe­sperre', !forward],
    ['Abgabe', true],
    [forward ? 'Endfeld' : 'Rückblocken', !forward],
  ];
  return fields.map(([label, blocked], index) => {
    const active = index === (forward ? 0 : 4);
    return (
      <span
        key={label}
        className={active ? 'form-a-cell hb-action' : 'form-a-cell'}
      >
        <BlockApparatusFace
          label={label}
          neighbour="Nachbar"
          direction="Nachbar"
          state={blocked ? 'rot' : 'weiß'}
          blocked={blocked}
        />
      </span>
    );
  });
}

function BlockFigure({ forward }: { forward: boolean }) {
  return (
    <div className="hb-block">
      <div
        className="line-block-apparatus"
        role="img"
        aria-label={
          forward
            ? 'Vorblocken am linken Anfangsfeld'
            : 'Rückblocken am rechten Endfeld'
        }
      >
        <span className="block-apparatus-field">
          <BlockFields forward={forward} />
          <span className="form-a-crank">
            <BlockCrank />
          </span>
        </span>
      </div>
    </div>
  );
}

function DepartureBlock() {
  return (
    <>
      <h3>Ausfahrt · Vorblocken</h3>
      <p>
        Melde den Zug mit <b>Anfragen</b> beim Nachbarn an. Nach der Zusage
        holst du mit <b>Empfang</b> die Erlaubnis für eine Fahrt. Stelle die
        Fahrstraße und ziehe das Ausfahrsignal.
      </p>
      <BlockFigure forward />
      <p>
        Sobald der ganze Zug auf der Strecke ist, drücke ganz links am
        Anfangsfeld <b>Vorblocken</b>. Das Fenster wechselt auf Rot. Die nächste
        Betriebsstelle blockt zurück, wenn der Zug ihren Abschnitt geräumt hat.
        Für den nächsten Zug brauchst du eine neue Erlaubnis.
      </p>
    </>
  );
}

function ArrivalBlock() {
  return (
    <>
      <h3>Einfahrt · Rückblocken</h3>
      <p>
        Öffne über <b>Zum Stellwerk</b> das Zugangebot und wähle
        <b> Zustimmen</b>. Bei einem einzelnen Angebot kannst du auch
        <b> Abgabe</b> drücken. Stelle die Einfahrstraße und gib die Einfahrt
        frei.
      </p>
      <BlockFigure forward={false} />
      <p>
        Sobald der letzte Wagen die Strecke geräumt hat, drücke ganz rechts am
        Endfeld <b>Rückblocken</b>. Damit meldest du den Abschnitt frei. Das
        Fenster wechselt von Rot auf Weiß. Löse anschließend die befahrene
        Fahrstraße auf.
      </p>
    </>
  );
}

function Apparatus() {
  return (
    <p>
      Der grüne Kasten ist der Blockapparat. Auf den Schildern steht der
      Nachbarbahnhof, bei zweigleisigen Strecken auch das Gleis; je Gleis gibt
      es dort eine Reihe. Im Handbetrieb kannst du die hellgelben Felder
      anklicken. Zeige auf den Kasten, um Züge und Fahrstraßen zu sehen. Im
      Automatikbetrieb übernimmt das Stellwerk die Blockhandlungen.
    </p>
  );
}

export function BlockSection() {
  return (
    <Section title="Streckenblock · Vorblocken und Rückblocken">
      <Apparatus />
      <p>
        Im Handbetrieb meldet die Klingel Züge der Nachbarn: Zweimal Läuten
        bittet um deine Zustimmung, einmal Läuten kündigt einen kommenden Zug
        an. In der Selbstfahrt bleibt sie still. Unter „Optionen → Audio“
        regelst du die Klingel über „Stellwerk“. Die Uhr im geöffneten Stellwerk
        und der Telegraph gehören zu „Büro &amp; Meldungen“.
      </p>
      <DepartureBlock />
      <ArrivalBlock />
      <h3>Wenn sich die Reihenfolge ändert</h3>
      <p>
        Solange die Rückgabesperre in der Mitte weiß ist, bleibt die
        Ausfahrterlaubnis gebunden. Löse eine unbenutzte Fahrstraße auf und
        wähle am Empfangsfeld <b>Zurückgeben</b>. Eine zugesagte Einfahrt kannst
        du vor Abfahrt des Zuges mit <b>Zurücknehmen</b> widerrufen. Stimme nach
        der Gegenfahrt erneut zu. Für den Richtungswechsel muss die ganze
        Strecke frei sein.
      </p>
    </Section>
  );
}
