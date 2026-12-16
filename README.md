# 💛 NameSync

NameSync ist eine mobile Webapp für Paare auf Vornamensuche. Beide bewerten Namen unabhängig voneinander, teilen ihre
Auswahlstände per Link und vergleichen ihre Favoriten. Die deutschsprachige PWA funktioniert nach der Einrichtung
des Offline-Caches auch ohne Netz. Sie verarbeitet Bewertungen lokal, ohne Konto, Backend oder Tracking.

🚧 Der MVP ist umgesetzt, aber noch nicht veröffentlicht. Das [Produktkonzept](NameSync.md) beschreibt die Funktionen
und den [Post-MVP](NameSync.md#5-post-mvp); die [Roadmap](roadmap.md) hält die offenen Release-Schritte fest.

## ℹ️ Start und Build-Informationen

Die Referenzumgebung für Entwicklung und Tests ist **Node.js 24.22.1** mit **npm 12.2.3**. Mit nvm wählt
`nvm use` die in [`.nvmrc`](.nvmrc) hinterlegte Node-Version aus. Die npm-Version lässt sich mit `npm -v` prüfen.
Die global installierten Pakete `@eslint/js` und `corepack` sind keine Projektvoraussetzungen.

Installiere die Abhängigkeiten mit `npm ci` und starte die App mit `npm run dev`. Über „Neue Runde“ gelangst du zum
Filterassistenten; „Über NameSync“ öffnet die Build-Informationen. Lege bei Bedarf eine lokale `.env` auf Basis von
[`.env.example`](.env.example) an, ohne eine vorhandene `.env` zu überschreiben. `VITE_VERSION` setzt die angezeigte
Version; `VITE_DATE` ist der
Referenzzeitpunkt als ISO-Zeitstempel mit Zeitzone. Die Ansicht zeigt ihn in Berliner Zeit an.

Nach Änderungen den Dev-Server neu starten bzw. mit `npm run build` neu bauen. Vite gibt aus der Umgebung nur
diese beiden Werte an die App weiter. Sie sind öffentlich; Zugangsdaten gehören nicht in Client-Variablen.

## 🌐 Statisch mit NGINX hosten

Geplante Produktionsadresse: `https://namesync.david-fischer.dev/`. Die App läuft am Root der Subdomain; ein
Vite-Unterpfad ist nicht nötig. Für die Veröffentlichung den DNS-Eintrag auf den NGINX-Server zeigen lassen und
HTTPS für die Subdomain einrichten. Mit `npm run build` bauen und den **Inhalt** von `dist/` in den Document Root
kopieren. Im HTTPS-Serverblock genügen zusätzlich zur TLS-Konfiguration diese Angaben:

```nginx
server_name namesync.david-fischer.dev;
root /var/www/namesync;

location / {
    try_files $uri $uri/ /index.html;
}
```

Damit funktionieren auch direkte Aufrufe und Neuladen auf `/ueber`, `/ergebnisse`, `/link` und `/vergleich`.
Kein Proxy oder Anwendungsserver ist nötig. Die Auswahldaten stehen weiterhin im `#ns=…`-Fragment und erreichen NGINX
nicht. Geteilte Links verwenden die Adresse, unter der die App geöffnet wurde; lokal erzeugte Links werden nicht
automatisch zu Produktionslinks.

Für die Offline-PWA braucht der Produktivauftritt HTTPS; lokal genügt `localhost`. Der Service Worker ist nur
im Produktionsbuild aktiv: `npm run build` und danach `npm run preview`. Nach dem ersten vollständigen Laden bleiben
App und Katalog für Offline-Aufrufe im Browser verfügbar. Aktualisierungen lassen sich über „Aktualisieren und neu
laden“ aktivieren; der lokal gespeicherte Auswahlstand bleibt erhalten, eine ungespeicherte Kopie nicht. `sw.js`
nicht mit `immutable` ausliefern und `dist/` bei einem Deployment vollständig veröffentlichen.

## 📚 Namenskatalog und Rechtstexte

Die App lädt die [Namenslisten](src/catalog/SOURCES.md) über [`src/catalog/index.ts`](src/catalog/index.ts). Die
Feature-Flags unter
`appConfig.features.genders` in [`src/app.config.ts`](src/app.config.ts) aktivieren für den MVP `female` und `male`;
`unisex` ist deaktiviert. Die Unisex-Beispielliste bleibt im Katalog, damit sich durch Umschalten der Flags keine
Bitpositionen in den Auswahllinks ändern.
Quellen und Lizenz sind auch unter „Über NameSync“ verlinkt.

Impressum (`/impressum`) und Datenschutzhinweise (`/datenschutz`) sind im App-Footer als Entwürfe verlinkt.
Die sichtbaren Texte liegen in [`src/locales/legal.locale.json`](src/locales/legal.locale.json). Die
[Impressumsnotizen](docs/impressum.md) und der [Datenschutzentwurf](docs/datenschutz.md) werden nicht in den App-Build
importiert. Vor dem öffentlichen Release die freigegebene Anschrift und einen erreichbaren Kontakt ergänzen,
den Datenschutztext mit dem Produktivbetrieb abgleichen und erst dann den Entwurfshinweis entfernen.

## 🎨 UI-Design

Das [Designsystem „Namensgarten“](docs/design.md) dokumentiert das Tailwind-Farbschema, die gemeinsamen Komponenten
und die Regeln für eine mobile und tastaturfreundliche Bedienung.

## 🌍 Übersetzungen

Die Texte liegen thematisch getrennt als `*.locale.json` in [`src/locales/`](src/locales/). Jede Datei enthält
zuerst die Sprache und darunter ihren Namensraum, z. B. `de` → `aboutView` → `title`. [`src/i18n.ts`](src/i18n.ts)
lädt alle passenden Dateien automatisch. Jeder Namensraum darf pro Sprache nur einmal vorkommen.
Deutsch ist derzeit die einzige Sprache und zugleich die Rückfallsprache.

## 🧪 Tests und Release-Prüfung

`npm test` führt Vitest inklusive Komponenten- und Coverage-Tests aus. Die Mindestwerte in `vitest.config.ts`
betragen 98 % für Zeilen, 92 % für Zweige, 96 % für Anweisungen und 96 % für Funktionen. Der LCOV-Bericht liegt in
`coverage/lcov.info`.

`npm run test:e2e:install` stellt den benötigten Chromium-Browser bereit. `npm run test:e2e` prüft den Produktionsbuild
in der Vorschau; Szenarien und Grenzen stehen in der [Playwright-Übersicht](docs/e2e_overview.md).
`npm run test:release` führt vor dem Release Typprüfung, Vitest mit Coverage und Playwright aus. Für die Bereitstellung
danach neu bauen, da Playwright feste Build-Testwerte verwendet.

## 🧪 Lokale Precommit-Prüfung

Das Skript benötigt Bash und GNU Coreutils (unter Windows z. B. in WSL). Es ist kein automatischer Git-Hook.

| Aufruf                                       | Verhalten                                                                                                                                 |
|----------------------------------------------|-------------------------------------------------------------------------------------------------------------------------------------------|
| `npm run robust-precommit`                   | `npm ci`, Organizer, Formatierung, Vitest mit Coverage, Build inklusive Typprüfung und Audit. Kein Chromium-Download und kein Playwright. |
| `npm run robust-precommit -- --e2e`          | Zusätzlich Chromium bei Bedarf bereitstellen und Playwright ausführen.                                                                    |
| `npm run robust-precommit -- --update --e2e` | Abhängigkeiten mit `npm update` statt `npm ci` aktualisieren und Playwright ausführen. `--update` allein aktiviert Playwright nicht.      |

`npm ci` nutzt die lokal konfigurierte Registry. `npm run test:audit` verwendet `better-npm-audit` gegen die öffentliche
npm-Registry; Audit-Fehler werden nicht ignoriert. Die Organizer (`npm run css-organize`, `npm run tmp-organize`) und
Prettier können Quelldateien ändern. Prüfe den Diff vor dem Commit. Jeder Lauf protokolliert unter `logs/`.
Der Template-Organizer hängt `vueFolderPath` direkt an das Projektverzeichnis an: in `config.tmporg.json` deshalb
`/src` statt `./src` verwenden.
