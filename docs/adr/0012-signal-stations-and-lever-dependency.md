# ADR 0012 – Signalstellen, Hebelabhängigkeit und ein Schalter je Fahrweg

Status: angenommen, 2026-12-02.

Zugfahrten ab A brauchten zwei unabhängig gezogene Hebel (A und SpW). Wurde nur A gezogen, wartete der Zug vor SpW, obwohl A Fahrt zeigte. Das ist weder historisch stimmig noch gut bedienbar. Zudem führte jedes Stellwerk für denselben Fahrweg getrennte Zug- und Rangierschalter, und Hebel, Schalter und Reiter standen in keiner erkennbaren Ordnung.

Entscheidung:

- **Signalstelle:** Jedes Hauptsignal bildet eine Signalstelle mit Plätzen für Gleissperr- und Vorsignale. Die Zuordnung wird aus den Netzdaten abgeleitet: Ein Gleissperrsignal unmittelbar vor seinem Hauptsignal trägt `trainControlledBy`, die Gleissperrsignale der Gleise einer Gruppenausfahrt ergeben sich aus `groupEdges`, Vorsignale aus `distantFor`. Gleissperrsignale ohne Hauptsignal bilden eigene Signalstellen.
- **Hebelabhängigkeit:** Ein Hauptsignal lässt sich erst freigeben, wenn das Gleissperrsignal seiner Signalstelle (bei Gruppenausfahrten das des abfahrenden Gleises) freigegeben ist. Solange das Hauptsignal mit Fahrstraße freigegeben ist, ist dieses Gleissperrsignal verschlossen. Das entspricht den Verschlüssen mechanischer Stellwerke; ein unmittelbares Mitschalten (wie bei späteren Lichtsignalen) wurde verworfen.
- **Ein Schalter je Fahrweg:** Zug- und Rangierfahrstraße einer Signalstelle mit gleichem Fahrweg erscheinen als ein Schalter. Welche Fahrt entsteht, entscheiden die gezogenen Signale. Ziele, die nur Rangierfahrten erreichen (Rangierhalttafel, stumpfe Anschlüsse), behalten eigene Schalter.
- **Ordnung:** Weichenhebel, Signalhebel, Fahrstraßenschalter und Stellwerksreiter stehen von West nach Ost nach ihrer Lage im Gleisplan.

Die Regeln gelten für jedes künftige Netz ohne Sonderfälle im Code. Spielstandformat und reservierte Abschnitte bleiben unverändert; Spielstände mit dem alten Netz werden als unbekannte Netzversion abgewiesen.
