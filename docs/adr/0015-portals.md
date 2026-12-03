# ADR 0015 – Portale an Streckenenden

Status: angenommen, 2026-12-03.

Züge erscheinen und verschwinden an den Streckenenden nach Westhafen und Lindenau. Diese Enden waren nirgends beschrieben: Die Kamera erkannte sie indirekt als Gleisenden ohne Prellbock und hielt pauschal 500 m Abstand, der Verkehrscode verweist fest auf die Kanten `lead`/`approachEast` und die Seiten `west`/`east` (#38).

Entscheidung:

- **Portal im Netz** (`Network.portals`, `world-portals.ts`): ID, Name, Gleisende (Kante, Position am äußeren Ende, Richtung nach außen), Zone, zugehöriger Streckenblock und verknüpfte Szene. Die Verknüpfung ist heute virtuell (`{ kind: 'virtual', neighbourId }` für Westhafen und Lindenau) und kann später auf eine echte Szene zeigen (`{ kind: 'scene', sceneId, portalId }`).
- **Zone statt Pauschalabstand:** In den letzten `zone` Metern vor dem Portal erscheinen und verschwinden Züge (heute 220 m, wie die bisherige Grenzzone des Verkehrs). Jeder zugelassene Zug muss in die Zone passen; die Kamera hält die Zone plus 30 m Rand verdeckt. Der Anlagenbereich hat weiter Vorrang.
- **Prüfung beim Aufbau:** `portalIssues` verlangt ein freies Gleisende, einen bekannten Streckenblock, eindeutige IDs und eine positive Zone; das Netz wird sonst nicht erzeugt. Spielstände tragen das Netz und werden bei abweichenden Portalen abgewiesen. Spielstandformat v35.
- **Verkehr über Portale:** Jede Zugleistung nennt die Portale an ihrem West- und Ostende (`ServiceLine.ends`); ein westwärts fahrender Zug fährt am Ostende ein und am Westende hinaus. Einsetzen, Einfahren, Ausfahrt bis zur Streckengrenze, Archivieren und Zonenprüfung laufen über das Portal, `Consist.offstage` ist die Portal-ID. Nachbarbahnhöfe werden über die Verknüpfung gefunden (`neighbourOf`).
- **Netz statt Code:** Streckenblöcke (`Network.lines`) und das Merkmal „nur Rangierfahrt“ (`TrackEdge.shuntOnly`) sind Netzdaten. Die Fahrwegmodelle für die Konfliktprüfung werden als Wege zwischen den Halteplätzen aus dem Netz berechnet (`station-moves.ts`, `station-routes.ts`); die Halteplätze selbst (Bahnsteig, Zustellgleis, Umsetzhalte) bleiben Anlagendaten von Falkenried (`station-stops.ts`). Die Reichsbahn-Nummernregel bleibt eine Regel der Fahrtrichtung.
- **Nachweis:** Ein Testnetz macht das Werksgleis zum Schotterwerk zur Strecke Nord mit eigenem Portal; ein Personenzug fährt von dort nach Westhafen und zurück, ohne Codeänderung außerhalb von Netz und Leistungsbeschreibung (`tests/integration/third-portal.test.ts`). Spielstandformat v38.

Verworfen: Streckenenden weiter aus der Gleistopologie ableiten (nicht unterscheidbar von künftigen Gleisenden ohne Prellbock und ohne Verknüpfung) und ein fester Kameraabstand (unabhängig von der tatsächlichen Zuglänge).
