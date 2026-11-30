# ADR 0007 – Umläufe, Signalhalt und abschnittsweise Freigabe

Status: angenommen, 2026-11-30.

Der Spieler benötigt wiederkehrende Übergaben, regelmäßigen Personenverkehr und das Heranfahren der Rangierlok an ein Halt zeigendes Signal. Vorbereitete Fahrstraßen müssen die anschließende Signalbedienung zulassen. Der neuere Nutzerwunsch nach früher Freigabe ersetzt die bisherige vollständige Verriegelung bis zum Stillstand.

Die T3 speichert ein Signalwarteobjekt samt ursprünglichem Ziel. Eine aktive Fahrt endet fünf Meter vor dem nächsten zuständigen geschlossenen Signal. Hauptsignale gelten für Zugfahrten; Gleissperrsignale gelten für beide Betriebsarten. Bei automatischer Weiterfahrt werden Fahrweg und Sicherung erneut geprüft. Im manuellen Modus gelten Festlegen, Signalbedienung und expliziter Start. Signalhebel werden erst für die aktive Durchfahrt verriegelt.

Geräumte Ressourcen werden hinter dem letzten Fahrzeug freigegeben. Nach Räumung aller Weichen/Kreuzungen kann die Fahrstraße bereits während der Fahrt als aufgelöst markiert werden. Der verbleibende Korridor schützt trotzdem die Fahrt und ihren Bremsweg bis zum Stillstand.

Besuchszüge bleiben als externe Verbände mit stabilen IDs gespeichert, nachdem sie physisch vollständig die Grenze geräumt haben. Außerhalb zählen sie nicht als Gleisbelegung. G8.1-Wagen erhalten pro Umlauf neue IDs und Aufträge, die Lok behält ihre ID. T11 und ihre drei Personenwagen wechseln erst außerhalb die Fahrtrichtung. Takte, Wendezeit und Bahnsteighalt verwenden den festen Simulationstakt. Besuchszüge werden nacheinander eingelassen, um Gegenfahrblockaden auf den gemeinsamen Strecken zu vermeiden. Räumlich unabhängige T3-Fahrten bleiben möglich.

Spielstand v7 speichert diese Zustände und rekonstruiert die verbleibenden Sicherungsressourcen. Bekannte v6-Stände werden ohne Positionssprung migriert. Der Personenverkehr startet ausdrücklich durch den Spieler; der bestehende Grundbestand bleibt unverändert.
