# Dampf und Eisen

[![Dampf und Eisen: Personenzug am Bahnhof Falkenried](public/social-preview.png)](https://skanky0815.github.io/IronJunction/)

[![Prüfung auf main](https://github.com/Skanky0815/IronJunction/actions/workflows/pages.yml/badge.svg?branch=main&event=push)](https://github.com/Skanky0815/IronJunction/actions/workflows/pages.yml)
[![Veröffentlichte Spielversion](https://img.shields.io/github/v/release/Skanky0815/IronJunction?label=Release&color=58b879)](https://github.com/Skanky0815/IronJunction/releases)

[![React – Oberfläche](https://img.shields.io/badge/React-Oberfl%C3%A4che-61DAFB?logo=react&logoColor=black)](https://react.dev/) [![PixiJS – Darstellung](https://img.shields.io/badge/PixiJS-Darstellung-E72264)](https://pixijs.com/) [![TypeScript – Sprache](https://img.shields.io/badge/TypeScript-Sprache-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/) [![Vite – Build](https://img.shields.io/badge/Vite-Build-646CFF?logo=vite&logoColor=white)](https://vite.dev/) [![pnpm – Paketverwaltung](https://img.shields.io/badge/pnpm-Paketverwaltung-F69220?logo=pnpm&logoColor=white)](#voraussetzungen)

In dieser fiktiven Nachkriegsgeschichte bleiben die Länderbahnen eigenständig. Im preußischen Falkenried rangierst du um 1920 mit der T 3, stellst Güterwagen zu und belädst sie. Du fertigst Übergaben der G 8.1 und Personenzüge der T 11 ab. Mechanische Hebelstellwerke, Formsignale, Bremswege und Fahrstraßen sichern den Betrieb. Spielbarer Prototyp ohne Backend, Konto oder externe Assets; Spielstände liegen im Browser.

**[Im Browser spielen](https://skanky0815.github.io/IronJunction/)** · Anleitung im Spiel unter **Handbuch** · [Releases](https://github.com/Skanky0815/IronJunction/releases)

## Voraussetzungen

- Node.js 22.12+ oder 24+ (siehe `engines` in [package.json](package.json))
- pnpm 11 über Corepack (`packageManager` in [package.json](package.json)); die eingecheckte `pnpm-lock.yaml` ist die maßgebliche Abhängigkeitssperre

Ist `pnpm` nicht im `PATH`, lassen sich alle Befehle als `corepack pnpm …` ausführen.

## Installation und Start

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Der Entwicklungsserver läuft unter [http://127.0.0.1:5173/](http://127.0.0.1:5173/) und muss während der Vorschau weiterlaufen. Vite lädt Änderungen automatisch nach; bei Änderungen am Worker startet die Simulation neu, daher vorher speichern und danach den Spielstand wieder laden.

## Build

```sh
pnpm build
```

Das Ergebnis in `dist/` kann von einem beliebigen lokalen HTTP-Server bereitgestellt werden; `file://` unterstützt Worker nicht zuverlässig. Einen Service Worker zur Offline-Installation gibt es nicht. Für GitHub Pages wird mit `pnpm build --base=/IronJunction/` gebaut, damit JavaScript, Web Worker und Grafikmodule unter der Unteradresse laden ([Vite-Anleitung für GitHub Pages](https://vite.dev/guide/static-deploy.html#github-pages)).

## Prüfen und Tests

```sh
pnpm typecheck
pnpm lint
pnpm format          # Prüfung ohne Änderungen: pnpm format:check
pnpm test
pnpm exec playwright install chromium
pnpm test:e2e
pnpm build
```

Vitest prüft Simulation und Spielstände, unter anderem den vollständigen Rangierablauf, Beschleunigungs-/Bremsgrenzen, kurze und lange Zielentfernungen, Kuppelhalt, Weichenfreigabe nach dem letzten Fahrzeug, abgewiesene Gegenfahrten, konfliktfreie parallele Fahrten, Ladearbeiten, Lokdienste und den vollständigen G8.1-Übergabeablauf. Playwright prüft ausschließlich Bedienung, Verdrahtung UI → Command und Darstellung (`basics`, `interlocking`, `services`, `keyboard`, `vehicle-art`). Ausgangszustände mitten im Betrieb werden nicht erfahren, sondern mit `loadScenario` geladen: Die Szenarien in `tests/helpers/scenarios.ts` werden im Browser aus echten Commands aufgebaut (lokal über den Vite-Dev-Server, in der CI als eigener Einstieg `e2e-scenarios.js` des Test-Builds), weil Node und Chrome die Gleisgeometrie bitweise minimal unterschiedlich berechnen und die strikte Netzprüfung einen in Node erzeugten Stand ablehnen würde. Mit `E2E_PORT` lässt sich der Port des Dev-Servers für parallele Läufe wählen. Ist `CI` gesetzt, baut Playwright die App mit `E2E_BUILD=1` nach `dist-e2e`, testet gegen `vite preview` statt gegen den Dev-Server und nutzt einen Worker pro Shard, weil die CI-Runner mit Software-WebGL sonst an die Test-Timeouts stoßen; lokal lässt sich das mit `CI=1 pnpm test:e2e` nachstellen.

Der Workflow [pages.yml](.github/workflows/pages.yml) führt Typecheck, Lint, Formatprüfung, Unit-/Integrationstests und Build aus; die Browsertests laufen parallel dazu, auf zwei Shards verteilt, im offiziellen Playwright-Container (`mcr.microsoft.com/playwright`, Version passend zum Lockfile, wird im Job geprüft). Die Browsertests laufen nur, wenn sich App, E2E-Tests, Szenarien, Abhängigkeiten, Build-Konfiguration oder Workflow geändert haben ([ci-changes.mjs](scripts/ci-changes.mjs)); reine Doku- oder Vitest-Änderungen überspringen sie. Ohne Vergleichsbasis (z. B. manueller Start oder Force-Push) laufen alle Prüfungen. Typecheck, Lint, Format, Vitest und Build laufen immer. Pushes und Pull Requests werden nur geprüft, nicht veröffentlicht. Bei einem Playwright-Update müssen Image-Tag und `PLAYWRIGHT_VERSION` in `pages.yml` mitgezogen werden.

Veröffentlicht wird nur über ein Release: In GitHub unter Actions den Workflow [Release](.github/workflows/release.yml) auf `main` starten, `auto` lassen oder `patch`, `minor` bzw. `major` wählen und optional einen Titel angeben. Der Workflow führt keine Tests aus, sondern bricht ab, wenn die Prüfung für genau diesen Commit nicht grün ist. Die neue Version (Semantic Versioning) ergibt sich aus dem höchsten Tag `vX.Y.Z` und den Conventional Commits seit diesem Tag ([release-version.mjs](scripts/release-version.mjs)): `!` oder `BREAKING CHANGE:` ergibt major, `feat:` minor, alles andere patch; `auto` ist die Voreinstellung, `patch`, `minor` und `major` übersteuern. Der Workflow baut mit `VITE_APP_VERSION`, setzt den Tag, erstellt das GitHub-Release mit nach Neu, Behoben, Schneller und Sonstiges gruppierten Notizen und deployt auf GitHub Pages. Die Landingpage zeigt die Version in der Fußzeile; lokale Builds zeigen keine. `version` in `package.json` wird nicht mehr gepflegt.

## Projektstruktur

```text
src/simulation    Simulation ohne React, PixiJS oder DOM (Gleise, Fahrdynamik, Stellwerke, Verkehr)
src/workers       Web Worker mit festem 50-ms-Takt und typisierten Commands
src/persistence   Spielstandformat und Validierung
src/rendering     PixiJS-Kartendarstellung aus Snapshots
src/ui            React-Oberfläche und Stellwerksleiste
tests             Unit-, Integrations- (Vitest) und Browsertests (Playwright)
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
