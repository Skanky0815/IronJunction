function HeaderTour() {
  return (
    <li>
      <b>Fahrplan</b> zeigt die Zugfahrten, unter <b>Strecke → Lindenau</b>{' '}
      forderst du die Übergabe an, <b>Aufträge</b> zeigt Ladearbeiten für Säge-
      und Schotterwerk.
    </li>
  );
}

function TutorialStart() {
  return (
    <p>
      Wähle unter „Neues Spiel“ das Tutorial mit Albrecht von Hagen. In vier
      Kapiteln lernst du die Karte und Bedienung kennen, rangierst mit
      automatischem Stellwerk, belieferst die Betriebe und stellst die Ausfahrt
      selbst. Der Fahrplan zeigt die Richtzeiten und das Bahnsteiggleis.
      Albrechts Hinweiskarte markiert die Anzeigen, die er gerade erklärt. Bei
      der ersten Auswahl der T 11 kannst du dir die Lokwerte erklären lassen.
      Das Tutorial schaltet zur Einfahrt auf Automatik und vor der Ausfahrt auf
      Handbetrieb. W2 und W3 bedienst du vor Ort am Handhebel. Im Tutorial
      bleiben die Güterwagen an Rampe und Ladestraße. Sobald P Fahrt zeigt,
      fährt die T 11 mit den beiden Personenwagen selbstständig ins Portal.
      Drücke in Kwf „Vorblocken“ und löse danach die Fahrstraße auf. Ein
      goldener Rahmen zeigt den nächsten Handgriff, ein Ring das Ziel auf der
      Karte. „Ziel zeigen“ bewegt nur die Kamera. Klicke für den Fahrauftrag auf
      „Fahrziel setzen“ und dann ins Gleis. Ein Paket mit Minus am Zeiger
      markiert die Zustellung zum Entladen. Kupple den Wagen an der Ladezone ab.
      Albrecht erkennt, wann du den Schritt erledigt hast. Der Pfeil klappt die
      Anleitung ein. Die freie Übung startet ohne Begleitung.
    </p>
  );
}

function StartList() {
  return (
    <ol>
      <Practice />
      <li>
        Wähle unter „Neues Spiel“ Falkenried. Die Partie beginnt pausiert. Oben
        rechts setzt du die Simulation fort. Wähle die T 3 auf der Karte oder
        mit N aus: Im Inspektor siehst du Zustand und Fahrauftrag. Signale und
        Weichen bedienst du im Stellwerk, Handweichen direkt am Hebel.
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
      <TutorialStart />
      <StartList />
      <p className="subtle">
        Karte mit gedrückter Maustaste verschieben, mit dem Mausrad zoomen, mit
        gedrückter rechter Maustaste drehen und neigen. Am Kartenrand stoppt die
        Kamera automatisch. In Kleinwalde folgt die Kameragrenze der Strecke.
        Mit „Ansicht zurücksetzen“ kehrst du zum Bahnhof zurück. Das Handbuch
        öffnest du über das Buchsymbol rechts oben.
      </p>
    </>
  );
}

function Practice() {
  return (
    <li>
      Wähle unter „Neues Spiel“ die freie Übung in Kleinwalde. Die Übung wird
      nicht gespeichert. Das Vorsignal Va kündigt die Stellung von A an. Stelle
      im Stellwerk Kwf die Einfahrt von A nach Gleis 1 und fahre bis zur
      H-Tafel. Sobald der letzte Wagen die Strecke geräumt hat, drücke in Kwf am
      Endfeld „Rückblocken“. Löse die Fahrstraße auf und wechsle zur
      Rangierfahrt. Kupple die T 11 ab und stelle die Handweiche W2 zum
      Ladegleis. Fahre über W3 ins Ausziehgleis. Stelle dann W3, W2 und W1 für
      die Umfahrt über Gleis 2. Ziehe jeweils bis kurz vor Ra 10 aus, damit W1
      frei wird. Stelle W1 und W3 zurück auf Gleis 1. Kupple am Zugschluss an,
      trenne die Güterwagen von den Personenwagen und ziehe aus.
      <br />
      Stelle W1 zur Zufahrt, W2 geradeaus zum Ladegleis und W3 für den
      Flankenschutz zur Umfahrt. Schiebe beide gedeckten Wagen vollständig an
      die markierte Rampenkante und kupple sie ab. Ziehe den offenen Wagen zur
      Kohleentladung an die Ladestraße zwischen Rampenauffahrt und Holzplatz.
      Kupple ab und ziehe den Wagen nach der Entladung zwischen die Grenzsteine
      am Holzplatz. Kupple zum Holzladen erneut ab. Plane nach dem Abkuppeln
      fünf Minuten Vorlauf ein. Unter „Betriebe“ siehst du Aufträge und
      Ladezeiten.
      <br />
      <Departure />
    </li>
  );
}

function Departure() {
  return (
    <>
      Hole den Holzwagen und die beiden gedeckten Wagen ab. Stelle W3 vor dem
      Ausziehen auf Gleis 1. Sobald die Wagen W1 geräumt haben, stelle W2 zur
      Umfahrt und W1 auf Gleis 1. Kupple an die Personenwagen, wechsle die
      Fahrtrichtung und wähle „Zugfahrt“. Melde den Zug in Kwf bei Lindenau an.
      Nach der Annahme holst du am Feld „Empfang“ die Ausfahrterlaubnis. Sperre
      die Fahrstraße ab P, damit W1 verriegelt ist und keine andere Fahrt den
      Fahrweg kreuzt. Ziehe P. Sobald der ganze Zug ausgefahren ist, drücke
      „Vorblocken“ am Anfangsfeld und löse die Fahrstraße auf.
    </>
  );
}
