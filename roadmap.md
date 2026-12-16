# 🧭 NameSync – Roadmap

Die Anforderungen stehen im [Produktkonzept](NameSync.md). Diese Roadmap hält den Umsetzungsstand fest.

| Meilenstein                       | Stand                         | Umfang                                                                                                  |
| --------------------------------- | ----------------------------- | ------------------------------------------------------------------------------------------------------- |
| 0. Projektbasis                   | ✅ Erledigt                   | Vue, Build, Tests, Build-Infos und Precommit                                                            |
| 1. Lokale Namensrunde             | ✅ Umgesetzt mit Demo-Katalog | Start, Pflichtfilter, Swipe und Buttons, bearbeitbare Ergebnisliste, Fortsetzen und Reset mit Countdown |
| 2. Auswahl teilen und vergleichen | ✅ Umgesetzt mit Demo-Katalog | Versionierte Fragmentlinks, getrennte Kopie, Vergleichsfilter und teilbarer Vergleich                   |
| SPA-Routing                       | ✅ Umgesetzt                  | Vue Router mit Web History, kompatible Fragmentlinks und statischer NGINX-Fallback                      |
| 3. Offline-PWA                    | ⬜ Offen                      | Manifest, Service Worker, vollständiger Offline-Ablauf und Aktualisierung                               |
| 4. Veröffentlichung               | ⬜ Offen                      | Finaler Katalog, Rechtstexte, NGINX und MVP-Abnahme                                                     |

## 📦 Noch benötigt

- Namensdateien je Geschlechtskategorie für den finalen Katalog. Bis dahin nutzt der erste Meilenstein einen klar
  gekennzeichneten Demo-Katalog.
- Rechtstexte für die öffentliche Bereitstellung.

## 🛠️ Nächster Umsetzungsschritt

Die App und den Katalog per Service Worker offline bereitstellen. Danach prüfen, ob Auswahl- und Vergleichslinks
auch ohne Netz auf einem Gerät funktionieren, das NameSync zuvor geladen hat.

Die Links verwenden versionierte Bitmasken im URL-Fragment. Die endgültigen Linklängen sind mit dem späteren
Produktionskatalog zu prüfen; das Demo-Katalogformat ist keine Zusage für dessen Versionskompatibilität.

Arena, Duel und weitere Erweiterungen bleiben im [Post-MVP](NameSync.md#5-post-mvp).
