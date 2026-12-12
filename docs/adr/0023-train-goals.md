# ADR 0023 – Zugauftrag, Gleiswahl und Rückmeldung des Lokführers

Status: vorgeschlagen, 2026-12-12. Bezug zu #314 und [ADR 0012](0012-signal-stations-and-lever-dependency.md).

## Ausgangslage

Ein fahrplanmäßiger Halt benötigt einen geeigneten Bahnsteig. Eine gesicherte Fahrstraße kann auf ein Gleis ohne Bahnsteig führen. Ein Halt zeigendes Ausfahrsignal kann sich dagegen jederzeit ändern. Der Lokführer muss diese Situationen unterscheiden können.

## Entscheidung

Der Dienst behält Fahrtrichtung, Zielportal und Aufgaben des Umlaufs. Ein Haltepunkt ist ein Zwischenziel. Die Reservierung bestimmt, wie weit der Zug aktuell fahren darf. Die Wahl eines Zwischenziels erteilt keine Fahrerlaubnis.

Im manuellen Stellwerk entscheidet der Spieler. Beim Festlegen einer Einfahrt prüft der nächste erreichbare ankommende Streckenzug die Fahrtrichtung, den nötigen Bahnsteig, die nutzbare Länge und die grundsätzliche Weiterfahrt. Bei bereits festgelegten Wegen erfolgt die Prüfung beim Eintritt ins Netz. Pro Festlegung und Zug entsteht beim ersten gemeinsamen Ereignis höchstens ein Funkspruch. Warten und Laden lösen keines der beiden Ereignisse aus. Auflösen und erneutes Festlegen ermöglichen eine neue Bewertung. Ein geschlossener Folgeabschnitt allein löst keine Beanstandung aus. Ein verfehlter Halt wird erst beim tatsächlichen Erreichen bewertet.

Die Automatik verwendet die gerichteten Bahnsteighalte der Bahnhofsgleise. In der Reihenfolge des Bahnhofs bevorzugt der P nach Osten den ersten, nach Westen den zweiten Bahnsteig. Der D bevorzugt den zweiten. Die übrigen passenden Gleise dienen als Alternativen. Die Disposition plant den gewählten Halt mit ein. Für Überholungen kommen die dafür geeigneten Gütergleise mit beidseitigen Sperrsignalen infrage. Die Prüfung der tatsächlichen Fahrt bleibt bei der bestehenden Reservierungslogik.

## Folgen

Das Netz liefert die Gleiskennungen. Die Reihenfolge im Bahnhof beeinflusst die Präferenz. Die Streckendienste setzen weiterhin konfigurierte Ein- und Ausfahrportale voraus. Erreichbare Bahnsteige werden je Netz, Zulauf, Richtung, Zielportal und Handweichenlage zwischengespeichert. Fahrzeuglänge, Belegung und Reservierungen werden bei der Auswahl neu geprüft. Das Spielstandformat bleibt unverändert.
