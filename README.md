# 💛 NameSync

NameSync ist eine geplante Webapp für Paare auf Vornamensuche. Beide filtern und bewerten Namen unabhängig per Swipe,
tauschen ihre Auswahlstände per Link und finden im Vergleich gemeinsame Favoriten. Auch das Vergleichsergebnis lässt
sich als Link teilen.

🚧 **Projektstand:** Namensauswahl, Teilen und Vergleich sind mit den importierten Listen verfügbar, nach dem ersten
vollständigen Laden auch offline.
Der MVP ist eine deutschsprachige, offlinefähige PWA für Smartphone und Desktop. Die App-Dateien werden statisch
über NGINX ausgeliefert; Bewertungen
und Vergleiche bleiben auf dem Gerät – ohne Konto, Backend, externe Dienste oder Tracking.

🛠️ **Technik:** Vue 3, Vue Router, Vite, TypeScript und Pinia; lokale Speicherung im Browser, Unit-Tests mit Vitest und
E2E-Tests
mit
Playwright. Die [package.json](package.json) enthält außerdem Vue I18n, VueUse, Tailwind CSS, PrimeIcons und Chart.js
für optionale Diagramme. Für die beiden Organizer von `@derkatzelp` sind `npm run css-organize` und
`npm run tmp-organize` vorgesehen.
Der Template-Organizer hängt `vueFolderPath` an die Projektwurzel an: In `config.tmporg.json` deshalb `/src` statt
`./src` verwenden.

📖 Das [Produktkonzept](NameSync.md) beschreibt den MVP; die [Roadmap](roadmap.md) hält den Umsetzungsstand fest. Weitere
Spielmodi, die gemeinsame Shortlist und offene Fragen
stehen unter [Post-MVP](NameSync.md#5-post-mvp).

## ℹ️ Start und Build-Informationen

Die Referenzumgebung für Entwicklung und Tests ist **Node.js 24.22.1** mit **npm 12.2.3**. Mit nvm wählt
`nvm use` die in [`.nvmrc`](.nvmrc) hinterlegte Node-Version aus. Die npm-Version lässt sich mit `npm -v` prüfen.
Die global installierten Pakete `@eslint/js` und `corepack` sind keine Projektvoraussetzungen.

Installiere die Abhängigkeiten mit `npm ci` und starte die App mit `npm run dev`. Über „Neue Runde“ gelangst du zum
Filterassistenten; „Über NameSync“ öffnet die Build-Informationen. Lege bei Bedarf eine lokale `.env` auf Basis von [
`.env.example`](.env.example) an, ohne eine
vorhandene `.env` zu überschreiben. `VITE_VERSION` setzt die angezeigte Version; `VITE_DATE` ist der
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
laden“
aktivieren; der lokale Auswahlstand bleibt erhalten. `sw.js` nicht mit `immutable` ausliefern und bei einem
Deployment `dist/` als vollständigen Stand veröffentlichen.

## 📚 Namenskatalog und Rechtstexte

Die App lädt [`male.json`](src/catalog/male.json) (364 männliche Namen) und [`female.json`](src/catalog/female.json)
(260 weibliche Namen) über [`src/catalog/index.ts`](src/catalog/index.ts). Die Feature-Flags unter
`appConfig.features.genders` in [`src/app.config.ts`](src/app.config.ts) aktivieren für den MVP `female` und `male`;
`unisex` ist deaktiviert. Die Unisex-Beispielliste bleibt im Katalog, damit sich durch Umschalten der Flags keine
Bitpositionen in den Auswahllinks ändern.
[Quellen und Lizenz](src/catalog/SOURCES.md) sind dokumentiert und in der About-Ansicht verlinkt. Die aktive
Katalogversion ist `names-1`. Lokal gespeicherte Demo-Stände und Links aus `demo-1` sind nicht kompatibel.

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

`npm run test:e2e` startet den Produktionsbuild in der Vorschau und führt die Playwright-Tests aus [`E2E/`](E2E/)
für Desktop-Chromium und ein mobiles Chromium-Profil aus. Je Umgebung und Playwright-Version den passenden
Headless-Browser mit `npm run test:e2e:install` bereitstellen. Vor dem Release `npm run test:release` ausführen.
Für die Bereitstellung danach einen neuen
Produktionsbuild mit den echten Build-Metadaten erzeugen; Playwright baut mit festen Testwerten.

## 🧪 Lokale Precommit-Prüfung

Mit Node.js/npm, Bash und GNU Coreutils (unter Windows am besten innerhalb von WSL) startest du die Prüfung per
`npm run robust-precommit`. Der Standardlauf installiert aus der Lockdatei mit `npm ci`; nur
`npm run robust-precommit -- --update` aktualisiert Abhängigkeiten.
Das Skript ist kein automatischer Git-Hook.

Das Skript startet beide Organizer, die Formatierung, Unit-Tests mit Coverage, den Build inklusive Typprüfung und
die Playwright-Tests. Vor den E2E-Tests installiert es bei Bedarf die passende Chromium Headless Shell. Der Audit
läuft separat mit `better-npm-audit` über `npm run test:audit` gegen die öffentliche npm-Registry; `npm ci` verwendet
weiterhin die lokal
konfigurierte Registry. Audit-Fehler werden nicht ignoriert.
Die Organizer und Prettier können Quelldateien ändern; prüfe diese Änderungen vor dem Commit. Pro Lauf gibt es ein
eigenes Log-Verzeichnis unter `logs/`.
