function TransferBookHelp() {
  return (
    <p>
      Öffne <b>Fahrplan → Übergabebuch</b>. Du siehst abholbereite Wagen, offene
      Ladungen und den Dg-Zulauf. Die Wagenzahl öffnet Gleis und Wagennummern.
      „Unter Mindestbestand“ zeigt dringenden Nachschub. Eine offene Ladung
      braucht einen passenden freien Wagen vor Ort. Gib nach dem Entladen
      Rückfracht mit oder stelle den Leerwagen für den Rückweg bei. Solange er
      unterwegs ist, fehlt er am Ladeort.
    </p>
  );
}
function JointTransfer() {
  return (
    <>
      <h3>Gemeinsame Übergaben</h3>
      <TransferBookHelp />
      <p>
        <b>In Westhafen</b> zeigt die Pwg-Zeile die Standgleise der Begleitwagen
        und der Tagesplan den gleichzeitigen Bedarf. Klappe einen Laufweg auf.
        Prüfe Reihung, Gleise und Zuglast. Über Falkenried stellst du hinter Lok
        und Pwg zuerst die Wagen für Lindenau, dann die für Falkenried. Fährst
        du über Rosenburg, bleiben die Falkenrieder Wagen zurück. Für Holz aus
        Falkenried gibst du einen leeren Rungenwagen mit und stellst ihn nach
        der Rückkehr zum Entladen an G4.
      </p>
      <p>
        Mit eigener Lok wählst du <b>Übergabe vorbereiten</b>. Ohne Lok wählst
        du am Wagen auf dem Übergabegleis die <b>Übergabelok</b> und die erste
        Station. Mit <b>An Streckenlok übergeben</b> rückt die Lok aus, kuppelt
        an und beginnt die Bremsprobe. Gib Hs Bw im Stellwerk Gw frei. Prüfe
        nach der T 11 die Dreiwegeweiche zum Behandlungsgleis. Halte dieses
        Gleis und den Lokstand für die Rückkehr frei.
      </p>
    </>
  );
}
function ParkVans() {
  return (
    <p>
      Zu Dienstbeginn stehen im Bw Westhafen zwei Reserve-Pwg auf <b>A1</b>.
      Nimm an der Dreiwegeweiche den Kohleast. An der Y-Weiche <b>W63</b> führt
      der linke Ast zur Abstellung, der rechte zum Kohlebansen. Auf <b>A2</b>{' '}
      wartet die T 11 für P 803. Halte <b>U2</b> frei. Zum Umsetzen kuppelst du
      ab, ziehst die Lok hinter die letzte Weiche und fährst über U2 ans andere
      Ende der Gruppe.
    </p>
  );
}
function LocalTransfer() {
  return (
    <>
      <p>
        <b>In Falkenried</b> meldet der Bahnhof Bedarf und abholbereite Wagen an
        Westhafen. Bei Zeitdruck kannst du im Übergabebuch eine{' '}
        <b>Sonderübergabe beantragen</b>. Solange die Lok unterwegs ist, bleibt
        der nächste Auftrag offen. Am Sägewerk warten zwei Rungenwagen für
        Schnittholz, am Güterschuppen ein gedeckter Reservewagen.
      </p>
      <p>
        Lass den Zug einfahren und wechsle zur Rangierfahrt. Kupple die im
        Güterwagenzettel mit „Hier absetzen“ markierten Wagen ab und stelle sie
        den Betrieben zu. Pwg und Durchgangswagen fahren mit der Übergabelok
        weiter. Stelle passende abholbereite Wagen bei. Bereite die Weiterfahrt
        auf einem Übergabegleis vor und melde den Zug an. In Lindenau beginnt
        der Wagenwechsel frühestens um 9 Uhr. Setze auf der Rückfahrt zuerst die
        Wagen für Falkenried ab. Dann kannst du Ladung für Westhafen beistellen.
      </p>
    </>
  );
}
export function TransferRequest() {
  return (
    <>
      <JointTransfer />
      <p>
        <b>Rückfahrt des Dg</b> · Im Übergabebuch siehst du die offenen
        Lokdienste und die Rückzugnummer. Stelle auf einem Gütergleis die
        behandelte Zuglok an die Spitze, direkt dahinter einen Pwg und
        mindestens einen Güterwagen. Nimm Leerwagen oder abholbereite Ladung für
        Bahnhöfe am Rückweg mit. Wähle an der Lok <b>Rückfahrt vorbereiten</b>,
        prüfe die Bremsen und melde den Dg an. Biete ihn dem Nachbarn an und
        stelle nach seiner Zusage die Ausfahrt.
      </p>
      <ParkVans />
      <LocalTransfer />
      <h3>Einzelne Wagen und Sonderfahrten</h3>
      <p>
        Unter <b>Strecke</b> siehst du beim Nachbarn Lager und Gleise. Für eine
        gesonderte Fahrt wählst du unter „Übergabe“ bereitstehende oder gekaufte
        Fahrzeuge aus. Gestrichelte Umrisse kennzeichnen Wagen für offene
        Transporte. <b>Dein Übergabezug</b> zeigt Reihenfolge, Ladung und Länge.
      </p>
    </>
  );
}
