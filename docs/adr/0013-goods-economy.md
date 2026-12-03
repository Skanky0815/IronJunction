# ADR 0013 – Warenwirtschaft mit Beständen, Bedarfen und Transportaufträgen

Status: angenommen, 2026-12-02.

Bisher bekam jeder Wagen einen festen Lade- oder Entladeauftrag aus seiner Bauart. Waren entstanden und verschwanden dabei ohne Herkunft, und der Betrieb hing nicht vom Zustand der Betriebe ab (#5).

Entscheidung:

- **Betriebe sind Daten** (`industries.ts`): Lager mit Kapazität, Mindest- und Zielbestand, Rezepte, Arbeits- und Verladezeiten. Sägewerk, Schotterwerk, Lindenau und Westhafen laufen über dieselbe Produktionslogik; externe Standorte haben nur kein Anschlussgleis.
- **Kette Bedarf → Transport → Wagenauftrag:** Bedarfe (`CargoDemand`) entstehen aus Lagerständen, Transportaufträge (`TransportOrder`) verbinden Quelle und Ziel, Wagenaufträge (`CargoOrder`) binden eine Teilmenge an einen konkreten Wagen. Je Betrieb, Ware und Art gibt es höchstens einen offenen Bedarf.
- **Reservierungen sind abgeleitet:** Reservierte Ware an der Quelle (`amount − loaded`) und erwartete Ware am Ziel (`amount − delivered`) werden aus den Transportaufträgen berechnet, nicht gespeichert. So können sie nicht auseinanderlaufen.
- **Ware bewegt sich nur durch Ereignisse:** Produktion, Verbrauch, Be- und Entladen in der Ladezone, Beladen in Lindenau beim Bilden der Übergabe und Entladen ins Ziellager bei der Abholung. Die Spielstandprüfung vergleicht je Ware Bestände, Wagenladungen, Erzeugung und Verbrauch mit dem Startzustand (Warenbilanz).
- **Übergabe bleibt fest:** Die G8.1 bringt weiter sechs Wagen mit festen IDs. Sie kommen beladen, wenn ein Transport aus Lindenau Wagen braucht, sonst leer. Westhafen wird logisch über Lindenau bedient.
- **Abbruch:** Ein abgebrochener Transport gibt nicht begonnene Wagen und die unverladene Menge frei; verladene Ware wird zugestellt. Dieselbe Strecke und der Bedarf ruhen danach eine Betriebsstunde.

Verworfen: gespeicherte Reservierungszähler (fehleranfällig) und eine frei zusammengestellte Übergabe (würde die festen Fahrzeugidentitäten der Spielstandprüfung aufbrechen). Spielstandformat v33.
