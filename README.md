# 💛 NameSync

NameSync ist eine geplante Webapp für Paare auf Vornamensuche. Beide filtern und bewerten Namen unabhängig per Swipe,
tauschen ihre Auswahlstände per Link und finden im Vergleich gemeinsame Favoriten. Auch das Vergleichsergebnis lässt
sich als Link teilen.

🚧 **Projektstand:** Namensauswahl, Teilen und Vergleich sind mit einem Demo-Katalog verfügbar, nach dem ersten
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

Installiere die Abhängigkeiten mit `npm ci` und starte die App mit `npm run dev`. Über „Neue Runde“ gelangst du zum
Filterassistenten; „Über NameSync“ öffnet die Build-Informationen. Lege bei Bedarf eine lokale `.env` auf Basis von [
`.env.example`](.env.example) an, ohne eine
vorhandene `.env` zu überschreiben. `VITE_VERSION` setzt die angezeigte Version; `VITE_DATE` ist der
Referenzzeitpunkt als ISO-Zeitstempel mit Zeitzone. Die Ansicht zeigt ihn in Berliner Zeit an.

Nach Änderungen den Dev-Server neu starten bzw. mit `npm run build` neu bauen. Vite gibt aus der Umgebung nur
diese beiden Werte an die App weiter. Sie sind öffentlich; Zugangsdaten gehören nicht in Client-Variablen.

## 🌐 Statisch mit NGINX hosten

Mit `npm run build` bauen und den **Inhalt** von `dist/` in den Document Root kopieren. Im bestehenden NGINX-Serverblock
genügt für NameSync am Domain-Root dieser SPA-Fallback. Pfad bei Bedarf anpassen:

```nginx
root /var/www/namesync;

location / {
    try_files $uri $uri/ /index.html;
}
```

Damit funktionieren auch direkte Aufrufe und Neuladen auf `/ueber`, `/ergebnisse`, `/link` und `/vergleich`.
Kein Proxy oder Anwendungsserver ist nötig. Die Auswahldaten stehen weiterhin im `#ns=…`-Fragment und erreichen NGINX
nicht.

Für die Offline-PWA braucht der Produktivauftritt HTTPS; lokal genügt `localhost`. Der Service Worker ist nur
im Produktionsbuild aktiv: `npm run build` und danach `npm run preview`. Nach dem ersten vollständigen Laden bleiben
App und Katalog für Offline-Aufrufe im Browser verfügbar. Aktualisierungen lassen sich über „Aktualisieren und neu
laden“
aktivieren; der lokale Auswahlstand bleibt erhalten. `sw.js` nicht mit `immutable` ausliefern und bei einem
Deployment `dist/` als vollständigen Stand veröffentlichen.

## 🌍 Übersetzungen

Die Texte liegen thematisch getrennt als `*.locale.json` in [`src/locales/`](src/locales/). Jede Datei enthält
zuerst die Sprache und darunter ihren Namensraum, z. B. `de` → `aboutView` → `title`. [`src/i18n.ts`](src/i18n.ts)
lädt alle passenden Dateien automatisch. Jeder Namensraum darf pro Sprache nur einmal vorkommen.
Deutsch ist derzeit die einzige Sprache und zugleich die Rückfallsprache.

## 🧪 Lokale Precommit-Prüfung

Mit Node.js/npm, Bash und GNU Coreutils (unter Windows am besten innerhalb von WSL) startest du die Prüfung per
`npm run robust-precommit`. Der Standardlauf installiert aus der Lockdatei mit `npm ci`; nur
`npm run robust-precommit -- --update` aktualisiert Abhängigkeiten.
Das Skript ist kein automatischer Git-Hook.

Das Skript startet beide Organizer, die Formatierung, Unit-Tests mit Coverage, den Build inklusive Typprüfung und
die Playwright-Tests. Installiere für die E2E-Tests einmalig Chromium mit `npx playwright install chromium`.
Die Organizer und Prettier können Quelldateien ändern; prüfe diese Änderungen vor dem Commit. Pro Lauf gibt es ein
eigenes Log-Verzeichnis unter `logs/`.
