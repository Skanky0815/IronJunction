function HeaderTour() {
  return (
    <li>
      <b>Fahrplan</b> zeigt die Zugfahrten, unter <b>Strecke → Lindenau</b>{' '}
      forderst du die Übergabe an, <b>Aufträge</b> zeigt Ladearbeiten für Säge-
      und Schotterwerk.
    </li>
  );
}

function StartList() {
  return (
    <ol>
      <li>
        „Neues Spiel“ im Menü öffnet den pausierten Bahnhof. Oben rechts setzt
        du die Simulation fort. Wähle die T 3 auf der Karte oder mit N aus: Im
        Inspektor siehst du Zustand und Fahrauftrag. Signale und Weichen
        bedienst du im Stellwerk, Handweichen direkt am Hebel.
      </li>
      <li>
        Die Sprungbuttons zu Stellwerken und Blockstellen öffnen deren
        Hebelbank: Weichen stellen, Fahrstraße sperren, erst das
        Gleissperrsignal, für Zugfahrten danach das Hauptsignal ziehen. Unter{' '}
        <b>Optionen → Stellwerk</b> lässt sich auf automatischen Betrieb
        umschalten.
      </li>
      <li>
        Im Inspektor <b>Fahrziel setzen</b> und das Zielgleis auf der Karte
        anklicken. Die Lok fährt los, sobald Fahrweg und Signal frei sind.
      </li>
      <HeaderTour />
      <li>
        Das <b>Menü</b> (Zahnrad rechts oben) speichert und lädt den Spielstand,
        öffnet den Fahrzeugkatalog und dieses Handbuch. Unter Optionen findest
        du Ansicht, Karte & Hilfen, Stellwerk und Tastenbelegung.
      </li>
    </ol>
  );
}

export function FirstSteps() {
  return (
    <>
      <h2>Willkommen in Falkenried.</h2>
      <p>
        Im fiktiven Falkenried um 1920 gehört der Bahnhof zur K.P.E.V. In dieser
        Spielwelt sind die Länderbahnen eigenständig geblieben. Du übernimmst
        die Rangierlok T 3, stellst Wagen zu, bedienst die Stellwerke und
        fertigst Übergabe- und Personenzüge ab. Das Wappen neben dem
        Stationsnamen zeigt die Bahnverwaltung des Bahnhofs. Alle sechs
        Startwagen gehören dir, auch wenn sie unterschiedliche Hoheitszeichen
        tragen. Für die Zustellung zählen Wagennummer und Auftrag im Inspektor.
      </p>
      <h3>So startest du</h3>
      <StartList />
      <p className="subtle">
        Karte mit gedrückter Maustaste verschieben, mit dem Mausrad zoomen, mit
        gedrückter rechter Maustaste drehen und neigen. Am Kartenrand stoppt die
        Kamera automatisch. Das Handbuch öffnest du über das Buchsymbol rechts
        oben.
      </p>
    </>
  );
}
