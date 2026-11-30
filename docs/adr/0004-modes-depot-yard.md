# ADR 0004: Betriebsarten, Gleisharfen und Lokdienste

Status: angenommen · 30. November 2026

Die bisher einheitliche Signalerlaubnis hob beim Rangieren Hauptsignale. Der Nutzer wünscht getrennte Rangier-/Zugfahrten, eine geordnete Gleisharfe, ein weiteres Gleis oberhalb Übergabe I sowie Lokschuppen und Bahnsteig mit Wasserkran.

`Consist.movementMode` und `RouteReservation.mode` speichern die Betriebsart autoritativ. Rangierreservierungen überspringen Hauptsignale vollständig; gerichtete Gleissperrsignale bleiben maßgebend. Zugfahrten prüfen beide Signalarten und weisen belegte Ziele ab, statt die Fahrt auf einen Kuppelhalt zu verkürzen. Industrielle und Versorgungswege sind Rangierbereiche. Die Betriebsart bleibt während einer Festlegung unveränderlich. Beide Betriebsarten verwenden dieselbe atomare Reservierung und manuelle Auflösung.

Das gerade Durchfahrgleis wird von beidseitigen Gleisharfen zu drei parallelen Übergaben ergänzt. Die Industrie wurde für einen ausreichend langen Bahnhof nach Osten versetzt. Neun Weichen und vier Stellwerke bleiben vorbereitete Infrastruktur. Alle Schienenbauteile, Radius-/Tangentenprüfungen und Belegungssperren verwenden die neue wirkliche Geometrie.

Lokdienste sind reine Worker-Commands und fester Zeitfortschritt. Standortprüfung erfolgt aus Fahrzeugpositionen, nicht aus UI-Auswahl oder Gebäudenähe. Kohle/Reparatur sind auf die einzelne Lok im Schuppen beschränkt, Wasser zusätzlich auf die Lok am Bahnsteigkran. Kein Dienst während einer Fahrstraßenfestlegung. Laufende Dienste verhindern Bewegung und Kuppeln und bleiben speicherbar.

Format v4 versioniert Betriebsart, Wasser, Lokdienst und neue Topologie. Ein unverändertes v3-Netzarchiv ergänzt die v2-Fixture. Bekannte alte Pfade werden auf die Harfe abgebildet, bestehende v3-Autoritäten als Zugfahrten neu aufgebaut und auf Konflikte geprüft. Sicher nicht übertragbare Zustände werden abgewiesen, ohne den Originalstand zu überschreiben. Kapazitäten und Dienstzeiten sind bewusst vereinfachte Spielparameter.
