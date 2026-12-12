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
      Das <b>Sägewerk</b> macht aus Rundholz Schnittholz (06–18 Uhr). Rundholz
      kommt am <b>Rundholzgleis</b> an, Schnittholz und Stückgut am{' '}
      <b>Schnittholzgleis</b> neben Halle und Schuppen. Das <b>Schotterwerk</b>{' '}
      bricht Schotter (06–22 Uhr). <b>Lindenau</b> liefert Rundholz, Stückgut,
      Expressgut, Post und Kohle, <b>Westhafen</b> nimmt Schnittholz und
      Schotter ab. Der <b>Güterschuppen</b> verteilt Stückgut, Expressgut und
      Post an den Ort (07–19 Uhr); gedeckte Wagen entladen Stückgut, der PwPost
      Post. Die drei Waren sind getrennte Aufträge und lassen sich nicht
      vertauschen.
    </li>
  );
}

export function GoodsSection() {
  return (
    <Section title="Waren, Betriebe und Aufträge">
      <ul>
        <IndustriesItem />
        <GreetingNote />
        <WagonAssignments />
        <li>
          Wagen ganz in die Ladezone stellen (weiß gekappte Steine an der
          Ladeseite, am Güterschuppen weiße Striche an der Rampe) und{' '}
          <b>abstellen</b>; nach fünf Minuten ohne Lok beginnt die Arbeit in den
          Verladezeiten von selbst. Entladen übernimmt je Wagen eine
          Arbeitskolonne (Sägewerk zwei, sonst eine), sonst „Wartet auf
          Arbeitskolonne“; volles Lager oder Ladeschluss gibt sie frei, den
          Ladeschluss meldet der Anschluss per Funk.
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
        „Fahrzeugkatalog“ im Haupt- oder Pausemenü öffnet den Katalog der
        verfügbaren Lok- und Wagenbauarten mit Ansicht, technischen Daten,
        Kaufpreis und Unterhalt. Über die Wappen grenzt du jede Fahrzeuggruppe
        auf eine Bahnverwaltung ein. <b>Alle</b> hebt den Filter auf.
        Abteilwagen sind nach drei und vier Achsen gruppiert, Durchgangswagen
        bilden eine eigene Familie. Unter „Bauart“ wählst du eine Bauart der
        Familie; Varianten wie mit oder ohne Bremserhaus schaltest du mit den
        beschrifteten Buttons um. Ansicht und Daten folgen der gewählten
        Ausführung. Die Suche findet weiterhin einzelne Gattungen wie C3 oder
        ABC4. Einsetzen lassen sich T 3, T 11, G 3, G 8.1, P 8 und S 9; Werte
        ohne Beleg sind als „Annahme“ markiert. Die preußischen Rungenwagen II d
        5 nehmen Rundholz und Schnittholz auf, der lange Sml A11 Schnittholz.
        Beide fassen im Spiel bis zu 14 t je Ladearbeit. Für die Bremsprüfung
        zählt beim II d 5 nur die Ausführung mit Bremserhaus als Handbremswagen.
        Der vierachsige SSml transportiert bis zu 30 t Schnittholz und besitzt
        immer ein Bremserhaus. Der Gml fasst bis zu 14 t Stückgut oder
        Schnittholz; nur seine Ausführung mit Bremserhaus zählt als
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

function WagonAssignments() {
  return (
    <li>
      Aus Lagerbeständen entstehen Transportaufträge; freie leere Wagen bekommen
      automatisch einen passenden Wagenauftrag. Unterwegs zeigt der Inspektor
      gleiche Transportaufträge zusammengefasst mit Wagenzahl und Ziel. Darunter
      stehen die Wagennummern in Verbandsreihenfolge; die Positionsnummern
      entsprechen der Verbandsliste zum Trennen. Am Zielgleis erscheinen
      Füllstand und Ladearbeiten. Der Wagenbalken zeigt die aktuelle Ladung im
      Verhältnis zur Tragfähigkeit: Beim Beladen wächst er, beim Entladen
      schrumpft er. Nach vollständigem Entladen ist jeder Wagen wieder frei: Im
      Inspektor steht „Leer · frei für neuen Auftrag“ oder bereits der
      Folgeauftrag. Beladene Ausgangswagen behalten ihren Auftrag bis zur
      Übergabe. Erledigte Lieferungen bleiben unter <b>Aufträge</b> und ihre
      Erlöse im <b>Kassenbuch</b> nachvollziehbar. <b>Betriebe</b> zeigt Lager,
      Tagesablauf und Transporte; ein Klick auf einen Betrieb in der Karte
      öffnet ihn dort, das Fadenkreuz neben dem Namen zeigt ihn auf der Karte.
      Über Eingang, Verarbeitung und Ausgang erklärt ein Hinweis die Balken.
      Auch auf der Karte zeigen Rundholz- und Bretterstapel am Sägewerk, der
      Schotterhaufen am Schotterwerk, die Kisten an der Güterrampe und der
      Kohlebansen im Bw den Lagerstand in Stufen von leer bis voll. Ommk und
      Otmmk tragen bis zu 20 t Kohle oder Schotter; der Otmmk besitzt immer ein
      Bremserhaus.
    </li>
  );
}
