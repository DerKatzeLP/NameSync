# 🧭 NameSync – Roadmap

Die Anforderungen stehen im [Produktkonzept](NameSync.md). Diese Roadmap hält den Umsetzungsstand fest.

| Meilenstein                       | Stand                         | Umfang                                                                                                  |
| --------------------------------- | ----------------------------- | ------------------------------------------------------------------------------------------------------- |
| 0. Projektbasis                   | ✅ Erledigt                   | Vue, Build, Tests, Build-Infos und Precommit                                                            |
| 1. Lokale Namensrunde             | ✅ Umgesetzt mit Demo-Katalog | Start, Pflichtfilter, Swipe und Buttons, bearbeitbare Ergebnisliste, Fortsetzen und Reset mit Countdown |
| 2. Auswahl teilen und vergleichen | ✅ Umgesetzt mit Demo-Katalog | Versionierte Fragmentlinks, getrennte Kopie, Vergleichsfilter und teilbarer Vergleich                   |
| SPA-Routing                       | ✅ Umgesetzt                  | Vue Router mit Web History, kompatible Fragmentlinks und statischer NGINX-Fallback                      |
| 3. Offline-PWA                    | ✅ Umgesetzt                  | Manifest, versionierter App-Cache, Offline-Links und kontrollierte Aktualisierung                       |
| 4. UI-Komponenten und Design      | ⬜ Als Nächstes               | Wiederverwendbare Cards, Buttons und Tiles; einheitliches Tailwind-Design                               |
| 5. Testabdeckung und Abnahme      | ⬜ Vor Release verpflichtend  | Unit-, Komponenten- und Playwright-Tests für die vollständigen MVP-Abläufe                              |
| 6. Veröffentlichung               | ⬜ Offen                      | Finaler Katalog, Rechtstexte, DNS und NGINX mit HTTPS für `namesync.david-fischer.dev`                  |

## 📦 Noch benötigt

- [Männliche Namensdatei](src/catalog/male.json) und [weibliche Namensdatei](src/catalog/female.json) liegen vor.
  Die Unisex-Liste fehlt; bis zum Katalogwechsel bleibt der Demo-Katalog aktiv.
- Impressum und Datenschutzhinweise sind als Entwürfe verlinkt. Für die Veröffentlichung fehlen die freigegebene
  Anschrift, ein erreichbarer Kontakt und die abschließende Prüfung des [Datenschutzentwurfs](docs/datenschutz.md).

## 🛠️ Nächster Umsetzungsschritt

**UI und Design:** Wiederkehrende Oberflächen aus den Views als Cards, Buttons, Tiles und weitere Basiskomponenten
auslagern. Farben, Typografie, Abstände und Zustände als gemeinsame Tailwind-CSS-Designwerte festlegen. Die App darf
verspielt und kindlich wirken, soll für Eltern aber klar und ruhig bedienbar bleiben. Kontrast, Tastaturfokus,
ausreichende Touch-Flächen und reduzierte Bewegung mit einplanen.

**Tests vor Veröffentlichung:** Ausgangsstand laut lokalem Vitest-Lauf: 14 bestandene Tests in 4 Dateien,
37,39 % Zeilen- und 33,15 % Zweigabdeckung. Die 0 % bei Vue-Views, Router und PWA im Vitest-Bericht enthalten
keine Aussage über Playwright-Abdeckung. Vitest für Katalog, Filter, Linkformat, Vergleich, Speicherfehler und
Komponentenzustände ausbauen. Playwright soll die vollständigen MVP-Abläufe auf Mobil und Desktop abdecken:
Filterassistent, Swipe und Buttons, Ergebnisbearbeitung, Reset, Linktausch in getrennten Browserkontexten,
Direktrouten, Offline-Einstieg, PWA-Update und Erhalt des lokalen Stands. Abdeckungsziele und eine
verbindliche Release-Prüfung festlegen.

Die Links verwenden versionierte Bitmasken im URL-Fragment. Die endgültigen Linklängen sind mit dem späteren
Produktionskatalog zu prüfen; das Demo-Katalogformat ist keine Zusage für dessen Versionskompatibilität.

Arena, Duel und weitere Erweiterungen bleiben im [Post-MVP](NameSync.md#5-post-mvp).
