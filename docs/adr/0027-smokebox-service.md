# 0027 – Rauchkammerreinigung als eigener Lokdienst

Der Rauchkammerplatz löste bisher eine Reparatur aus. Damit kostete die Reinigung Geld, belegte einen Werkstattplatz und konnte das Wartungsintervall zurücksetzen.

Die Lok sammelt beim Kohleverbrauch separat Lösche und Schlacke. Der Dienst `smokebox` entfernt nur die Lösche am Rauchkammerplatz. Wie bei `deslag` zeigt der Inspektor während der Arbeit den Fortschritt aus der Restzeit an. Die Masse ändert sich erst mit dem Abschluss. Ein Abbruch erhält die ursprüngliche Menge. Es gibt keine zusätzliche Verschleißgrenze.

Die beiden Schuppengleise bleiben für `repair` mit der bisherigen Abrechnung, Wartungsprüfung und Warteschlange zuständig. Fahrziel und Dienst müssen auch bei Rangieraufträgen und beim Laden zusammenpassen. Format 110 speichert den neuen Dienst und die Lösche. Alte Spielstände werden abgewiesen.
