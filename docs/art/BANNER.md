# GitHub-Banner und Linkvorschau

[PNG öffnen](../../public/social-preview.png)

1200 × 630 Pixel. Die Aufnahme zeigt die aktuelle Bahnhofsszene mit Empfangsgebäude, Güterschuppen, Bahnsteigen und T11-Personenzug aus dem normalen GPU-Kartenrenderer. Es werden keine zusätzlichen Kulissenobjekte eingesetzt. Die Beschriftung verwendet Systemschriften. Das Titelbild der Landingpage zeigt dieselbe Szene ohne Beschriftung.

Lokale Reproduktion: `/spiel.html?aufstellung=t11&fahrplan=aus&banner=1`. Der ausschließlich im Dev-Modus verfügbare Bannerparameter setzt die Kamera und blendet Bedienflächen aus. Ohne Schrift wird dasselbe Motiv über `aufnahme=titel` eingerahmt. Die Aufstellung ändert weder Spielstände noch Betriebsfreigaben. Die Bildquelle liegt in `src/review/landing-capture.ts`, die Beschriftung in `src/review/promotion-export.ts`.

Die PNG-Datei unter `public/` wird als Open-Graph- und Twitter-Vorschaubild verwendet. README und GitHub-Social-Preview können dasselbe Motiv verwenden. GitHub übernimmt das Social-Preview-Bild nicht automatisch aus dem Repository; der Upload erfolgt separat in den Repository-Einstellungen nach Grafikabnahme.

Die lokale Vorschau muss vor Veröffentlichung ausdrücklich abgenommen werden. Der frühere Lab-Banner bleibt als ältere Testaufstellung verfügbar.
