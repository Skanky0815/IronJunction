# 0028 – Lokschäden und Abschlepplok

Wassermangel, Schlacke, Lösche und Kondensat hatten bisher keine Folgen. Wartung war dadurch nur eine Kostenfrage (#291).

Schäden folgen ausschließlich aus Betriebszuständen, die der Spieler sieht und beeinflusst. Jeder Schaden hat eine Vorwarnung durch den Lokführer. Zufällige Ausfälle sind ausgeschlossen, weil sie sich nicht vermeiden lassen. Kosten entstehen nur durch die Reparatur, die Bahnaufsicht kommentiert, bestraft aber nicht. Damit ersetzt diese Entscheidung den Satz aus ADR 0027, dass Schlacke und Lösche keine Grenze haben.

Eine Lok bleibt erst liegen, wenn sie Weichen, Kreuzungen und Streckenportale geräumt hat. Sonst könnte ein Schaden den Bahnhof so sperren, dass auch die Abschlepplok nicht hineinkommt.

Damit der Betrieb auch mit einer einzigen eigenen Lok lösbar bleibt, liefert jeder Nachbarbahnhof mit eigenem Übergabeverkehr eine Abschlepplok. Sie benutzt Übergabefahrt, Zugmeldung und Fahrstraßen wie jede Lz und erhält nur in der Reihenfolge Vorrang. Eine Sonderfahrt ohne Belegungsprüfung wurde verworfen. Die Anforderung kostet 150 M, die Lok gehört dem Nachbarn und verlässt den Bestand mit der Rückgabe.

Spielstandformat 121 speichert Schaden, Warnungen, Kondensat, Leihlok und Reparaturzeit beim Nachbarn. Ältere Stände werden abgewiesen.

Schäden durch hartes Auffahren kamen mit Format 125 dazu. Dafür bremst die Lok bei Selbstfahrt vor Fahrzeugen und Prellböcken nicht mehr von selbst. Beschädigte Puffer legen die Lok nicht still, weil sie sonst direkt vor den Wagen das Gleis sperren würde. Eine Entgleisung gibt es nicht.
