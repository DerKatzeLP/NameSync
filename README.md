# 💛 NameSync

NameSync ist eine geplante Webapp für Paare auf Vornamensuche. Beide filtern und bewerten Namen unabhängig per Swipe,
tauschen ihre Auswahlstände per Link und finden im Vergleich gemeinsame Favoriten. Auch das Vergleichsergebnis lässt
sich als Link teilen.

🚧 **Projektstand:** Konzeptphase; die App ist noch nicht implementiert. Der MVP ist eine deutschsprachige,
offlinefähige PWA für Smartphone und Desktop. Die App-Dateien werden statisch über NGINX ausgeliefert; Bewertungen
und Vergleiche bleiben auf dem Gerät – ohne Konto, Backend, externe Dienste oder Tracking.

🛠️ **Technik:** Vue 3, Vite, TypeScript und Pinia; lokale Speicherung im Browser, Unit-Tests mit Vitest und E2E-Tests
mit
Playwright. Die [package.json](package.json) enthält außerdem Vue I18n, VueUse, Tailwind CSS, PrimeIcons und Chart.js
für optionale Diagramme. Für die beiden Organizer von `@derkatzelp` sind `npm run css-organize` und
`npm run tmp-organize` vorgesehen. App-Einstieg und Toolkonfiguration folgen mit der Implementierung.

📖 Das [Produktkonzept](NameSync.md) beschreibt den MVP. Weitere Spielmodi, die gemeinsame Shortlist und offene Fragen
stehen unter [Post-MVP](NameSync.md#5-post-mvp).

## 🧪 Lokale Precommit-Prüfung

Mit Node.js/npm, Bash und GNU Coreutils (unter Windows am besten innerhalb von WSL) startest du die Prüfung per
`npm run robust-precommit`. Der Standardlauf
installiert aus der Lockdatei mit `npm ci`; nur `npm run robust-precommit -- --update` aktualisiert Abhängigkeiten.
Das Skript ist kein automatischer Git-Hook.

Solange `src/` fehlt, laufen nur Installation und npm-Audit. Sobald App und Testkonfiguration vorhanden sind,
startet das Skript außerdem beide Organizer, die Formatierung, Unit-Tests mit Coverage, Build inklusive Typprüfung
und Playwright-Tests. Für die E2E-Tests müssen die Playwright-Browser installiert sein. Die Organizer und Prettier
können Quelldateien ändern; prüfe diese Änderungen vor dem Commit. Pro Lauf gibt es ein eigenes Log-Verzeichnis unter
`logs/`.