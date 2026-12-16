# 🧭 NameSync – Roadmap

Die Anforderungen stehen im [Produktkonzept](NameSync.md). Diese Roadmap hält den Umsetzungsstand fest.

| Meilenstein                       | Stand            | Umfang                                                                                                  |
|-----------------------------------|------------------|---------------------------------------------------------------------------------------------------------|
| 0. Projektbasis                   | ✅ Erledigt      | Vue, Build, Tests, Build-Infos und Precommit                                                            |
| 1. Lokale Namensrunde             | ✅ Umgesetzt     | Start, Pflichtfilter, Swipe und Buttons, bearbeitbare Ergebnisliste, Fortsetzen und Reset mit Countdown |
| 2. Auswahl teilen und vergleichen | ✅ Umgesetzt     | Versionierte Fragmentlinks, getrennte Kopie, Vergleichsfilter und teilbarer Vergleich                   |
| SPA-Routing                       | ✅ Umgesetzt     | Vue Router mit Web History, Direktrouten und statischer NGINX-Fallback                                  |
| 3. Offline-PWA                    | ✅ Umgesetzt     | Manifest, versionierter App-Cache, Offline-Links und kontrollierte Aktualisierung                       |
| 4. UI-Komponenten und Design      | ✅ Umgesetzt     | [Namensgarten](docs/design.md): zentrale Tailwind-Tokens, Cards, Buttons, Tiles und Hinweise            |
| 5. Testabdeckung und Abnahme      | ✅ Automatisiert | Vitest mit Mindestabdeckung und Playwright in [`E2E/`](E2E/)                                            |
| 6. Veröffentlichung               | ⬜ Offen         | Rechtstexte, DNS, HTTPS und manuelle Abnahme auf `namesync.david-fischer.dev`                           |

## 🧪 Automatisierte Abnahme

**Automatisierte MVP-Abnahme:** 47 Vitest-Tests mit 98,10 % Zeilen-, 93,21 % Zweig-, 97,00 % Anweisungs- und
97,12 % Funktionsabdeckung. Die [Playwright-Übersicht](docs/e2e_overview.md) listet die geprüften Browserabläufe.

## 🚀 Vor Veröffentlichung

- Anschrift und erreichbaren Kontakt freigeben sowie [Impressum](docs/impressum.md) und
  [Datenschutzhinweise](docs/datenschutz.md) abschließend prüfen.
- Auf dem tatsächlichen HTTPS-Host und mindestens einem echten Mobilgerät Direkteinstieg, Linktausch,
  Installierbarkeit und Offline-Nutzung prüfen.
- Linklängen mit den aktiven MVP-Kategorien prüfen und die Kompatibilität künftiger Katalogversionen festlegen.
  `names-1` ersetzt `demo-1` ohne Migration. Unisex ist deaktiviert und für den MVP kein Release-Blocker.

Arena, Duel und weitere Erweiterungen bleiben im [Post-MVP](NameSync.md#5-post-mvp).
