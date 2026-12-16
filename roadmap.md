# 🧭 NameSync – Roadmap

Die Anforderungen stehen im [Produktkonzept](NameSync.md). Diese Roadmap hält den Umsetzungsstand fest.

| Meilenstein                       | Stand            | Umfang                                                                                                  |
| --------------------------------- | ---------------- | ------------------------------------------------------------------------------------------------------- |
| 0. Projektbasis                   | ✅ Erledigt      | Vue, Build, Tests, Build-Infos und Precommit                                                            |
| 1. Lokale Namensrunde             | ✅ Umgesetzt     | Start, Pflichtfilter, Swipe und Buttons, bearbeitbare Ergebnisliste, Fortsetzen und Reset mit Countdown |
| 2. Auswahl teilen und vergleichen | ✅ Umgesetzt     | Versionierte Fragmentlinks, getrennte Kopie, Vergleichsfilter und teilbarer Vergleich                   |
| SPA-Routing                       | ✅ Umgesetzt     | Vue Router mit Web History, Direktrouten und statischer NGINX-Fallback                                  |
| 3. Offline-PWA                    | ✅ Umgesetzt     | Manifest, versionierter App-Cache, Offline-Links und kontrollierte Aktualisierung                       |
| 4. UI-Komponenten und Design      | ✅ Umgesetzt     | [Namensgarten](docs/design.md): zentrale Tailwind-Tokens, Cards, Buttons, Tiles und Hinweise            |
| 5. Testabdeckung und Abnahme      | ✅ Automatisiert | Vitest mit Mindestabdeckung und Playwright in [`E2E/`](E2E/)                                            |
| 6. Spielmodi und Moduswechsel     | ⬜ Als Nächstes  | Arena und Duel ergänzen; automatisch zwischen verfügbaren Modi wechseln                                 |
| 7. Veröffentlichung               | ⬜ Offen         | Rechtstexte, DNS, HTTPS und manuelle Abnahme auf `namesync.david-fischer.dev`                           |

## 🧪 Automatisierte Abnahme

**Automatisierte MVP-Abnahme:** 47 Vitest-Tests mit 98,10 % Zeilen-, 93,21 % Zweig-, 97,00 % Anweisungs- und
97,12 % Funktionsabdeckung. Die [Playwright-Übersicht](docs/e2e_overview.md) listet die geprüften Browserabläufe.

## 🎮 Nächster Umsetzungsschritt: Spielmodi

Grundlage sind die ergänzten [Spielregeln im Produktkonzept](NameSync.md#-spielmodi-und-automatischer-wechsel).
Alle Modi verwenden offene Namen aus dem aktuellen Filter und speichern dieselben Ja-/Nein-Bewertungen wie Swipe.

| Modus | Offene Namen                        | Standardgewicht | Wertung                                                                                                                                                               |
| ----- | ----------------------------------- | --------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Arena | Mindestens 6; pro Durchgang 6–10    | 45 %            | Pro Name Ja oder Nein wählen und bis zur Bestätigung umschalten. „Weiter“ ist erst aktiv, wenn alle gezeigten Namen bewertet sind, und übernimmt dann alle Wertungen. |
| Duel  | Mindestens 2; pro Durchgang genau 2 | 35 %            | Eine Einzelwahl ergibt Ja für den gewählten Namen und Nein für den anderen. Alternativ beide mit Ja oder beide mit Nein bewerten.                                     |
| Swipe | Mindestens 1; pro Durchgang genau 1 | 20 %            | Wie bisher per Geste oder Button mit Ja oder Nein bewerten.                                                                                                           |

1. Moduswahl als separate Logik umsetzen. Nach jedem abgeschlossenen Durchgang anhand der verbleibenden offenen Namen
   neu auswählen. Nur verfügbare Modi nehmen an der gewichteten Auswahl teil; bei einem offenen Namen folgt Swipe,
   bei keinem der bestehende Leerzustand. Die Gewichte stehen zentral in [`app.config.ts`](src/app.config.ts).
2. Arena und Duel als eigene mobile Ansichten in die bestehende Runde einhängen. Auswertung, Teilen und Fortsetzen
   sollen unabhängig vom Modus über den gemeinsamen Bewertungsstand funktionieren.
3. Mit Vitest die Wertungsregeln und die Moduswahl bei 0, 1, 2, 5, 6, 10 und mehr als 10 offenen Namen prüfen.
   Mit Playwright Arena-Bestätigung, Duel-Auswahl und den Wechsel bis zum letzten offenen Namen abdecken.

**Keine Migration:** Die SPA ist noch nicht produktiv. Bisherige Testspielstände und Links müssen bei nötigen
Änderungen an Zustand oder Linkformat nicht migriert oder durch Kompatibilitätslogik übernommen werden.

## 🚀 Vor Veröffentlichung

- Anschrift und erreichbaren Kontakt freigeben sowie [Impressum](docs/impressum.md) und
  [Datenschutzhinweise](docs/datenschutz.md) abschließend prüfen.
- Auf dem tatsächlichen HTTPS-Host und mindestens einem echten Mobilgerät Direkteinstieg, Linktausch,
  Installierbarkeit und Offline-Nutzung prüfen.
- Linklängen mit den aktiven MVP-Kategorien prüfen und die Kompatibilität künftiger Katalogversionen festlegen.
  `names-1` ersetzt `demo-1` ohne Migration. Unisex ist deaktiviert und für den MVP kein Release-Blocker.

Die übrigen [Post-MVP-Erweiterungen](NameSync.md#5-post-mvp) bleiben außerhalb dieses Meilensteins.
