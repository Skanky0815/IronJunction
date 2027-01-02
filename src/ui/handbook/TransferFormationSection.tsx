import { useState } from 'react';
import { FormationExamples } from './FormationExamples';
import { Section } from './Figure';

export function TransferFormationSection() {
  const [illustrated, setIllustrated] = useState(false);
  return (
    <Section
      id="zugbildung"
      title="Eigene Übergaben · Zugbildung und Bremser"
      onToggle={(event) => setIllustrated(event.currentTarget.open)}
    >
      <FormationPosition />
      {illustrated && <FormationExamples kind="position" />}
      <FormationPulled />
      <FormationBrakes />
      <p>
        Besetzte Bremswagen verteilst du über den ganzen Zug: höchstens acht
        ungebremste Wagenachsen hintereinander. Am Zugschluss gilt zusätzlich
        eine streckenabhängige Grenze; die Prüfung nennt die zulässige
        Achsenzahl. Auf Strecken mit mehr als 5 ‰ Gefälle verlangt das Spiel
        eine bediente Bremse am letzten Wagen. Eine ausreichende Bremssumme
        allein genügt deshalb nicht.
      </p>
      {illustrated && <FormationExamples kind="brakes" />}
      <FormationDecision />
    </Section>
  );
}

function FormationBrakes() {
  return (
    <>
      <FormationCrew />
      <p>
        Die nötige Bremserzahl hängt von{' '}
        <b>Gesamtgewicht einschließlich Lok und Ladung</b>,
        Streckengeschwindigkeit, Gefälle und Bremsausrüstung ab. Im Spiel
        beträgt das erforderliche Bremsgewicht bei 30 km/h in der Ebene 30 % der
        Zugmasse. Beispiel: 100 t Zugmasse benötigen 30 t Bremsgewicht. Liefert
        die Lok 18 t, fehlen 12 t: Dafür sind mindestens zwei besetzte
        Handbremsen mit jeweils 10 t nötig. Für eine günstige Verteilung können
        weitere Bremser erforderlich sein. Jede km/h mehr verlangt einen halben
        Prozentpunkt mehr, bei 50 km/h also 40 %. Die Prüfung zeigt, wie schnell
        der Zug mit den gewählten Bremsern fahren darf.
      </p>
      <p>
        Diese Bremsgewichte und die Acht-Achsen-Grenze sind vereinfachte
        Spielregeln. Bremserzahl und Wagenzahl sind nicht gleichzusetzen: Ein
        schwer beladener Zug kann mehr besetzte Bremsen brauchen als derselbe
        leere Zug.
      </p>
    </>
  );
}

function ReturnFormation() {
  return (
    <p>
      Für die Rückfahrt wählst du die Wagen am Nachbarbahnhof per Häkchen. Ziehe
      das Wagenbild an die gewünschte Stelle. Mit der Tastatur erreichst du die
      Pfeile für <b>nach vorn</b> und <b>nach hinten</b> per Tab. Platz 1 liegt
      direkt hinter Lok oder Tender. Unter dem Wagennamen teilst du einen
      Bremser ein. Mit <b>×</b> nimmst du den Wagen samt Bremser aus der
      Planung. Die Prüfung aktualisiert sich sofort. Erst beim Anmelden werden
      Bremser und Strafe gebucht.
    </p>
  );
}

function FormationDecision() {
  return (
    <>
      <p>
        <b>Zug korrigieren</b> beendet die Anmeldung ohne Kosten; anschließend
        umrangieren, Bremsen besetzen oder Wagen absetzen. Mit der Bestätigung
        trotz Verstößen akzeptierst du die vorher angezeigte Summe: geschobene
        Übergabe 150 M, Pwg-Stellung 100 M, fehlendes Bremsgewicht 150 M,
        Bremsverteilung 100 M und Zugschluss 100 M. Die Beträge sind Spielwerte.
        Gebucht wird einmalig beim tatsächlichen Verlassen des Bahnhofs, nicht
        beim Anmelden. Bei einer Strafbuchung meldet sich der Beamte der
        Bahnaufsicht mit Zugnummer, Verstößen und Betrag; die Meldung findest du
        unter „Meldungen → Warnungen“. Abbrechen und Abmelden kosten nichts;
        sind die Verstöße bis zur Ausfahrt behoben, entfällt die Strafe.
      </p>
      <p>
        Ändern sich Reihung, Ladung, Bremserbesetzung oder
        Streckenanforderungen, gilt eine alte Zustimmung nicht für neue
        Verstöße. Der Zug hält zur erneuten Prüfung an. Nach dem Halt{' '}
        <b>Zugbildung erneut prüfen</b> wählen. Freie Fahrwege, gültige
        Wagenaufträge und Signale bleiben unabhängig davon erforderlich.
      </p>
      <ReturnFormation />
    </>
  );
}

function FormationCrew() {
  return (
    <p>
      Setze auf der Fahrzeugkarte das Häkchen bei <b>Bremser</b>. Das gilt für
      Hin- und Rückfahrt. Scrolle bei langen Zügen seitwärts zu den weiteren
      Wagen. Nur Karten mit bedienbarer Handbremse bieten die Auswahl an. Eine
      neue Anmeldung beginnt ohne Vorauswahl. Jeder eingeteilte Bremser kostet 5
      M pro eigener ausgehender Übergabe (Spielwert), unabhängig von Wagenzahl
      und Beladung. Personal, mögliche Strafe und Gesamtkosten stehen vor dem
      Start im Dialog. Gebucht wird erst bei tatsächlicher Ausfahrt unter
      Personal im Kassenbuch. Die Handbremse zählt erst mit Besetzung, ob auf
      einer offenen Bremserbühne oder im Bremserhaus. Beim Kühlwagen Nm bringt
      das zum Beispiel 10 t Bremsgewicht. Eine vorhandene durchgehende Bremse
      wirkt auch ohne Bremser. Die Anzeige nennt je Fahrzeug den Beitrag sowie
      die erforderliche und vorhandene Summe.
    </p>
  );
}

function FormationPulled() {
  return (
    <p>
      Zum Nachbarbahnhof fährt die Übergabe <b>gezogen</b>: In Abfahrtrichtung
      steht die Zuglok vorn. Ob sie Schornstein oder Tender voraus fährt, ist
      gleich. Schiebt die Lok die Wagen aus dem Bahnhof, meldet die Prüfung „Die
      Übergabe wird geschoben“. Beim Rangieren darfst du Wagen dagegen straffrei
      schieben, auch auf das Übergabegleis; vor der Anmeldung die Lok umsetzen.
    </p>
  );
}

function FormationPosition() {
  return (
    <p>
      Unter <b>Übergabe vorbereiten</b> im Lokinspektor prüfst du den
      tatsächlichen Lokverband. Bei Güterwagen gehört der{' '}
      <b>Pwg unmittelbar hinter die Lok beziehungsweise den Tender</b>. Auch der
      bayerische Pg (Pwg Bay 06) erfüllt diese Aufgabe. Lok → Güterwagen → Pwg
      ist falsch. Eine Lok allein benötigt keinen Pwg und keine Wagenbremser.
    </p>
  );
}
