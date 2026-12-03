# ADR 0014 – Portale an Streckenenden

Status: angenommen, 2026-12-03.

Züge erscheinen und verschwinden an den Streckenenden nach Westhafen und Lindenau. Diese Enden waren nirgends beschrieben: Die Kamera erkannte sie indirekt als Gleisenden ohne Prellbock und hielt pauschal 500 m Abstand, der Verkehrscode verweist fest auf die Kanten `lead`/`approachEast` und die Seiten `west`/`east` (#38).

Entscheidung:

- **Portal im Netz** (`Network.portals`, `world-portals.ts`): ID, Name, Gleisende (Kante, Position am äußeren Ende, Richtung nach außen), Zone, zugehöriger Streckenblock und verknüpfte Szene. Die Verknüpfung ist heute virtuell (`{ kind: 'virtual', neighbourId }` für Westhafen und Lindenau) und kann später auf eine echte Szene zeigen (`{ kind: 'scene', sceneId, portalId }`).
- **Zone statt Pauschalabstand:** In den letzten `zone` Metern vor dem Portal erscheinen und verschwinden Züge (heute 220 m, wie die bisherige Grenzzone des Verkehrs). Jeder zugelassene Zug muss in die Zone passen; die Kamera hält die Zone plus 30 m Rand verdeckt. Der Anlagenbereich hat weiter Vorrang.
- **Prüfung beim Aufbau:** `portalIssues` verlangt ein freies Gleisende, einen bekannten Streckenblock, eindeutige IDs und eine positive Zone; das Netz wird sonst nicht erzeugt. Spielstände tragen das Netz und werden bei abweichenden Portalen abgewiesen. Spielstandformat v35.
- **Portal-IDs entsprechen den Seiten** `west`/`east`. So kann der Verkehr in einem zweiten Schritt Einsetzen, Einfahren, Ausfahren, Archivieren und die Nachbarannahme über das Portal statt über feste Kanten führen, ohne das Format der Verbände zu ändern.

Verworfen: Streckenenden weiter aus der Gleistopologie ableiten (nicht unterscheidbar von künftigen Gleisenden ohne Prellbock und ohne Verknüpfung) und ein fester Kameraabstand (unabhängig von der tatsächlichen Zuglänge).
