# ADR 0012 – Signalstellen, Hebelabhängigkeit und ein Schalter je Fahrweg

Status: angenommen, 2026-12-02.

Steht ein Gleissperrsignal unmittelbar vor einem Hauptsignal, brauchte eine Zugfahrt bisher zwei unabhängig gezogene Hebel. Wurde nur das Hauptsignal gezogen, wartete der Zug vor dem Gleissperrsignal, obwohl das Hauptsignal dahinter Fahrt zeigte. Das ist weder historisch stimmig noch gut bedienbar. Außerdem führte jedes Stellwerk für denselben Fahrweg getrennte Zug- und Rangierschalter, und Hebel, Schalter und Stellwerksreiter standen in keiner erkennbaren Ordnung.

Entscheidung:

- **Signalstelle:** Jedes Hauptsignal bildet mit seinen Gleissperr- und Vorsignalen eine Signalstelle. Die Zuordnung ergibt sich allein aus den Netzdaten: ein unmittelbar vorgelagertes, kombiniertes Gleissperrsignal (`trainControlledBy`), die Gleissperrsignale der Gleise einer Gruppenausfahrt (`groupEdges`) und Vorsignale (`distantFor`). Gleissperrsignale ohne Hauptsignal bilden eigene Signalstellen.
- **Hebelabhängigkeit:** Ein Hauptsignal lässt sich erst freigeben, wenn das Gleissperrsignal seiner Signalstelle freigegeben ist; bei Gruppenausfahrten zählt das Gleissperrsignal des abfahrenden Gleises. Solange das Hauptsignal Fahrt zeigt, ist dieses Gleissperrsignal verschlossen. Das entspricht den Verschlüssen mechanischer Stellwerke; ein unmittelbares Mitschalten des Gleissperrsignals, wie bei späteren Lichtsignalen, wurde verworfen.
- **Ein Schalter je Fahrweg:** Zug- und Rangierfahrstraße einer Signalstelle mit gleichem Fahrweg erscheinen als ein Schalter. Der Schalter sichert den gemeinsamen Weg ohne Fahrerlaubnis. Bei freiem Zulauf darf er bis zur ersten erreichbaren Kupplung im Zielblock reichen. Die Belegung sperrt weiterhin die Zugfreigabe. Bei der Übernahme prüft die Simulation den konkreten Verband und seinen gesamten Fahrabschnitt erneut. Welche Fahrt entsteht, entscheiden die gezogenen Signale: nur das Gleissperrsignal ergibt eine Rangierfahrt, zusätzlich das Hauptsignal eine Zugfahrt. Ziele, die nur Rangierfahrten erreichen (Rangierhalttafeln, stumpfe Anschlüsse), behalten eigene Schalter.
- **Ordnung und Kennzeichnung:** Weichenhebel, Signalhebel, Fahrstraßenschalter und Stellwerksreiter stehen von West nach Ost nach ihrer Lage im Gleisplan. Automatisch gesteuerte Stellwerke sind sichtbar gekennzeichnet.

Die Regeln gelten für jedes Netz und kommen ohne Signal- oder Stellwerkskennungen als Sonderfälle im Code aus. Spielstandformat und reservierte Abschnitte bleiben unverändert; ändert sich dabei das Netz, werden ältere Spielstände als unbekannte Netzversion abgewiesen.
