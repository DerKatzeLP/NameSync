# 🧭 NameSync – Roadmap

Die Anforderungen stehen im [Produktkonzept](NameSync.md). Diese Roadmap hält den Umsetzungsstand fest.

| Meilenstein                       | Stand                         | Umfang                                                                                                  |
| --------------------------------- | ----------------------------- | ------------------------------------------------------------------------------------------------------- |
| 0. Projektbasis                   | ✅ Erledigt                   | Vue, Build, Tests, Build-Infos und Precommit                                                            |
| 1. Lokale Namensrunde             | ✅ Umgesetzt mit Demo-Katalog | Start, Pflichtfilter, Swipe und Buttons, bearbeitbare Ergebnisliste, Fortsetzen und Reset mit Countdown |
| 2. Auswahl teilen und vergleichen | ⬜ Offen                      | Versionierte Fragmentlinks, getrennte Kopie, Vergleichsfilter und teilbarer Vergleich                   |
| 3. Offline-PWA                    | ⬜ Offen                      | Manifest, Service Worker, vollständiger Offline-Ablauf und Aktualisierung                               |
| 4. Veröffentlichung               | ⬜ Offen                      | Finaler Katalog, Rechtstexte, NGINX und MVP-Abnahme                                                     |

## 📦 Noch benötigt

- Namensdateien je Geschlechtskategorie für den finalen Katalog. Bis dahin nutzt der erste Meilenstein einen klar
  gekennzeichneten Demo-Katalog.
- Rechtstexte für die öffentliche Bereitstellung.

## 🛠️ Nächster Umsetzungsschritt

Für die Links das Format versionieren, den Rundenzustand kompakt im URL-Fragment kodieren und ungültige Daten abweisen.
Danach Fremdstände getrennt vom lokalen Stand öffnen und die Vergleichsansicht aufbauen.

Arena, Duel und weitere Erweiterungen bleiben im [Post-MVP](NameSync.md#5-post-mvp).
