# ADR 0011 – Mögliche und eingestellte Fahrstraßen trennen

Status: angenommen, 2026-12-01.

Die aus der Weichenlage erkannte Fahrstraße allein reicht als Bedienoberfläche nicht aus: Bei Umstellungen verschwinden bisherige Schalter. Der Spieler möchte alle Fahrstraßenschalter eines Stellwerks dauerhaft sehen.

Ein reiner Katalog leitet alle topologisch möglichen Verbindungen vom gerichteten Startsignal bis zum jeweils nächsten Zielgleis ab. Er enthält gerichtete Gleisfolge und erforderliche Weichenlagen. Aktuelle Weichenstellung, Belegung, Fahraufträge und Signalanforderungen verändern den Katalog nicht. Die vorhandenen Zuordnungen eines Stellwerks zu beliebig vielen Signalen und Weichen bleiben erhalten.

Die eigentliche Erkennung bleibt unabhängig: Nur ein tatsächlich eingestellter, konfliktfreier Fahrweg kann gesperrt werden. Der Command verändert keine Weiche und wird im Worker neu geprüft. Das optional mitgesendete erwartete Ziel verhindert, dass ein zwischenzeitlich anders eingestellter Weg über einen veralteten Schalter gesperrt wird.

Sperren, Auflösen, Reservieren und Signalfreigaben verwenden weiterhin die bestehenden Sicherungsprüfungen. Nicht passende Schalter bleiben sichtbar, sind gesperrt und nennen die benötigten Weichenlagen im Tooltip. Der Katalog ist abgeleitet und benötigt kein neues Spielstandformat. Formate und historische Fixtures bleiben unverändert.

Vorsignalabhängigkeiten und vollständiger Flankenschutz sind Erweiterungen dieses Modells; sie werden durch den Katalog nicht vorweggenommen.
