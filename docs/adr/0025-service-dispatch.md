# 0025 Zugmeldung für ausfahrende Dienste

Im manuellen Stellwerk entscheidet der Spieler für jeden Besuch über die Anfrage beim Ziel. Die Einfahrt und die Weiterfahrt benutzen unabhängige Zustimmungen. Eine vorbereitete Fahrstraße kann noch ohne Zug existieren und darf deshalb keinen Aufnahmeplatz beanspruchen.

Der Dienst bestimmt das Ziel über `exitLineOf`. Der Befehl überprüft Besuch, Verband und Richtung. Jede Strecke führt offene Anfragen in Reihenfolge und reserviert bei der Zusage einen der gleichwertigen Plätze. Die Fahrterlaubnis wird bei der Übernahme der Fahrstraße und der Reservierung erneut geprüft. Eigene Übergaben behalten ihre zusätzliche Zugbildungsprüfung.
