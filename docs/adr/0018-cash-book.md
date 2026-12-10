# Kassenbuch mit festen Abrechnungszeitpunkten

## Entscheidung

Geld ist ein eigener Spielzustand (`GameState.ledger`) und ändert sich nur über Buchungen. Jede Buchung trägt Zeit, Art, Betrag, Text und bei Leistungen eine Referenz auf den auslösenden Vorgang. Der Kassenbestand ist Anfangsbestand plus Summe aller Buchungen je Art; das Journal behält nur die letzten Einträge, die Summen bleiben vollständig.

Abgerechnet wird an genau einem Zeitpunkt je Leistung, der in der Simulation ohnehin nur einmal eintritt:

- Fracht beim Abschluss der Wagenzustellung (Entladung am Betrieb oder Übergabe der Ladung an den Nachbarbahnhof), nicht beim Beladen und nicht beim Abschluss eines Transportauftrags. So wird auch eine abgebrochene Lieferung für bereits zugestellte Wagen bezahlt, und kein Wagen kann doppelt zählen.
- Zugleistungen beim Stempeln, denn erst der Stempel bestätigt die Fahrt. Verspätung über der bestehenden Schwelle halbiert den Betrag.
- Kosten bei ihrem Ereignis: Wasser und Reparatur beim Dienststart, Zechenkohle beim Beladen in Lindenau (auch beim Direktkauf in mitgebrachte Wagen). Die Direktlieferung frei Bw ist mit #283 entfallen.
- Unterhalt läuft mit dem Simulationstakt auf und wird stündlich gebucht. Pause hält den Takt an, Tempo ändert nur die Zahl der Takte je Sekunde; beides folgt damit ausschließlich der Betriebszeit.

Die Referenz verhindert zusätzlich eine Doppelbuchung desselben Vorgangs, solange er im Journal steht. Ein erneutes Laden bucht nichts, weil die auslösenden Zustandsübergänge gespeichert sind.

Fahrzeugkosten sind keine Einzelwerte je Fahrzeug, sondern folgen aus der Bauart (Gewicht mal Satz je Tonne). So haben auch künftige Bauarten sofort nachvollziehbare Preise, und Katalog, Kassenbuch und Fahrzeuge zeigen dieselben Werte.

## Grenzen

Keine Fahrzeugbeschaffung, Werkstattkapazität, Personalkosten, Kredite oder Abschreibung. Direktgelieferte Kohle braucht freien Bansenplatz einschließlich bereits geplanter Wagenlieferungen; sie verdrängt keine Transportaufträge. Fremde Fahrzeuge der Streckendienste verursachen keine Kosten. Spielstandformat 39; ältere Stände werden abgewiesen.
