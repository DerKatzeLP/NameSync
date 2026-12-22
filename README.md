# 💛 NameSync

NameSync ist eine mobile Webapp für Paare auf Vornamensuche. Beide bewerten Namen unabhängig voneinander, teilen ihre
Auswahlstände per Link und vergleichen ihre Favoriten. Die deutschsprachige PWA funktioniert nach der Einrichtung
des Offline-Caches auch ohne Netz. Sie verarbeitet Bewertungen lokal, ohne Konto, Backend oder Tracking.

🚧 Der MVP ist umgesetzt, aber noch nicht veröffentlicht. Das [Produktkonzept](NameSync.md) beschreibt die Funktionen
und den [Post-MVP](NameSync.md#5-post-mvp); die [Roadmap](roadmap.md) hält die offenen Release-Schritte fest.

**Schnellnavigation:** [Lokal starten](#lokal-starten) · [NameSync benutzen](#namesync-benutzen) ·
[Konfiguration](#konfiguration) · [Am Code arbeiten](#am-code-arbeiten) · [Hosting](#statisch-mit-nginx-hosten) ·
[Rechtstexte](#rechtstexte) · [Tests](#tests-und-release-prüfung) · [Precommit](#lokale-precommit-prüfung)

## Lokal starten

Führe die Befehle im Projektverzeichnis aus. Auf GitHub kannst du jeden Befehl über das Kopiersymbol
am Codeblock einzeln kopieren.

### Umgebung einrichten und Entwicklungsserver starten

Die Referenzumgebung ist **Node.js 24.22.1** mit **npm 12.2.3**. Mit nvm (unter Windows z. B. in WSL)
zuerst die in [`.nvmrc`](.nvmrc) festgelegte Node-Version installieren:

```sh
nvm install
```

Dann die Projektversion für das aktuelle Terminal aktivieren:

```sh
nvm use
```

Optional die installierte npm-Version prüfen:

```sh
npm -v
```

Abhängigkeiten aus der Lockdatei installieren:

```sh
npm ci
```

Entwicklungsserver starten:

```sh
npm run dev
```

Öffne die von Vite ausgegebene Adresse, standardmäßig [localhost:5173](http://localhost:5173).
Ein Backend, eine Datenbank, globale npm-Pakete oder eine `.env` sind zum Starten nicht nötig.

### Produktionsbuild lokal ansehen

Der Service Worker und der Offline-Cache sind im Entwicklungsserver nicht aktiv. Für eine produktionsnahe
Vorschau zuerst die Typen prüfen und den Build in `dist/` erstellen:

```sh
npm run build
```

Dann den vorhandenen Build unter [localhost:4173](http://localhost:4173) öffnen:

```sh
npm run preview
```

### Auf dem Smartphone testen

Für Layout- und Bedienungstests im selben Netz den Entwicklungsserver mit LAN-Zugriff starten:

```sh
npm run dev -- --host 0.0.0.0
```

Öffne auf dem Smartphone die von Vite ausgegebene Netzwerkadresse. Für die Offline-PWA ist auf dem
Smartphone HTTPS nötig.

## NameSync benutzen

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

**🧪 Erst ausprobieren:** Aktiviere **Testmodus** über das Zahnrad und starte eine neue Runde. Je Kategorie stehen
vor dem Filtern 15 Namen bereit. Spielmodi, Ergebnisse, Linktausch und Vergleich funktionieren wie gewohnt.
Die Testrunde wird separat gespeichert: Schalte den Testmodus aus, um zur regulären Auswahl zurückzukehren.
„Auswahl zurücksetzen“ löscht nur den gerade aktiven Spielstand.
Weitere Bedienhinweise findest du über das Info-Symbol unter **„Über NameSync“ → „Häufige Fragen“**.

## Konfiguration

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

## Am Code arbeiten

NameSync nutzt Vue 3, Vue Router, Pinia, TypeScript und Tailwind CSS. Die wichtigsten Einstiegspunkte:

| Pfad                                                                                                     | Aufgabe                                                                                                                             |
| -------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| [`src/App.vue`](src/App.vue), [`src/router.ts`](src/router.ts), [`src/views/`](src/views/)               | App-Rahmen, Navigation und Seiten                                                                                                   |
| [`src/round.ts`](src/round.ts), [`src/stores/selection.ts`](src/stores/selection.ts)                     | Moduswahl, Wertung und lokaler Spielstand                                                                                           |
| [`src/selectionLink.ts`](src/selectionLink.ts), [`src/comparison.ts`](src/comparison.ts)                 | Auswahllinks und Vergleich                                                                                                          |
| [`src/components/ui/`](src/components/ui/), [`src/assets/main.css`](src/assets/main.css)                 | Gemeinsame Komponenten und Tailwind-Tokens; siehe [Designsystem „Namensgarten“](docs/design.md)                                     |
| [`src/locales/`](src/locales/), [`src/i18n.ts`](src/i18n.ts)                                             | Deutsche UI-Texte als `*.locale.json`, gruppiert nach Sprache und Namensraum; ein Namensraum pro Sprache darf nur einmal vorkommen. |
| [`scripts/pwa-build.ts`](scripts/pwa-build.ts), [`scripts/service-worker.js`](scripts/service-worker.js) | Offline-Cache und Aktualisierung des Produktionsbuilds                                                                              |

### Einzelne Entwicklungsbefehle

TypeScript-Typen prüfen:

```sh
npm run type-check
```

Quelldateien in `src/` mit Prettier formatieren:

```sh
npm run format
```

CSS organisieren:

```sh
npm run css-organize
```

Vue-Templates organisieren:

```sh
npm run tmp-organize
```

Die Organizer und Prettier können Quelldateien ändern. Prüfe den Diff vor dem Commit. Der Template-Organizer
hängt `vueFolderPath` direkt an das Projektverzeichnis an: In `config.tmporg.json` deshalb `/src` statt `./src`
verwenden.

## Statisch mit NGINX hosten

Geplante Produktionsadresse: `https://namesync.david-fischer.dev/`. Die App läuft am Root der Subdomain; ein
Vite-Unterpfad ist nicht nötig. Für die Veröffentlichung den DNS-Eintrag auf den NGINX-Server zeigen lassen und
HTTPS für die Subdomain einrichten. Den [Produktionsbuild erstellen](#produktionsbuild-lokal-ansehen) und den **Inhalt**
von `dist/` in den Document Root kopieren. Im HTTPS-Serverblock genügen zusätzlich zur TLS-Konfiguration
diese Angaben:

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

Für die Offline-PWA braucht der Produktivauftritt HTTPS; für
die [lokale Produktionsvorschau](#produktionsbuild-lokal-ansehen)
genügt `localhost`. Nach dem ersten vollständigen Laden bleiben App und Katalog offline verfügbar. Aktualisierungen
lassen sich über „Aktualisieren und neu laden“ aktivieren. Der lokal gespeicherte Auswahlstand bleibt erhalten,
eine ungespeicherte Kopie nicht. `sw.js` nicht mit `immutable` ausliefern und `dist/` vollständig veröffentlichen.

### Auf dem Raspberry Pi veröffentlichen

Voraussetzungen: eingerichteter NameSync-Container, HTTPS und SSH-Zugang. Aktiviere
die [Projektversion von Node.js](#umgebung-einrichten-und-entwicklungsserver-starten)
im NameSync-Repo unter Bash (z. B. in WSL). Ersetze bei Bedarf `pi@192.168.178.21` durch deinen SSH-Zugang:

```sh
npm run deploy -- pi@192.168.178.21
```

[`scripts/deploy.sh`](scripts/deploy.sh) installiert die Abhängigkeiten und baut die App lokal. Es lädt nur den Inhalt
von `dist/` in ein neues Release unter `~/namesync-webspace/releases/` und schaltet `current` nach vollständigem Upload
atomar um. Anschließend prüft es `/`, `/ueber`, `/manifest.webmanifest` und `/sw.js` gegen die veröffentlichten Dateien.
Das vorherige Release wird ausgegeben und bleibt erhalten; NGINX muss nicht neu geladen werden.

### Vorheriges Release reaktivieren

Ein Rollback auf ein vorhandenes vollständiges Release benötigt keinen Build oder Upload. Ersetze den Beispielnamen
durch das gewünschte Release:

```sh
npm run deploy -- pi@192.168.178.21 --rollback release.A1b2C3d4
```

Schlägt die HTTPS-Prüfung fehl, wurde `current` bereits umgeschaltet; bei Bedarf das vorherige Release reaktivieren.
Der Bereinigungstimer des Hauptfrontends verwaltet diese Releases nicht.

## Rechtstexte

Impressum (`/impressum`) und Datenschutzhinweise (`/datenschutz`) sind außerhalb der Spielrunde im Footer verlinkt.
Während des Spiels sind beide Entwürfe über das Info-Symbol unter „Über NameSync“ erreichbar. Dort sind die
Rechtstexte und die Namensquellen standardmäßig eingeklappt.
Die sichtbaren Texte liegen in [`src/locales/legal.locale.json`](src/locales/legal.locale.json). Die
[Impressumsnotizen](docs/impressum.md) und der [Datenschutzentwurf](docs/datenschutz.md) werden nicht in den App-Build
importiert. Vor dem öffentlichen Release die freigegebene Anschrift und einen erreichbaren Kontakt ergänzen,
den Datenschutztext mit dem Produktivbetrieb abgleichen und erst dann den Entwurfshinweis entfernen.

## Tests und Release-Prüfung

### Vitest mit Coverage

```sh
npm test
```

Der Lauf umfasst die Komponenten-Tests. Die Mindestwerte in [`vitest.config.ts`](vitest.config.ts) betragen
98 % für Zeilen, 92 % für Zweige, 96 % für Anweisungen und 96 % für Funktionen. Der LCOV-Bericht liegt in
`coverage/lcov.info`.

### Playwright

Bei Bedarf zuerst Chromium bereitstellen:

```sh
npm run test:e2e:install
```

Dann den Produktionsbuild in der Vorschau testen:

```sh
npm run test:e2e
```

Szenarien und Grenzen stehen in der [Playwright-Übersicht](docs/e2e_overview.md).

### Abhängigkeiten auditieren

```sh
npm run test:audit
```

Der Befehl verwendet `better-npm-audit` gegen die öffentliche npm-Registry.

### Release prüfen

Nach der Chromium-Installation Typprüfung, Vitest mit Coverage und Playwright gemeinsam ausführen:

```sh
npm run test:release
```

Für die Bereitstellung danach neu bauen, da Playwright feste Build-Testwerte verwendet.

## Lokale Precommit-Prüfung

Die Prüfung benötigt Node.js, Bash und GNU Coreutils und ist kein automatischer Git-Hook. Unter Windows kannst du
sie in WSL oder mit Git for Windows ausführen. Nutze für einen Checkout im WSL-Dateisystem auch Node.js und npm in
WSL. Bei einem nativen Windows-Aufruf sucht der Node-Starter Git Bash automatisch. Bei einer abweichenden Installation
setze `GIT_INSTALL_ROOT` auf das Git-Installationsverzeichnis (das `bin/bash.exe` enthält).

**Standard:** Abhängigkeiten aus der Lockdatei installieren, Organizer und Formatierung ausführen und
Vitest mit Coverage, Build inklusive Typprüfung sowie Audit ausführen. Kein Chromium-Download und kein Playwright.

```sh
npm run robust-precommit
```

**Mit Playwright:** Zusätzlich Chromium bei Bedarf bereitstellen und die End-to-End-Tests ausführen.

```sh
npm run robust-precommit -- --e2e
```

**Mit Updates:** Abhängigkeiten aktualisieren statt aus der Lockdatei zu installieren. Playwright bleibt aus.

```sh
npm run robust-precommit -- --update
```

**Mit Updates und Playwright:** Beide Optionen kombinieren.

```sh
npm run robust-precommit -- --update --e2e
```

Installation und Update beziehen Entwicklungsabhängigkeiten ausdrücklich ein und nutzen die lokal konfigurierte
Registry. Der [Audit](#abhängigkeiten-auditieren) läuft gegen die öffentliche npm-Registry. Fehler brechen die
Prüfsequenz nicht vorzeitig ab; nach dem vollständigen Bericht liefert der Aufruf jedoch einen Fehlercode. Jeder Lauf
protokolliert unter `logs/`. Organizer und Prettier können Quelldateien ändern: Prüfe den Diff vor dem Commit.
