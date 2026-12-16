# 🧭 NameSync – Roadmap

Die Anforderungen stehen im [Produktkonzept](NameSync.md). Diese Roadmap hält den Umsetzungsstand fest.

| Meilenstein                       | Stand            | Umfang                                                                                                  |
| --------------------------------- | ---------------- | ------------------------------------------------------------------------------------------------------- |
| 0. Projektbasis                   | ✅ Erledigt      | Vue, Build, Tests, Build-Infos und Precommit                                                            |
| 1. Lokale Namensrunde             | ✅ Umgesetzt     | Start, Pflichtfilter, Swipe und Buttons, bearbeitbare Ergebnisliste, Fortsetzen und Reset mit Countdown |
| 2. Auswahl teilen und vergleichen | ✅ Umgesetzt     | Versionierte Fragmentlinks, getrennte Kopie, Vergleichsfilter und teilbarer Vergleich                   |
| 3. SPA-Routing                    | ✅ Umgesetzt     | Vue Router mit Web History, Direktrouten und statischer NGINX-Fallback                                  |
| 4. Offline-PWA                    | ✅ Umgesetzt     | Manifest, versionierter App-Cache, Offline-Links und kontrollierte Aktualisierung                       |
| 5. UI-Komponenten und Design      | ✅ Umgesetzt     | [Namensgarten](docs/design.md): zentrale Tailwind-Tokens, Cards, Buttons, Tiles und Hinweise            |
| 6. Testabdeckung und Abnahme      | ✅ Automatisiert | Vitest mit Mindestabdeckung und Playwright in [`E2E/`](E2E/)                                            |
| 7. Spielmodi und Moduswechsel     | ✅ Umgesetzt     | Arena, Duel und Swipe mit gewichteter Auswahl unter den verfügbaren Modi                                |
| 8. Issues melden                  | ✅ Umgesetzt     | Käfer-Icon öffnet [GitHub Issues](https://github.com/DerKatzeLP/NameSync/issues) in einem neuen Tab     |
| 9. Spielmodus-Gewichtung          | ✅ Umgesetzt     | Lokal speicherbare Regler in den Einstellungen; Summe bleibt bei 100 %                                  |
| 10. Veröffentlichung              | ⬜ Offen         | Rechtstexte, DNS, HTTPS und manuelle Abnahme auf `namesync.david-fischer.dev`                           |

## 🧪 Automatisierte Abnahme

**Automatisierte MVP-Abnahme:** 73 Vitest-Tests mit 98,32 % Zeilen- und 93,38 % Zweigabdeckung, einschließlich
Wertungsregeln und Moduswechsel. Die [Playwright-Übersicht](docs/e2e_overview.md) listet die Browserabläufe.
Die [Spielregeln](NameSync.md#2--mvp-spielmodi-und-bearbeitbare-ergebnisse) gelten für alle neuen Durchgänge.
Der Bewertungsstand hat dasselbe Speicher- und Linkformat wie zuvor; eine Migration ist nicht nötig.

## 🚀 Vor Veröffentlichung

- Anschrift und erreichbaren Kontakt freigeben sowie [Impressum](docs/impressum.md) und
  [Datenschutzhinweise](docs/datenschutz.md) abschließend prüfen.
- Auf dem tatsächlichen HTTPS-Host und mindestens einem echten Mobilgerät Direkteinstieg, Linktausch,
  Installierbarkeit und Offline-Nutzung prüfen.
- Linklängen mit den aktiven MVP-Kategorien prüfen und die Kompatibilität künftiger Katalogversionen festlegen.
  `names-1` ersetzt `demo-1` ohne Migration. Unisex ist deaktiviert und für den MVP kein Release-Blocker.

Die übrigen [Post-MVP-Erweiterungen](NameSync.md#5-post-mvp) bleiben außerhalb dieses Meilensteins.
