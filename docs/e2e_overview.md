# 🎭 Playwright-Abdeckung

Die Suite in [`E2E/`](../E2E/) enthält **16 Szenarien in 12 Dateien**. Playwright führt jedes Szenario sowohl in
Desktop-Chromium als auch mit dem mobilen Pixel-5-Profil aus: **32 Testfälle** am lokal bereitgestellten
Produktionsbuild.

## ✅ Automatisiert geprüft

Der [Testmodus-Test](../E2E/testMode.spec.ts) aktiviert den Modus, startet mit 15 Namen, setzt die Testrunde nach
Neuladen fort und prüft gemeinsame Favoriten nach dem Teilen und Vergleichen.

Der [Einstellungs-Test](../E2E/settings.spec.ts) prüft, dass das Käfer-Icon GitHub in einem neuen Tab öffnet,
die Gewichte beim Verstellen 100 % ergeben und nach dem Neuladen erhalten bleiben.

Der [Moduswechsel-Test](../E2E/roundModes.spec.ts) spielt Arena, Duel und Swipe mit 13 offenen Namen durch.
Er prüft, dass Arena-Wertungen erst bei „Weiter“ gespeichert werden, eine Einzelwahl im Duel beide Namen bewertet
und am Ende automatisch Swipe erscheint. Die Duel-Wertungen bleiben nach dem Neuladen sichtbar.

| Bereich                                                     | Was der Test prüft                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| ----------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [About und Navigation](../E2E/about.spec.ts)                | „Über NameSync“ öffnet `/ueber`. Die Testversion und der maschinenlesbare Build-Zeitstempel werden angezeigt; `12:30:45 UTC` erscheint in Berliner Ortszeit als `13:30:45`. Neuladen bleibt auf der About-Seite, Browser-Zurück führt zum Start.                                                                                                                                                                                                                  |
| [Footer und Scrollen](../E2E/design.spec.ts)                | Bei 320 px Breite bleibt der Footer auf der kurzen Startseite und der langen Datenschutzseite am unteren Bildschirmrand. Der Datenschutztext ist bis zum Ende erreichbar und erzeugt keinen horizontalen Überlauf.                                                                                                                                                                                                                                                |
| [Mobiles Layout und Tastatur](../E2E/design.spec.ts)        | Bei 320 px Breite stimmen Hintergrundfarbe und sichtbarer Tastaturfokus. „Neue Runde“ ist mindestens 44 px hoch und per Enter bedienbar. Die native Geschlechtsauswahl zeigt ihren gewählten Zustand. Das Buchstabenraster enthält mindestens 30 Kacheln à 44 × 44 px mit 8 px Abstand; Q, X, Ä, Ö, Ü und ẞ sind auswählbar.                                                                                                                                      |
| [Filter, Bewertung und Reset](../E2E/selection.spec.ts)     | Männlich und weiblich sind verfügbar, Unisex nicht. Ohne Geschlechtsauswahl geht es nicht weiter; ohne Treffer kann keine Runde starten. Der Filter `Y` zeigt `Yannick`. Eine Bewertung übersteht das Neuladen. Die Ergebnissuche zeigt Treffer und Leerzustand; „Unentschieden“ öffnet den Namen wieder. Löschen bleibt bis zum Ablauf des Countdowns gesperrt. Danach ist der Spielstand auch nach Neuladen weg; `/ergebnisse` führt ohne Spielstand zum Start. |
| [Wischgeste](../E2E/swipe.spec.ts)                          | „Mag ich“ steht links und „Mag ich nicht“ rechts. Ein kurzes Wischen nach rechts zeigt „Mag ich nicht“, ohne die Bewertung zu speichern. Ein ausreichend weites Wischen nach links zeigt „Mag ich“, speichert die Bewertung und entfernt die Karte.                                                                                                                                                                                                               |
| [Auswahllinks und getrennte Kopien](../E2E/links.spec.ts)   | Der Auswahllink verweist auf `/link`; ein Fragmentlink am Domain-Root wird auf diese Route weitergeleitet. Das Bearbeiten einer getrennten Kopie erzeugt einen anderen Link, ohne den eigenen Stand zu ändern. Der Vergleich zeigt den Ja/Nein-Konflikt; der teilbare Link unter `/vergleich` funktioniert nach Neuladen. „Nur gleich gewählt“ blendet den Konflikt aus.                                                                                          |
| [Linktausch zwischen zwei Personen](../E2E/handoff.spec.ts) | Ein zweiter Browserkontext startet ohne den Stand des ersten. Zwei unabhängig gespeicherte Bewertungen lassen sich per Link vergleichen. Der Ja/Nein-Konflikt ist auf beiden Seiten sichtbar und beide ursprünglichen Auswahllinks bleiben unverändert.                                                                                                                                                                                                           |
| [Offline-PWA](../E2E/offline.spec.ts)                       | Der Service Worker übernimmt die Seite; das Manifest enthält `display: standalone` und `start_url: ./`. Ohne Netz lässt sich die App neu laden und zeigt den Offline-Hinweis. Eine Runde lässt sich starten, bewerten und nach Neuladen fortsetzen. Ein Auswahllink öffnet sich in einem neuen Tab desselben Browserkontexts, ein Vergleichslink zeigt den gemeinsamen Favoriten.                                                                                 |
| [PWA-Update](../E2E/update.spec.ts)                         | Eine neue Worker-Version wartet auf Bestätigung, während beide Cache-Versionen vorhanden sind. Nach „Aktualisieren und neu laden“ bleibt nur der neue Cache übrig; die gespeicherte Bewertung ist weiterhin sichtbar.                                                                                                                                                                                                                                             |
| [Rechtliche Hinweise](../E2E/legal.spec.ts)                 | Die Footer-Links führen zu `/impressum` und `/datenschutz`. Das Impressum zeigt den Entwurfsstatus. Die Datenschutzseite bleibt nach Neuladen erreichbar, zeigt den Abschnitt zur lokalen Speicherung und Offline-Nutzung und enthält keinen `mailto:`-Link.                                                                                                                                                                                                      |

## 🔎 Grenzen der automatisierten Abdeckung

Das mobile Profil emuliert ein Pixel 5 in Chromium. Der Swipe-Test verwendet Mausereignisse, auch im mobilen Profil. Die
Suite prüft weder echte Touch-Geräte noch Safari oder Firefox, die Installation über einen nativen Browserdialog oder
das Routing auf dem produktiven NGINX-/HTTPS-Host. Die hier beschriebene E2E-Abdeckung ist keine prozentuale
Codeabdeckung; diese wird separat mit Vitest ermittelt.

**Ausführen:** `npm run test:e2e` (bei Bedarf vorher `npm run test:e2e:install`). Browserprofile, Vorschau-Server und
feste Build-Testwerte stehen in [`playwright.config.ts`](../playwright.config.ts).
