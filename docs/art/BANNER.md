# GitHub-Banner und Linkvorschau

[PNG öffnen](../../public/social-preview.png)

1200 × 630 Pixel. Die Szene verwendet den normalen GPU-Kartenrenderer mit Gelände, Gleisen, Bahnhof, T11-Personenzug und vorhandenen Gebäuden, Bäumen, Güterwagen, Formsignal und Wasserkran. Es wurden keine neuen Bildassets erzeugt. Die zusätzliche Beschriftung verwendet Systemschriften.

Lokale Reproduktion: `/?aufstellung=t11&fahrplan=aus&banner=1`. Der ausschließlich im Dev-Modus verfügbare Bannerparameter setzt die Kamera, blendet Bedienflächen aus und ergänzt dekorative vorhandene Modelle. Die Simulation bleibt pausiert; die Inszenierung ändert weder Spielstände noch Betriebsfreigaben. Der Wasserkran und das zusätzliche Signal sind reine Kulisse für das Bild. Die Quelle der exportierten Szene liegt in `src/review/promotion.ts`.

Die PNG-Datei unter `public/` wird als Open-Graph- und Twitter-Vorschaubild verwendet. README und GitHub-Social-Preview können dasselbe Motiv verwenden. GitHub übernimmt das Social-Preview-Bild nicht automatisch aus dem Repository; der Upload erfolgt separat in den Repository-Einstellungen nach Grafikabnahme.

Die lokale Vorschau muss vor Veröffentlichung ausdrücklich abgenommen werden. Der frühere Lab-Banner bleibt als ältere Testaufstellung verfügbar.
