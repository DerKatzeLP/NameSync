# 💛 NameSync

NameSync ist eine mobile Webapp für Paare auf Vornamensuche. Beide bewerten Namen unabhängig voneinander, teilen ihre
Auswahlstände per Link und vergleichen ihre Favoriten. Die deutschsprachige PWA funktioniert nach der Einrichtung
des Offline-Caches auch ohne Netz. Sie verarbeitet Bewertungen lokal, ohne Konto, Backend oder Tracking.

🚧 Der MVP ist umgesetzt, aber noch nicht veröffentlicht. Das [Produktkonzept](NameSync.md) beschreibt die Funktionen
und den [Post-MVP](NameSync.md#5-post-mvp); die [Roadmap](roadmap.md) hält die offenen Release-Schritte fest.

## 🚀 Lokal starten

Die Referenzumgebung ist **Node.js 24.22.1** mit **npm 12.2.3**. Mit nvm (unter Windows z. B. in WSL) im
Projektverzeichnis:

```sh
nvm install
nvm use
npm ci
npm run dev
```

[`.nvmrc`](.nvmrc) legt die Node-Version fest; `npm -v` zeigt die installierte npm-Version. Ein Backend, eine
Datenbank, globale npm-Pakete oder eine `.env` sind zum Starten nicht nötig. Öffne die von Vite ausgegebene Adresse,
standardmäßig `http://localhost:5173`.

Für einen **produktionsnahen Test**, insbesondere für den Service Worker und den Offline-Cache:

```sh
npm run build
npm run preview
```

`build` prüft die Typen und erstellt `dist/`. `preview` öffnet den vorhandenen Build, standardmäßig auf
`http://localhost:4173`. Im Dev-Server ist der Service Worker nicht aktiv. Für Tests auf einem echten Smartphone
im selben Netz kannst du Vite mit `npm run dev -- --host 0.0.0.0` starten und die LAN-Adresse des Rechners
öffnen. Das eignet sich für Layout und Bedienung; für die Offline-PWA ist auf dem Smartphone HTTPS nötig.

## 💛 NameSync benutzen

1. **Neue Runde:** Eine aktive Namenskategorie wählen, Anfangsbuchstaben und Namensmerkmale festlegen. Die
   Trefferzahl aktualisiert sich direkt; ohne Treffer lässt sich die Runde nicht starten.
2. **Bewerten:** Die App wählt einen verfügbaren Modus. Bei **Swipe** bedeutet links „Mag ich“, rechts
   „Mag ich nicht“; alternativ die Buttons antippen. Bei **Duel** gewinnt ein Name, oder du bewertest beide
   gleich. In der **Arena** alle gezeigten Namen mit Ja oder Nein markieren und mit „Weiter“ bestätigen.
3. **Ergebnisse ansehen oder fortsetzen:** Namen suchen, nach Bewertung filtern und Entscheidungen ändern.
   „Unentschieden“ macht einen Namen wieder offen. „Auswahl fortsetzen“ lädt den eigenen Stand in demselben
   Browser. Eine neue Runde ersetzt diesen Stand.
4. **Teilen und vergleichen:** Den Auswahllink unter „Ergebnisse“ kopieren und der anderen Person senden.
   Über „Link öffnen“ einen fremden Stand laden oder über „Auswahlen vergleichen“ zwei Links gegenüberstellen.
   Eine getrennte Kopie überschreibt den eigenen Stand nicht; Änderungen daran lassen sich als neuer Link sichern.

Über das Zahnrad kannst du die Spielmodus-Gewichtung ändern oder den eigenen Stand nach einem Countdown
zurücksetzen. Ein Regler verteilt das Restgewicht automatisch auf die anderen Modi; zusammen ergeben sie immer
100 %. Gespeicherte Gewichte gelten ab dem nächsten Durchgang und bleiben beim Spielstand-Reset erhalten.
Bereits versandte Links bleiben gültig. Das Käfer-Icon daneben
öffnet [GitHub Issues](https://github.com/DerKatzeLP/NameSync/issues)
in einem neuen Tab.
Nach Einrichtung des Offline-Caches kannst du auf demselben Gerät auch ohne Netz bewerten, fortsetzen und
vorhandene Links öffnen.

## ⚙️ Konfiguration

### Spielregeln und Daten

Die Einstellungen stehen zentral in [`src/app.config.ts`](src/app.config.ts):

| Einstellung         | Standard                                      | Wirkung                                                                                                                                                                                               |
| ------------------- | --------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `features.genders`  | `female: true`, `male: true`, `unisex: false` | Steuert die verfügbaren Namenskategorien. Die Unisex-Beispielliste bleibt im Katalog, damit Feature-Flags keine Bitpositionen in Auswahllinks verschieben.                                            |
| `roundWeights`      | Arena `40`, Duel `35`, Swipe `25`             | Relative Gewichte unter den gerade verfügbaren Modi. Arena ist ab 6 offenen Namen verfügbar, Duel ab 2, Swipe ab 1.                                                                                   |
| `swipeDistance`     | `60`                                          | Mindestdistanz in CSS-Pixeln für eine horizontale Wischwertung.                                                                                                                                       |
| `resetDelaySeconds` | `5`                                           | Wartezeit, bis „Löschen“ im Reset-Dialog aktiv wird.                                                                                                                                                  |
| `catalogVersion`    | `names-2`                                     | Kennzeichnet den Katalog in lokalen Spielständen und Auswahllinks. Wenn Änderungen am Katalog das Linkformat beeinflussen, die Version anheben, damit alte Bitpositionen nicht falsch gelesen werden. |
| `storageKey`        | `namesync.selection.v2`                       | Schlüssel für den eigenen Spielstand in `localStorage`. Bei einer Änderung findet die App den bisherigen Eintrag nicht mehr unter dem neuen Schlüssel.                                                |

Die [Namenslisten und ihre Quellen](src/catalog/SOURCES.md) werden über [`src/catalog/index.ts`](src/catalog/index.ts)
eingebunden. Quellen und Lizenz sind auch in der App unter „Über NameSync“ verlinkt.
Im Filterassistenten kannst du unter „Namensumfang“ auch **2025 (Rostock)** wählen. Diese regionale Auswahl enthält
179 männliche und 188 weibliche Namen, die dort 2025 beurkundet wurden.

### Build-Informationen

Optional eine lokale `.env` nach [`.env.example`](.env.example) anlegen, ohne eine vorhandene Datei zu
überschreiben. Das Info-Symbol in der Kopfzeile öffnet „Über NameSync“ mit diesen Werten:

| Variable       | Beispiel               | Wirkung                                                                         |
| -------------- | ---------------------- | ------------------------------------------------------------------------------- |
| `VITE_VERSION` | `0.7.0`                | Angezeigte Version, unabhängig von der Version in `package.json`.               |
| `VITE_DATE`    | `2026-01-15T12:30:45Z` | Referenzzeitpunkt als ISO-Zeitstempel mit Zeitzone; angezeigt in Berliner Zeit. |

Nach Änderungen den Dev-Server neu starten oder den Produktionsbuild neu erstellen. Beide Werte sind öffentlich;
Zugangsdaten gehören nicht in Client-Variablen.

## 🛠️ Am Code arbeiten

NameSync nutzt Vue 3, Vue Router, Pinia, TypeScript und Tailwind CSS. Die wichtigsten Einstiegspunkte:

| Pfad                                                                                                     | Aufgabe                                                                                                                             |
| -------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| [`src/App.vue`](src/App.vue), [`src/router.ts`](src/router.ts), [`src/views/`](src/views/)               | App-Rahmen, Navigation und Seiten                                                                                                   |
| [`src/round.ts`](src/round.ts), [`src/stores/selection.ts`](src/stores/selection.ts)                     | Moduswahl, Wertung und lokaler Spielstand                                                                                           |
| [`src/selectionLink.ts`](src/selectionLink.ts), [`src/comparison.ts`](src/comparison.ts)                 | Auswahllinks und Vergleich                                                                                                          |
| [`src/components/ui/`](src/components/ui/), [`src/assets/main.css`](src/assets/main.css)                 | Gemeinsame Komponenten und Tailwind-Tokens; siehe [Designsystem „Namensgarten“](docs/design.md)                                     |
| [`src/locales/`](src/locales/), [`src/i18n.ts`](src/i18n.ts)                                             | Deutsche UI-Texte als `*.locale.json`, gruppiert nach Sprache und Namensraum; ein Namensraum pro Sprache darf nur einmal vorkommen. |
| [`scripts/pwa-build.ts`](scripts/pwa-build.ts), [`scripts/service-worker.js`](scripts/service-worker.js) | Offline-Cache und Aktualisierung des Produktionsbuilds                                                                              |

`npm run type-check` prüft die Typen, `npm run format` formatiert `src/`. Die Organizer und die übrigen
Prüfbefehle sind unten beschrieben.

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

### 🚀 Auf dem Raspberry Pi veröffentlichen

Bei eingerichtetem NameSync-Container, HTTPS und SSH-Zugang im NameSync-Repo unter Bash (z. B. WSL):

```sh
nvm use
npm run deploy -- pi@192.168.178.21
```

[`scripts/deploy.sh`](scripts/deploy.sh) baut lokal mit `npm ci` und `npm run build`, lädt nur den Inhalt von `dist/`
in ein neues Release unter `~/namesync-webspace/releases/` und schaltet `current` nach vollständigem Upload atomar
um. Es prüft anschließend `/`, `/ueber`, `/manifest.webmanifest` und `/sw.js` gegen die veröffentlichten Dateien.
Das vorherige Release wird ausgegeben und bleibt erhalten; NGINX muss nicht neu geladen werden.

Ein Rollback auf ein vorhandenes vollständiges Release benötigt keinen Build oder Upload. Ersetze den Beispielnamen
durch das gewünschte Release:

```sh
npm run deploy -- pi@192.168.178.21 --rollback release.A1b2C3d4
```

Schlägt die HTTPS-Prüfung fehl, wurde `current` bereits umgeschaltet; bei Bedarf das vorherige Release reaktivieren.
Der Bereinigungstimer des Hauptfrontends verwaltet diese Releases nicht.

## 📄 Rechtstexte

Impressum (`/impressum`) und Datenschutzhinweise (`/datenschutz`) sind außerhalb der Spielrunde im Footer verlinkt.
Während des Spiels sind beide Entwürfe über das Info-Symbol unter „Über NameSync“ erreichbar. Dort sind die
Rechtstexte und die Namensquellen standardmäßig eingeklappt.
Die sichtbaren Texte liegen in [`src/locales/legal.locale.json`](src/locales/legal.locale.json). Die
[Impressumsnotizen](docs/impressum.md) und der [Datenschutzentwurf](docs/datenschutz.md) werden nicht in den App-Build
importiert. Vor dem öffentlichen Release die freigegebene Anschrift und einen erreichbaren Kontakt ergänzen,
den Datenschutztext mit dem Produktivbetrieb abgleichen und erst dann den Entwurfshinweis entfernen.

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
| -------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| `npm run robust-precommit`                   | `npm ci`, Organizer, Formatierung, Vitest mit Coverage, Build inklusive Typprüfung und Audit. Kein Chromium-Download und kein Playwright. |
| `npm run robust-precommit -- --e2e`          | Zusätzlich Chromium bei Bedarf bereitstellen und Playwright ausführen.                                                                    |
| `npm run robust-precommit -- --update --e2e` | Abhängigkeiten mit `npm update` statt `npm ci` aktualisieren und Playwright ausführen. `--update` allein aktiviert Playwright nicht.      |

`npm ci` nutzt die lokal konfigurierte Registry. `npm run test:audit` verwendet `better-npm-audit` gegen die öffentliche
npm-Registry; Audit-Fehler werden nicht ignoriert. Die Organizer (`npm run css-organize`, `npm run tmp-organize`) und
Prettier können Quelldateien ändern. Prüfe den Diff vor dem Commit. Jeder Lauf protokolliert unter `logs/`.
Der Template-Organizer hängt `vueFolderPath` direkt an das Projektverzeichnis an: in `config.tmporg.json` deshalb
`/src` statt `./src` verwenden.
