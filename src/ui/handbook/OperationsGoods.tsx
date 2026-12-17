import { Section } from './Figure';

function GreetingNote() {
  return (
    <li>
      Klickst du einen Betrieb an, begrüßt dich die zuständige Person und sagt
      kurz, was dort gerade ansteht: abholbereite Wagen, geschlossene Verladung,
      fehlendes Material oder ein volles Lager.
    </li>
  );
}

function IndustriesItem() {
  return (
    <li>
      Plane nach der Zeile <b>Verladung</b> im Tagesablauf. Das <b>Sägewerk</b>{' '}
      lädt von 9 bis 16 Uhr. Rundholz kommt am <b>Rundholzgleis</b> an,
      Schnittholz und Stückgut am <b>Schnittholzgleis</b>. Der{' '}
      <b>Güterschuppen</b> nimmt Stückgut, Expressgut, Seefisch und Post von 9
      bis 12 und von 14 bis 17 Uhr an. In der Mittagspause ruht die Entladung.
      Das <b>Schotterwerk</b> lädt von 10 bis 17 Uhr durch, auch beim
      Schichtwechsel um 14 Uhr. Im <b>Bw</b> werden Kohlewagen nur von 10 bis 15
      Uhr entladen. Loks können rund um die Uhr Kohle aus dem Bansen nehmen.
    </li>
  );
}

function NeighbourHours() {
  return (
    <li>
      <b>Lindenau</b> liefert von 9 bis 17 Uhr Rundholz, Stückgut, Expressgut,
      Post und Kohle. <b>Westhafen</b> nimmt von 10 bis 16 Uhr Schnittholz und
      Schotter ab, auch über Lindenau. Seefisch holst du in dieser Zeit mit
      einer eigenen Übergabe direkt in Westhafen ab. Bei Bedarf stellt der Hafen
      Kühlwagen Nm mit bis zu 15 t bereit. Stelle sie am Güterschuppen ab.
      Später eintreffende Übergaben warten bis zum nächsten Morgen. Beladene
      Abholwagen kannst du nur während der Verladezeit zurückgeben.
    </li>
  );
}

export function GoodsSection() {
  return (
    <Section title="Waren, Betriebe und Aufträge">
      <ul>
        <IndustriesItem />
        <NeighbourHours />
        <GreetingNote />
        <WagonAssignments />
        <li>
          Wagen ganz in die Ladezone stellen (weiß gekappte Steine an der
          Ladeseite, am Güterschuppen weiße Striche an der Rampe) und{' '}
          <b>abstellen</b>; nach fünf Minuten ohne Lok beginnt die Arbeit in den
          Verladezeiten von selbst. Eine Kolonne arbeitet jeweils an einem
          Wagen. Bei offenen Wagen zeigen Holzstapel und Schüttgut den
          Füllstand. Ommk und Otmmk öffnen zur Kohleentladung auf der Ladeseite.
          Unter „Betriebe“ siehst du, wie viele Kolonnen im Einsatz oder frei
          sind und wie viele Wagen warten. Bei vollem Lager oder Ladeschluss
          wird die Kolonne wieder frei. Der Anschluss meldet Ladeschluss per
          Funk.
        </li>
        <QuarryInstructions />
      </ul>
    </Section>
  );
}

export function CatalogSection() {
  return (
    <Section title="Fahrzeugkatalog">
      <p>
        Im Haupt- oder Pausemenü zeigt der „Fahrzeugkatalog“ Bauarten,
        technische Daten, Kaufpreis und Unterhalt. Wappen filtern nach
        Bahnverwaltung. <b>Alle</b> hebt den Filter auf. Abteilwagen sind nach
        drei und vier Achsen gruppiert, Durchgangswagen bilden eine eigene
        Familie. Unter „Bauart“ wählst du eine Bauart der Familie; Varianten wie
        mit oder ohne Bremserhaus schaltest du mit den beschrifteten Buttons um.
        Ansicht und Daten folgen der gewählten Ausführung. Der Kesselwagen P
        fährt nur im Durchgangsverkehr mit. Die Suche findet weiterhin einzelne
        Gattungen wie C3 oder ABC4. Einsetzen lassen sich T 3, T 11, T 16.1, G
        3, G 8.1, G 10, P 8 und S 9. Die T 16.1 eignet sich für schweres
        Rangieren, Übergaben und Lokzüge. Werte ohne Beleg sind als „Annahme“
        markiert. Die preußischen Rungenwagen II d 5 nehmen Rundholz und
        Schnittholz auf, der lange Sml A11 Schnittholz. Beide fassen im Spiel
        bis zu 14 t je Ladearbeit. Für die Bremsprüfung zählt beim II d 5 nur
        die Ausführung mit Bremserhaus als Handbremswagen. Der vierachsige SSml
        transportiert bis zu 30 t Schnittholz und besitzt immer ein Bremserhaus.
        Auch der Sml (Ru) nimmt Schnittholz und Rundholz auf. Gedeckte Wagen
        nehmen kein Schnittholz auf. Der G A2 fasst bis zu 10 t Stückgut, der
        Gml bis zu 14 t. Beim Gml zählt nur die Ausführung mit Bremserhaus als
        Handbremswagen. Der dreiachsige G II c 13 hat immer ein Bremserhaus und
        fasst bis zu 14 t Stückgut oder 8 t Expressgut. Der PwPost fasst bis zu
        3 t Post.
      </p>
    </Section>
  );
}

function QuarryInstructions() {
  return (
    <li>
      Am Schotterwerk eine eigene Lok mit angekuppelten offenen Wagen und
      Schotterauftrag auswählen und auf das Werk klicken. Der Verband stellt die
      Wagen einzeln unter den mittleren Auslauf, belädt sie im Stand und rückt
      nach geschlossenem Schieber weiter. W11 vorher auf Verladegleis stellen.
      Emil Kroll meldet sich, sobald der erste Schotter in den Wagen fällt, und
      erneut, wenn alle Wagen beladen sind. Fehlt Vorrat oder ist die
      Verladezeit vorbei, wartet der Verband. „Anhalten“ schließt den Schieber.
      Die Teilbeladung bleibt erhalten. Erneut auf das Werk klicken setzt die
      offenen Aufträge fort.
    </li>
  );
}

function KleinwaldeStores() {
  return (
    <>
      In Kleinwalde versorgt die Ladestraße das Dorf mit Kohle. An der Rampe
      können Kartoffeln und Getreidesäcke bereitgestellt werden, während noch
      Stückgut fehlt. Am Holzplatz passen auch HH-Drehschemelpaare zwischen die
      Grenzsteine. Prüfe bei teilweise aktiven Betrieben die einzelnen Vorgänge
      unter „Verarbeitung“. In Kleinwalde zeigen Kisten und Fässer das Stückgut,
      braune Säcke die Kartoffeln und helle Säcke mit rotem Streifen das
      Getreide. Holzstapel und Kohlehaufen zeigen den jeweiligen Lagerstand.
    </>
  );
}

function WagonAssignments() {
  return (
    <li>
      Unter <b>Aufträge → Transporte</b> stehen offene Aufträge mit gleicher
      Fracht und gleichem Ziel in einer Karte. Öffne bei Bedarf die
      Teilaufträge. In Falkenried wählst du über <b>Wagen zuweisen</b> einen
      Leerwagen und bestätigst die Menge. Die Restmenge bleibt offen. Der
      Wageninspektor zeigt Frachtziel und nächsten Lade- oder Entladeort.
      Unterwegs fasst er gleiche Aufträge zusammen und nummeriert die Wagen wie
      in der Verbandsliste. Am Zielgleis zeigt der Wagenbalken die Ladung. Nach
      vollständigem Entladen steht im Inspektor „Leer · frei für neuen Auftrag“.
      In Kleinwalde folgen Wagenaufträge der Anleitung. Beladene Ausgangswagen
      behalten ihren Auftrag bis zur Übergabe. Erledigte Lieferungen bleiben
      unter <b>Aufträge</b> und ihre Erlöse im <b>Kassenbuch</b>{' '}
      nachvollziehbar. <b>Betriebe</b> zeigt Lager, Tagesablauf und Transporte;
      ein Klick auf einen Betrieb in der Karte öffnet ihn dort, das Fadenkreuz
      neben dem Namen zeigt ihn auf der Karte. Über Eingang, Verarbeitung und
      Ausgang erklärt ein Hinweis die Balken. <KleinwaldeStores /> Am Sägewerk
      zeigen Polter, Bretterstapel und Kisten die Bestände an Rundholz,
      Schnittholz und Stückgut. Auch die Halden am Schotterwerk, das Stückgut
      auf der Güterrampe und der Kohlebansen im Bw zeigen den Lagerstand in
      Stufen von leer bis voll. Der kurze Omk[u] lädt bis zu 15 t Kohle in
      Lindenau oder 15 t Schotter am Schotterwerk. Seine Handbremse lässt sich
      in der Ausführung mit offenem Bremserhaus besetzen. Der Kr schützt Kalk
      vor Nässe und hat keinen örtlichen Ladeauftrag. Ommk und Otmmk tragen bis
      zu 20 t Kohle oder Schotter. Der Otmmk besitzt immer ein Bremserhaus.
    </li>
  );
}
