# 💛 NameSync

NameSync ist eine mobile Webapp für Paare auf Vornamensuche. Beide bewerten Namen unabhängig voneinander, teilen ihre
Auswahlstände per Link und vergleichen ihre Favoriten. Die deutschsprachige PWA funktioniert nach der Einrichtung
des Offline-Caches auch ohne Netz. Sie verarbeitet Bewertungen lokal, ohne Konto, Backend oder Tracking.

![img.png](App_Image.png)

Das [Produktkonzept](NameSync.md) beschreibt die Funktionen und die [Ideen für den Ausbau](NameSync.md#5-post-mvp).
Den Stand der Veröffentlichung und die noch offenen Freigabeschritte findest du in der [Roadmap](roadmap.md).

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

Der Service Worker und der Offline-Cache sind im Entwicklungsserver nicht aktiv. Lege vor dem ersten
`npm run build` eine `.env` aus [`.env.example`](.env.example) an, falls noch keine vorhanden ist (Bash/WSL):

```sh
test -f .env || cp .env.example .env
```

Dann die Typen prüfen und den Produktionsbuild in `dist/` erstellen:

```sh
npm run build
```

Für eine einzelne HTML-Datei inklusive JavaScript, CSS, Schriftdateien und App-Icon:

```sh
npm run build:single
```

Das erstellt zusätzlich `dist/namesync-single.html`. Manifest, Service Worker und PWA-Statusanzeige werden in der
Single-HTML-Ausgabe nicht eingebunden; die normale PWA-Ausgabe in `dist/` bleibt erhalten.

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

1. **Neue Runde:** Namenskategorie und Namensumfang wählen, dann Anfangsbuchstaben, Länge und Bindestrich
   festlegen. Die Trefferzahl aktualisiert sich direkt; ohne Treffer lässt sich die Runde nicht starten.
2. **Bewerten:** Die App wählt einen verfügbaren Modus. Bei **Swipe** bedeutet links „Mag ich“, rechts
   „Mag ich nicht“; alternativ die Buttons antippen. Bei **Duel** gewinnt ein Name, oder du bewertest beide
   gleich. In der **Arena** alle gezeigten Namen mit Ja oder Nein markieren und mit „Weiter“ bestätigen.
3. **Ergebnisse ansehen oder fortsetzen:** Namen suchen, nach Bewertung filtern und Entscheidungen ändern.
   Der Fortschritt zählt ausdrücklich „Bewertet“ und „Offen“. „Unentschieden“ macht einen Namen wieder offen.
   „Auswahl fortsetzen“ lädt den eigenen Stand in demselben Browser. Eine neue Runde ersetzt diesen Stand.
4. **Teilen und vergleichen:** Den Auswahllink unter „Ergebnisse“ kopieren und der anderen Person senden.
   Über „Link öffnen“ einen fremden Stand laden oder über „Auswahlen vergleichen“ zwei Links gegenüberstellen.
   Der Vergleich zeigt pro Person Namensumfang und Filter; liegt ein Name außerhalb der Auswahl, wird der konkrete
   Ausschlussgrund genannt. Eine getrennte Kopie überschreibt den eigenen Stand nicht; Änderungen daran lassen sich
   als neuer Link sichern. **„Vergleich teilen“** gibt die Gegenüberstellung weiter, ohne die Einzelstände zu ändern.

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
Beim **Namensumfang** stehen „Gängige Namen“, „Alle Namen“ (der vollständige importierte Katalog) und **„Modern 2025“**
zur Wahl. Letztere Liste enthält 179 männliche und 188 weibliche Namen, die 2025 in Rostock
beurkundet wurden; sie ist keine bundesweite Rangliste. Die Testlisten werden über den Testmodus gewählt,
nicht über den regulären Namensumfang.

### Build-Informationen

Das Info-Symbol öffnet „Über NameSync“ mit Version und Build-Datum. Für `npm run dev` sind diese Werte optional.
`npm run build` aktualisiert vor dem Build die **vorhandenen Einträge** in `.env`:

| Variable       | Quelle beim Build                       | Anzeige                            |
| -------------- | --------------------------------------- | ---------------------------------- |
| `VITE_VERSION` | `version` aus `package.json`            | App-Version                        |
| `VITE_DATE`    | Aktuelle Build-Zeit als ISO-Zeitstempel | Datum und Uhrzeit in Berliner Zeit |

Die Vorlage [`.env.example`](.env.example) enthält beide Einträge. Nach manuellen Änderungen den Dev-Server neu
starten. Die Metadaten sind öffentlich; keine Zugangsdaten in Client-Variablen hinterlegen.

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

Die FAQ unter `/ueber` liegt in [`aboutView.locale.json`](src/locales/aboutView.locale.json). Antworten werden als
`paragraphs` mit `text` gepflegt. Für Fettdruck im Text `{emphasis}` als Platzhalter und `emphasis` als separates Feld
verwenden. [`AboutView.vue`](src/views/AboutView.vue) rendert Absätze und Hervorhebungen mit `I18nT`, ohne `v-html`.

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

Produktionsadresse: `https://namesync.david-fischer.dev/`. Die App läuft am Root der Subdomain; ein Vite-Unterpfad
ist nicht nötig. Auf dem Raspberry Pi übernimmt der öffentliche NGINX HTTPS und leitet an den internen
`namesync-nginx` weiter. Für einen eigenständigen statischen Server zeigt das folgende Beispiel den SPA-Fallback;
TLS wird separat konfiguriert. Den [Produktionsbuild erstellen](#produktionsbuild-lokal-ansehen) und den **Inhalt**
von `dist/` in den Document Root kopieren:

```nginx
server_name namesync.david-fischer.dev;
root /var/www/namesync;

location / {
    try_files $uri $uri/ /index.html;
}
```

Damit funktionieren auch direkte Aufrufe und Neuladen auf `/ueber`, `/ergebnisse`, `/link` und `/vergleich`.
Die SPA braucht keinen Anwendungsserver. Die Auswahldaten stehen im `#ns=…`-Fragment und erreichen NGINX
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
im NameSync-Repo unter Bash (z. B. in WSL) und stelle sicher, dass [
`.env` für den Build vorhanden ist](#produktionsbuild-lokal-ansehen).
Ersetze bei Bedarf `pi@192.168.178.21` durch deinen SSH-Zugang:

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

Der Node-Runner verwendet [`robust-precommit.config.json`](robust-precommit.config.json) und braucht kein Bash.
Für einen WSL-Checkout Node und npm in WSL starten. Der Standardlauf verwendet bereits installierte Pakete,
räumt konfigurierte Build- und Testartefakte auf und führt Organizer sowie Build-Vorbereitung vor Prettier aus.
Danach folgen Unit-Tests mit Coverage, Typprüfung, Build und [Audit](#abhängigkeiten-auditieren).

| Befehl                        | Verhalten                                                                                 |
| ----------------------------- | ----------------------------------------------------------------------------------------- |
| `npm run preCommit`           | Standardlauf ohne Playwright                                                              |
| `npm run preCommitU`          | Update innerhalb deklarierter Versionsbereiche mit `--prefer-online`, ohne Cache-Löschung |
| `npm run preCommit -- --e2e`  | Zusätzlich Chromium bereitstellen und Playwright ausführen                                |
| `npm run preCommitU -- --e2e` | Paketupdates und Playwright kombinieren                                                   |

Die bisherigen `robust-precommit`-Aufrufe bleiben verfügbar. Mit `--doctor` prüfst du lokale Tools und Prettier;
das Projekt verwendet kein ESLint. `--install-missing` kann fehlende deklarierte Pakete aus der Lockdatei
wiederherstellen, `--dry-run` zeigt den Ablauf. `--check` prüft ohne Organizer und Build-Vorbereitung; mit `--e2e`
muss Chromium für diesen Modus bereits installiert sein. Schrittlogs und `prettier.log` liegen unter
`logs/robust-precommit-<UTC-Zeitstempel>-<Suffix>/`. Die Konsole zeigt eine Abschlusstabelle; bei Bedarf lässt sich
mit `FORCE_COLOR=1` Farbe in der IDE aktivieren. Prüfe den Diff vor dem Commit.

Der Update-Lauf vergleicht Manifest und npm-Lockfiles direkt vor und nach dem Update. Er zeigt geänderte
Versionsbereiche und aufgelöste Versionen getrennt; bereits vorhandene Änderungen zählen nicht als Änderungen
dieses Laufs. Anschließend meldet `npm outdated` separat verfügbare, nicht angewendete Ziele innerhalb des
deklarierten Bereichs und über das Registry-Tag `latest`.
Den Regressionstest für diese Ausgabe startest du mit `npm run test:precommit`.
