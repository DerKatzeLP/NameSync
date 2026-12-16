# 🧭 NameSync – Roadmap

Die Anforderungen stehen im [Produktkonzept](NameSync.md). Diese Roadmap hält den Umsetzungsstand fest.

| Meilenstein                       | Stand            | Umfang                                                                                                  |
| --------------------------------- | ---------------- | ------------------------------------------------------------------------------------------------------- |
| 0. Projektbasis                   | ✅ Erledigt      | Vue, Build, Tests, Build-Infos und Precommit                                                            |
| 1. Lokale Namensrunde             | ✅ Umgesetzt     | Start, Pflichtfilter, Swipe und Buttons, bearbeitbare Ergebnisliste, Fortsetzen und Reset mit Countdown |
| 2. Auswahl teilen und vergleichen | ✅ Umgesetzt     | Versionierte Fragmentlinks, getrennte Kopie, Vergleichsfilter und teilbarer Vergleich                   |
| SPA-Routing                       | ✅ Umgesetzt     | Vue Router mit Web History, kompatible Fragmentlinks und statischer NGINX-Fallback                      |
| 3. Offline-PWA                    | ✅ Umgesetzt     | Manifest, versionierter App-Cache, Offline-Links und kontrollierte Aktualisierung                       |
| 4. UI-Komponenten und Design      | ✅ Umgesetzt     | [Namensgarten](docs/design.md): zentrale Tailwind-Tokens, Cards, Buttons, Tiles und Hinweise            |
| 5. Testabdeckung und Abnahme      | ✅ Automatisiert | Vitest mit Mindestabdeckung und Playwright in [`E2E/`](E2E/)                                            |
| 6. Veröffentlichung               | ⬜ Offen         | Finaler Katalog, Rechtstexte, DNS und NGINX mit HTTPS für `namesync.david-fischer.dev`                  |

## 📦 Noch benötigt

- [Männliche Namensdatei](src/catalog/male.json) und [weibliche Namensdatei](src/catalog/female.json) sind aktiv.
  Unisex ist im MVP per Feature-Flag deaktiviert; die Beispielliste bleibt im Katalog.
- Impressum und Datenschutzhinweise sind als Entwürfe verlinkt. Für die Veröffentlichung fehlen die freigegebene
  Anschrift, ein erreichbarer Kontakt und die abschließende Prüfung des [Datenschutzentwurfs](docs/datenschutz.md).

## 🛠️ Nächster Umsetzungsschritt

**Automatisierte MVP-Abnahme:** 47 Vitest-Tests mit 98,10 % Zeilen-, 93,21 % Zweig-, 97,00 % Anweisungs- und
97,12 % Funktionsabdeckung. `npm run test:release` prüft Typen, Mindestabdeckung und die Playwright-Suite am
Produktionsbuild. Sie deckt u. a. Filter, Swipe, Ergebnisbearbeitung, Reset, Linktausch in getrennten Browserkontexten,
Direktrouten, schmale Ansichten mit Tastaturfokus, Offline-Einstieg und das PWA-Update ab.

**Vor Veröffentlichung:** Auf dem tatsächlichen HTTPS-Host und mindestens einem echten Mobilgerät Direkteinstieg,
Linktausch, Installierbarkeit und Offline-Nutzung prüfen. Automatisierte Chromium-Tests ersetzen diese Abnahme nicht.

Die Links verwenden versionierte Bitmasken im URL-Fragment. `names-1` ersetzt `demo-1` ohne Migration. Vor dem
Release die Linklängen mit allen drei vollständigen Listen prüfen und die Kompatibilität künftiger Versionen klären.

Arena, Duel und weitere Erweiterungen bleiben im [Post-MVP](NameSync.md#5-post-mvp).
