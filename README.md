# Dampf und Eisen

[![Dampf und Eisen: Personenzug am Bahnhof Falkenried](public/social-preview.png)](https://skanky0815.github.io/IronJunction/)

[![Prüfung auf main](https://github.com/Skanky0815/IronJunction/actions/workflows/pages.yml/badge.svg?branch=main&event=push)](https://github.com/Skanky0815/IronJunction/actions/workflows/pages.yml)
[![Veröffentlichte Spielversion](https://img.shields.io/github/v/release/Skanky0815/IronJunction?label=Release&color=58b879)](https://github.com/Skanky0815/IronJunction/releases)

[![React – Oberfläche](https://img.shields.io/badge/React-Oberfl%C3%A4che-61DAFB?logo=react&logoColor=black)](https://react.dev/) [![Three.js – Darstellung](https://img.shields.io/badge/Three.js-Darstellung-333333?logo=threedotjs&logoColor=white)](https://threejs.org/) [![TypeScript – Sprache](https://img.shields.io/badge/TypeScript-Sprache-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/) [![Vite – Build](https://img.shields.io/badge/Vite-Build-646CFF?logo=vite&logoColor=white)](https://vite.dev/) [![pnpm – Paketverwaltung](https://img.shields.io/badge/pnpm-Paketverwaltung-F69220?logo=pnpm&logoColor=white)](#voraussetzungen)

In dieser fiktiven Nachkriegsgeschichte bleiben die Länderbahnen eigenständig. Im preußischen Falkenried rangierst du um 1920 mit der T 3, stellst Güterwagen zu und belädst sie. Du fertigst Übergaben der G 8.1 und Personenzüge der T 11 ab. Mechanische Hebelstellwerke, Formsignale, Bremswege und Fahrstraßen sichern den Betrieb. Spielbarer Prototyp ohne Backend, Konto oder externe Assets; Spielstände liegen im Browser.

**[Im Browser spielen](https://skanky0815.github.io/IronJunction/)** · Anleitung im Spiel unter **Handbuch** · [Releases](https://github.com/Skanky0815/IronJunction/releases)

## Voraussetzungen

- Browser mit WebGL 2 für die Karte und das Testgleis
- Node.js 22.12+ oder 24+ (siehe `engines` in [package.json](package.json))
- pnpm 11 über Corepack (`packageManager` in [package.json](package.json)); die eingecheckte `pnpm-lock.yaml` ist die maßgebliche Abhängigkeitssperre

Ist `pnpm` nicht im `PATH`, lassen sich alle Befehle als `corepack pnpm …` ausführen.

## Installation und Start

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Mit laufendem Entwicklungsserver sind die [Startseite](http://127.0.0.1:5173/), das [Spiel](http://127.0.0.1:5173/spiel.html) und das [Testgleis](http://127.0.0.1:5173/asset-lab.html) lokal erreichbar. Vite lädt Änderungen automatisch nach. Änderungen am Worker starten die Simulation neu.

## Gemeinsame Partie (Prototyp)

```bash
pnpm server
```

Der Server verbindet zwei Browser zu einer Partie auf zwei benachbarten Stationsleveln. Er hört auf `ws://127.0.0.1:5190` und legt Partien unter `.linked-matches/` ab. `LINKED_HOST`, `LINKED_PORT` und `LINKED_DATA` ändern Adresse und Ablage. Im Entwicklungsserver erscheint dann im Menü „Gemeinsam spielen“. Gebaute Fassungen zeigen den Eintrag nur, wenn beim Build `VITE_LINKED_SERVER` gesetzt war.

`pnpm build:server` erzeugt `dist-server/server.mjs`, eine einzelne Datei ohne weitere Abhängigkeiten für Node 22. Für den Betrieb im Internet braucht sie einen vorgeschalteten Webserver mit TLS (`wss://`) und einen dauerhaften Ordner.

| Variable             | Bedeutung                                                       |
| -------------------- | --------------------------------------------------------------- |
| `LINKED_ORIGINS`     | Erlaubte Herkunft der Spielseite, mehrere durch Komma getrennt  |
| `LINKED_MAX_PLAYERS` | Höchstzahl gleichzeitiger Verbindungen, sonst 100               |
| `LINKED_KEEP_DAYS`   | Tage, nach denen unbenutzte Partien gelöscht werden, sonst 30   |
| `PORT`               | Port, wenn `LINKED_PORT` fehlt; viele Anbieter geben ihn so vor |

### Server in Laravel

Unter `server/` liegt dieselbe Streckenstelle als Laravel-Anwendung. Sie spricht dasselbe Protokoll, hört auf derselben Adresse und versteht dieselben Variablen, legt Partien aber in einer Datenbank ab (`DB_CONNECTION`, `DB_DATABASE`, sonst SQLite in `server/database/`). Partien aus `.linked-matches/` übernimmt sie nicht. Nötig sind PHP 8.4 und Composer. Es läuft immer nur einer der beiden Server.

```bash
composer --working-dir=server setup
pnpm server:laravel
```

`match:serve` ist ein dauerhaft laufender Prozess. Im Betrieb braucht er eine Prozessüberwachung, die ihn nach einem Abbruch neu startet, und wie der Node-Server einen vorgeschalteten Webserver mit TLS. `composer --working-dir=server test` führt die Tests aus.

## Kartendarstellung und Testgleis

Karte und Testgleis verwenden jeweils einen Three.js-Renderer mit WebGL 2. Gelände, Fahrzeuge und Gebäude teilen sich den Tiefenpuffer. Canvas 2D liefert Texturen für flache Zeichnungen und Texte. Im Testgleis lassen sich die Modelle der Karte aus verschiedenen Blickwinkeln und in unterschiedlichen Animationszuständen prüfen.

Für Leistungsmessungen stehen nach dem Kartenaufbau am Element `[data-testid="world-map"]` folgende Werte zur Verfügung.

| Attribut             | Messwert                                                                                              |
| -------------------- | ----------------------------------------------------------------------------------------------------- |
| `data-render-cpu-ms` | Synchrone Renderzeit des zuletzt gezeichneten Bildes in Millisekunden                                 |
| `data-peak-frame-ms` | Längste synchrone Laufzeit der Kartenaktualisierung in Millisekunden seit Abschluss des Kartenaufbaus |
| `data-slow-frames`   | Anzahl der Kartenaktualisierungen ab 50 ms seit Abschluss des Kartenaufbaus                           |

Die Werte erfassen weder die Wartezeit zwischen Bildern noch die gesamte GPU-Laufzeit. Details zu Kamera, Schatten und Zeichenaufrufen stehen in [Modulare Grafik](docs/MODULAR_GRAPHICS.md).

## Build

```sh
pnpm build
```

Das Ergebnis in `dist/` kann von einem beliebigen lokalen HTTP-Server bereitgestellt werden; `file://` unterstützt Worker nicht zuverlässig. Einen Service Worker zur Offline-Installation gibt es nicht. Für GitHub Pages wird mit `pnpm build --base=/IronJunction/` gebaut, damit JavaScript, Web Worker und Grafikmodule unter der Unteradresse laden ([Vite-Anleitung für GitHub Pages](https://vite.dev/guide/static-deploy.html#github-pages)).

## Prüfen und Tests

```sh
pnpm format:check
pnpm typecheck
pnpm lint
pnpm test
pnpm build
pnpm exec playwright install chromium
pnpm test:e2e
```

Vitest prüft die Simulation, Spielstände und Darstellung. Die Oberflächentests unter `tests/ui` verwenden React Testing Library. Playwright prüft im echten Browser unter anderem die Kamera, Karteninteraktionen, das Testgleis, das Layout und das Speichern. Über `openTestLevel` laden Browsertests gezielt vorbereitete Situationen aus `src/test-levels`. Diese Testebenen bleiben aus dem Produktionsbuild ausgeschlossen.

Lokal verwendet Playwright den Vite-Entwicklungsserver. Mit `E2E_PORT` lässt sich ein eigener Port wählen. `CI=1 pnpm test:e2e` baut die Testversion in `dist-e2e/` und führt die Tests mit `vite preview` aus. Standardmäßig läuft dabei ein Worker. Mit `E2E_WORKERS` lässt sich die Anzahl anpassen.

Der Workflow [pages.yml](.github/workflows/pages.yml) prüft Typen, Lint, Format und Build. Die UI-Tests laufen separat, die Logiktests in vier Gruppen und die Browsertests in acht Gruppen. [test-shard.mjs](scripts/test-shard.mjs) verteilt die Testdateien nach den Laufzeiten in [durations.json](tests/durations.json), gemittelten Sekunden aus Actions-Läufen. Neue Dateien laufen ohne Eintrag mit. Ein Eintrag lohnt sich für lange Dateien oder wenn eine Gruppe deutlich länger braucht als die anderen. Playwright zeichnet dort erst den zweiten Versuch eines fehlgeschlagenen Tests auf. [ci-changes.mjs](scripts/ci-changes.mjs) entscheidet anhand der geänderten Dateien, ob die Browsertests erforderlich sind. Bei einem Playwright-Update müssen Image-Tag und `PLAYWRIGHT_VERSION` in `pages.yml` zur Version im Lockfile passen. Ein Push auf `main` startet die Prüfung.

Veröffentlicht wird nur über ein Release: In GitHub unter Actions den Workflow [Release](.github/workflows/release.yml) auf `main` starten, `auto` lassen oder `patch`, `minor` bzw. `major` wählen und optional einen Titel angeben. Der Workflow führt keine Tests aus, sondern bricht ab, wenn die Prüfung für genau diesen Commit nicht grün ist. Die neue Version (Semantic Versioning) ergibt sich aus dem höchsten Tag `vX.Y.Z` und den Conventional Commits seit diesem Tag ([release-version.mjs](scripts/release-version.mjs)): `!` oder `BREAKING CHANGE:` ergibt major, `feat:` minor, alles andere patch; `auto` ist die Voreinstellung, `patch`, `minor` und `major` übersteuern. Der Workflow baut mit `VITE_APP_VERSION`, setzt den Tag, erstellt das GitHub-Release mit nach Neu, Behoben, Schneller und Sonstiges gruppierten Notizen und deployt auf GitHub Pages. Die Landingpage zeigt die Version in der Fußzeile; lokale Builds zeigen keine. `version` in `package.json` wird nicht mehr gepflegt.

## Projektstruktur

```text
src/simulation    Simulation ohne React, Three.js oder DOM (Gleise, Fahrdynamik, Stellwerke, Verkehr)
src/workers       Web Worker mit festem 50-ms-Takt und typisierten Commands
src/persistence   Spielstandformat und Validierung
src/rendering     Kartendarstellung aus Snapshots mit Three.js und Canvas 2D
src/review        Testgleis und grafische Vorschauen
src/test-levels   Vorbereitete Situationen für Entwicklung und Browsertests
src/ui            React-Oberfläche und Stellwerksleiste
tests             Unit-, Integrations- und UI-Tests (Vitest) sowie Browsertests (Playwright)
docs              Architektur, Spielentwurf, Quellen und ADRs
```

Grafikstudien unter `outputs/` und temporäre Arbeitsdateien unter `work/` bleiben lokal; veröffentlicht werden Spielcode, Tests und Dokumentation. Entwicklungsregeln stehen in [AGENTS.md](AGENTS.md).

## Dokumentation

Spielanleitung und Stellwerksbedienung stehen im Spiel im **Handbuch** (Buchsymbol oben rechts). Das Spiel zeigt die vorhandenen Funktionen; offene und erledigte Arbeit steht in den GitHub-Issues. Eine separate Statusübersicht wird nicht gepflegt. Für Entwickler:

- [Architektur](docs/ARCHITECTURE.md)
- [Spielentwurf](docs/GAME_DESIGN.md)
- [Entwicklungsplanung und Aufgaben auf GitHub](https://github.com/Skanky0815/IronJunction/issues)
- [Historische Ausrichtung und Quellen](docs/HISTORICAL_REFERENCE.md)
- [Architekturentscheidungen (ADR)](docs/adr/)
