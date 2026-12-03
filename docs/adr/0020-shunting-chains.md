# Rangierketten aus Spielerbefehlen

## Entscheidung

Eine Rangierkette ist eine gespeicherte Folge weniger Schrittarten (Fahren, Ankuppeln, Abstellen), die eine eigene Lok nacheinander abarbeitet. Jeder Schritt erzeugt nur die Commands, die der Spieler von Hand senden würde, und unterliegt denselben Sperren, Signal- und Reservierungsprüfungen. Die Kette ersetzt damit keine Sicherungslogik, sondern spart Klicks.

Schritte nennen Wagen über ihre festen Fahrzeug-IDs und Ziele über Gleisposition. Verbands-IDs ändern sich beim Kuppeln und Teilen und eignen sich deshalb nicht als Bezug.

Ein Schritt gilt erst als erledigt, wenn der Zustand der Welt es zeigt (Fahrauftrag regulär beendet, Wagen im Verband, Wagen abgekuppelt). Ein von Hand angehaltener Fahrauftrag pausiert die Kette, statt den Schritt als erledigt zu werten. Fortsetzen beginnt den Schritt neu, weil sich Lage und Fahrweg inzwischen geändert haben können.

Die Kette plant nicht. Ob die Lok schiebt oder zieht und wo sie umsetzt, legt der Spieler über die Reihenfolge der Schritte fest; automatische Planung bleibt #9 vorbehalten.

## Grenzen

Eine Kette je Lok, höchstens 20 Schritte, feste Zielliste statt freier Gleispunkte. Spielstandformat 41.
