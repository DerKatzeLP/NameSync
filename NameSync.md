# 💛 NameSync – Produktkonzept

NameSync hilft Paaren, einen Vornamen für ihr Kind zu finden. Beide bewerten Namen zunächst unabhängig voneinander,
tauschen danach ihre Auswahlstände per Link aus und sehen im Vergleich, welche Namen ihnen beiden gefallen.

Die App ist **Mobile-First**, unterstützt auch Desktop und läuft als **offlinefähige PWA**. Auswahlen, Filter und
Vergleiche werden ausschließlich auf dem Gerät verarbeitet. Es gibt keine Konten, kein Backend, keine externen Dienste
und kein Tracking. Der eigene NGINX-Server liefert nur die statischen Dateien der App aus.

## 1. 🔎 MVP: Start und Filter

Der Startbildschirm bietet eine neue Runde, das Fortsetzen des lokal gespeicherten Stands, das Öffnen eines Links und
den Vergleich zweier Auswahlstände. Sobald ein eigener Stand vorliegt, ist das Zurücksetzen über das Zahnrad
erreichbar. Impressum und Datenschutzhinweise sind außerhalb der Spielrunde im Footer verlinkt. Während des Spiels
sind sie über das Info-Symbol erreichbar und dort wie die Namensquellen standardmäßig eingeklappt.
Der Freigabestatus steht in der [Roadmap](roadmap.md).

Für jede **neue Runde** ist der Filterassistent verpflichtend. Beim Fortsetzen einer bestehenden Runde werden die
gespeicherten Filter wiederhergestellt.

1. **Geschlecht:** Genau eine aktive Kategorie auswählen: im MVP männlich oder weiblich. Unisex ist per Feature-Flag
   deaktiviert.
2. **Namensumfang:** „Gängige Namen“, „Alle Namen“ oder „2025 (Rostock)“ wählen. „Alle Namen“ meint den vollständigen
   importierten Katalog, nicht alle existierenden Vornamen. Die Auswahl 2025 ist regional, keine bundesweite Rangliste.
3. **Anfangsbuchstaben:** A–Z, Ä, Ö, Ü und ẞ stehen auch ohne Treffer im Katalog zur Auswahl. Weitere Initialen aus
   dem Katalog werden ergänzt. Buchstaben lassen sich einzeln oder über „Alle“ und „Keiner“ auswählen.
   Ein Name mit É beginnt für den Filter nicht mit E.
4. **Besonderheiten:** Nach Namenslänge und Bindestrich filtern. Die Auswahl 2025 ist eine Namensliste und kein
   allgemeiner Filter nach Modernität oder Seltenheit.

Vor dem Start zeigt der Assistent die Trefferzahl. Bei null Treffern kann die Runde nicht starten; die Filter bleiben
bearbeitbar. Filteränderungen löschen keine vorhandenen Bewertungen.

**Testmodus:** Über das Zahnrad aktivierbar. Eine Testrunde verwendet je 15 männliche oder weibliche Namen vor dem
Filtern. Die normalen Spiel- und Vergleichsfunktionen bleiben verfügbar. Der Browser speichert den Testspielstand
getrennt; das Umschalten lädt den anderen Stand. Auswahllinks tragen die Testliste mit und lassen sich auch ohne
aktivierten Testmodus öffnen.

### Namenskatalog

Die [Namenslisten](src/catalog/SOURCES.md) werden mit der App ausgeliefert und stehen nach Einrichtung des
Offline-Caches
auch ohne Netz bereit. Jeder Katalogeintrag erhält eine stabile ID; unterschiedliche Schreibweisen wie „Luca“
und „Luka“ bleiben getrennt bewertbar. Herkunft und Sprache werden im MVP nicht als Filter angeboten. Eigene Namen
lassen sich noch nicht ergänzen.

| Länge  | Buchstaben | Typische Silbenzahl | Beispiele                                   |
| ------ | ---------- | ------------------- | ------------------------------------------- |
| Kurz   | 2–4        | 1–2                 | Mia, Jan, Leo, Tom, Lia, Noah               |
| Mittel | 5–7        | 2–3                 | Lukas, David, Hannah, Jonas                 |
| Lang   | ab 8       | 3–4                 | Alexander, Magdalena, Maximilian, Valentina |

Die Längenauswahl zeigt diese Angaben als kursiven Hinweis. Für den Filter zählt nur die Buchstabenanzahl;
Silbenzahlen dienen zur Orientierung und der Bindestrich ist ein separates Merkmal.

## 2. 👆 MVP: Spielmodi und bearbeitbare Ergebnisse

Die App spielt mit offenen Namen aus dem aktuellen Filter. Sie mischt die Namen und zieht für jeden Durchgang einen
verfügbaren Modus. Die Standardgewichte stehen in [`app.config.ts`](src/app.config.ts). Im Zahnrad lassen sich eigene
Gewichte speichern; die Regler passen das übrige Gewicht
automatisch an, sodass die Summe 100 % bleibt. Die Einstellungen gelten ab dem nächsten Durchgang und werden
getrennt vom Bewertungsstand lokal gespeichert, nicht in Links übernommen. Nicht verfügbare Modi werden
übersprungen. Wenn kein verfügbarer Modus ein positives Gewicht hat oder nur ein Name offen ist, folgt Swipe.

### Swipe

Auf der Karte steht nur der Name. Nach links wischen oder den linken Button „Mag ich“ drücken setzt die Bewertung
auf **Ja**; nach rechts wischen oder den rechten Button „Mag ich nicht“ drücken setzt sie auf **Nein**.
Die Karte folgt der Geste und zeigt die Richtung als Text. Eine kurze Geste
springt ohne Bewertung zurück. Beschriftete Buttons bieten dieselbe Bedienung ohne Gesten und ohne Farberkennung.
Anschließend erscheint der nächste offene Name. Bei aktivierter Bewegungsreduktion bleibt die Karte beim Ziehen still.

### Arena und Duel

**Arena** ist ab sechs offenen Namen verfügbar und zeigt bis zu zehn auf einmal. Pro Name wird Ja oder Nein gewählt.
Ein erneuter Klick wechselt die Bewertung. Erst wenn alle gezeigten Namen bewertet sind, ist „Weiter“ aktiv und
übernimmt alle Wertungen gemeinsam.

**Duel** ist ab zwei offenen Namen verfügbar und zeigt genau zwei. Die Einzelwahl setzt den gewählten Namen auf Ja
und den anderen auf Nein. „Beide Ja“ und „Beide Nein“ bewerten beide Namen gleich.

### Ergebnisse

Es gibt kein Rundenziel: Der Zwischenstand ist jederzeit erreichbar, und die Auswahl lässt sich später fortsetzen. Jeder
Name hat pro Auswahlstand genau einen Status: **Mag ich**, **Unentschieden** oder **Mag ich nicht**. Unentschieden ist
keine Ablehnung und wird nicht als Ja oder Nein gespeichert.

Der Fortschritt zeigt ausdrücklich die Anzahl **„Bewertet“** und **„Offen“** für die aktuelle Runde. Filterübersicht und
Trefferzahl helfen, den gewählten Namensumfang und den aktuellen Stand einzuordnen.

Die Ergebnisliste lässt sich live filtern. Jede Zeile zeigt den Namen und ein Chevron. Beim Aufklappen erscheint
darunter eine Flexbox über die gesamte Zeilenbreite mit drei beschrifteten Optionen: **Mag ich** (leicht grün),
**Unentschieden** (leicht gelb) und **Mag ich nicht** (leicht rot). Die Auswahl ändert die Bewertung direkt;
„Unentschieden“ entfernt eine frühere Ja-/Nein-Bewertung. Die Ansicht zeigt auch, wie viele Namen im aktuellen Filter
bewertet beziehungsweise offen sind.

## 3. 🔗 MVP: Speichern, Teilen und Vergleichen

### Auswahlstand öffnen und fortsetzen

Pinia verwaltet den laufenden Zustand; der letzte eigene Auswahlstand bleibt im Browser-`localStorage` erhalten. Ein
geteilter Auswahllink stellt die Geschlechtskategorie, den Namensumfang, Anfangsbuchstaben, Besonderheiten sowie alle
Ja-/Nein-Bewertungen wieder her. Der Link muss die zufällige Reihenfolge nicht reproduzieren. Beim Öffnen eines fremden
Links bietet die App
eine getrennte Kopie an und überschreibt den gespeicherten eigenen Stand nicht automatisch.

Links sind eigenständige Momentaufnahmen, keine Live-Synchronisierung. Die App speichert den Stand als versionierte
Bitmasken im URL-Fragment; der Browser sendet dieses Fragment nicht an NGINX. Ungültige Daten und nicht unterstützte
Versionen werden abgewiesen. Die Kodierung ist keine Verschlüsselung: Wer den Link hat, kann den Stand lesen.
Änderungen an einer getrennten Kopie bleiben bis zum Verlassen oder Neuladen im Arbeitsspeicher und lassen sich als
neuer Link sichern.

### Zwei Auswahlstände vergleichen

Beide Personen wählen zunächst unabhängig ihre Filter und bewerten Namen. Zum Vergleichen werden zwei
**NameSync-Auswahllinks** benötigt; sie lassen sich auf der Startseite unter **„Auswahlen vergleichen“** eingeben.
Alternativ kann eine Person ihren eigenen gespeicherten Stand mit einem fremden Link vergleichen. Fremde Links zeigt
NameSync zunächst als getrennte Kopie. Die Eingabe muss ein gültiges NameSync-Fragment enthalten; zwei einzelne
Auswahllinks werden für den Vergleich benötigt, kein Vergleichslink.

Der Vergleich verändert keinen der beiden Einzelstände. Er berücksichtigt gemeinsame Einträge aus dem Katalog sowie
gespeicherte Ja-/Nein-Bewertungen, auch wenn ein Name außerhalb der aktuellen Filter einer Person liegt. Pro Person wird
deshalb die Bewertung getrennt von **„Außerhalb der Filter“** angezeigt. Ein ausgeschlossener oder noch nicht bewerteter
Name gilt nicht automatisch als Nein.

| Stand von Person 1  | Stand von Person 2            | Anzeige                              |
| ------------------- | ----------------------------- | ------------------------------------ |
| Ja                  | Ja                            | Gemeinsamer Favorit                  |
| Ja                  | Unentschieden/offen           | Einseitiger Favorit ohne Gegenstimme |
| Ja                  | Nein                          | Konflikt                             |
| Nein                | Ja                            | Konflikt                             |
| Nein                | Nein oder Unentschieden/offen | Ablehnung                            |
| Unentschieden/offen | Unentschieden/offen           | Beidseitig offen                     |

Oberhalb der Liste fasst der Vergleich für jede Person Namenskategorie, Namensumfang, Anfangsbuchstaben, Länge und
Bindestrichfilter zusammen. Für jeden Namen außerhalb eines Filters erscheint zusätzlich der konkrete Grund, etwa ein
anderer Anfangsbuchstabe oder Namensumfang. Die Liste kann nach **„Nur gleich gewählt“**, **„Außerhalb der Filter“**
oder einer Bewertungskategorie gefiltert werden. Namen, die für beide außerhalb der Filter und von beiden noch nicht
bewertet sind, werden nicht angezeigt. Das
hält den Vergleich auf Namen fokussiert, die mindestens eine Person sehen, bewertet oder als Favorit markiert hat.

**„Vergleich teilen“** erstellt einen eigenen Link mit beiden vollständigen Auswahlständen, einschließlich Filtern und
Bewertungen. Er öffnet beim Empfänger dieselbe Gegenüberstellung, ändert aber keine lokalen Einzelstände und erzeugt
keine gemeinsame Shortlist. Die Linkkodierung ist keine Verschlüsselung: Wer den Link erhält, kann beide enthaltenen
Stände lesen und weitergeben. Links mit ungültigem Inhalt oder nicht unterstützter Namenslisten-/Katalogversion werden
mit einer Fehlermeldung abgewiesen.

### Zurücksetzen

„Zurücksetzen“ löscht nach Bestätigung Bewertungen, Filter, Fortschritt und den lokal gespeicherten Auswahlstand. Der
Dialog benennt diese Folgen ausdrücklich und weist darauf hin, dass bereits geteilte Links gültig bleiben.
**„Abbrechen“** ist sofort verfügbar. **„Löschen“** bleibt bis zum Ablauf des sichtbaren Countdowns deaktiviert.
Der Countdown beträgt derzeit **5 Sekunden** (siehe [`app.config.ts`](src/app.config.ts)).

## 4. 🛠️ MVP: Technik und Qualität

- **Anwendung:** Vue 3 mit Vue Router, Vite und TypeScript, Pinia für den Laufzeitzustand und `localStorage` für den
  eigenen Auswahlstand. Gemeinsame Einstellungen stehen in [`app.config.ts`](src/app.config.ts).
- **Oberfläche:** Mobile First mit Desktop-Unterstützung. Die Oberfläche ist deutsch; Vue I18n lädt die Texte aus
  [`src/locales/`](src/locales/). Tailwind CSS und PrimeIcons folgen dem [Designsystem](docs/design.md).
- **Betrieb:** Nach Einrichtung des Offline-Caches funktionieren Filtern, Bewerten, Fortsetzen und der Vergleich
  aus vorhandenen Links ohne Netz. Einrichtung und Release-Prüfung stehen in der [README](README.md), die
  geprüften Browserabläufe in der [Playwright-Übersicht](docs/e2e_overview.md).

## 5. Post-MVP

Die folgenden Punkte sind Vorschläge, keine zugesagten Funktionen. Mobile First, Offline-Nutzung und lokale
Datenverarbeitung bleiben die Leitplanken. Die [Roadmap](roadmap.md) hält Meilensteine und Freigabestatus fest;
dieser Abschnitt sammelt die konkreten Verbesserungen und offenen Produktentscheidungen.

### 📋 Bestand und Dokumentation überarbeiten

| Priorität    | Bereich                      | Konkrete Überarbeitung                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| ------------ | ---------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Vor Freigabe | Recht und Betrieb            | Freigegebene Anschrift und erreichbaren Kontakt ergänzen. Datenschutzhinweise mit den tatsächlichen Protokollen am HTTPS-Einstieg und im App-Container abgleichen. Freigegebene Texte in `legal.locale.json` pflegen; die Markdown-Entwürfe als Checklisten für offene Fragen nutzen.                                                                                                                                                                      |
| Vor Freigabe | Katalog und Weiterverwendung | Für die Vollkataloge fehlen in den [Quellenangaben](src/catalog/SOURCES.md) Aussagen zur Weiterverwendung. Rechte für die Auslieferung klären oder die Listen durch nachvollziehbar lizenzierte Daten ersetzen. CC0 für die Rostocker Vergleichsdaten ist keine Lizenz für die Vollkataloge. Pro Quelle Herkunft, Stand, Auswahlregel und Lizenz pflegen.                                                                                                  |
| Vor Freigabe | Spielstände und Links        | Für den aktiven Katalog `names-2` dokumentieren, welche Linkformate gelesen und geschrieben werden, und die veraltete Versionsnotiz in der Roadmap ersetzen. Vor Katalogänderungen mit festen Vergleichsdateien prüfen, welche älteren Links und lokalen Stände lesbar bleiben. Linklängen für Einzel- und Vergleichslinks in typischen Messengern testen. Bei nicht mehr unterstützten Links eine klare Fehlermeldung ohne stilles Zurücksetzen vorsehen. |
| Vor Freigabe | Release und Abnahme          | DNS/HTTPS-Einrichtung, tatsächlich ausgelieferten Build und manuelle Abnahme getrennt dokumentieren. Die Prüfungen auf dem HTTPS-Host und auf echten Mobilgeräten in der Roadmap abhaken: Direktrouten, Linktausch, Installation, Offline-Nutzung sowie Update und Rückfall. Eine bestandene Chromium-Emulation ersetzt den Gerätetest nicht.                                                                                                              |
| Zeitnah      | Einstieg und Build           | Die README als Einstieg für Nutzung und Entwicklung belassen, wiederkehrende Befehle bündeln und Details verlinken. Dev-Start ohne `.env` vom Produktionsbuild unterscheiden: `prebuild` liest derzeit `.env` und aktualisiert vorhandene `VITE_DATE`-/`VITE_VERSION`-Zeilen. Einen frischen Checkout ohne `.env` ausdrücklich testen und entweder den Build robust machen oder den nötigen Vorbereitungsschritt dokumentieren.                            |
| Zeitnah      | Automatisierte Tests         | [Playwright-Übersicht](docs/e2e_overview.md) mit den Specs abgleichen: derzeit 15 Szenarien in 11 Dateien und zwei Chromium-Profile; die Vollkatalog-Auswahl und das mobile Swipe-/Duel-Layout fehlen dort als eigene Prüfpunkte. Einen Browser-Test für „2025 (Rostock)“ vom Filter bis zum Linkimport und einen Test mit Touch-Gesten ergänzen. Statische Coverage-Zahlen in der Roadmap datieren oder auf den aktuellen Prüfbericht verweisen.          |
| Zeitnah      | Design und Bedienbarkeit     | [Designsystem](docs/design.md) als Referenz für Komponenten und Layout pflegen, statt dieselben Regeln in mehreren Dokumenten zu wiederholen. `AppCollapser` und die Regler ergänzen; Fokusführung, Kontraste, Screenreader-Beschriftungen und Touch-Ziele auf schmalen Displays gezielt prüfen.                                                                                                                                                           |

### 💡 Produktideen nach Nutzen und Aufwand

| Reihenfolge      | Feature                                          | Nutzen und erste Ausbaustufe                                                                                                                                                                                                                                                                               |
| ---------------- | ------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1 · klein        | **Letzte Entscheidung rückgängig machen**        | Eine versehentliche Geste ohne Umweg über die Ergebnisliste korrigieren. Bei Arena und Duel den gesamten zuletzt bestätigten Durchgang zurücknehmen, nicht eine willkürliche Einzelstimme.                                                                                                                 |
| 2 · mittel       | **Gemeinsame Shortlist**                         | Im Vergleich mit den beidseitigen Favoriten starten und sie gemeinsam priorisieren. Einseitige Favoriten und Konflikte bewusst getrennt behandeln. Die Einzelstände bleiben unverändert; ein teilbarer Shortlist-Stand kann später folgen.                                                                 |
| ✅ Umgesetzt     | **Fortschritt und Filter verständlicher machen** | Fortschritt ist mit „Bewertet“ und „Offen“ beschriftet. Der Vergleich fasst die aktiven Filter beider Personen zusammen und nennt pro ausgeschlossenem Namen den passenden Filtergrund.                                                                                                                    |
| 4 · mittel       | **Lokale Sicherung und mehrere Runden**          | Spielstände als Datei exportieren und validiert importieren, bevor Browserdaten gelöscht oder Geräte gewechselt werden. Optional mehrere benannte lokale Runden verwalten, ohne beim Start den bisherigen Stand zu ersetzen.                                                                               |
| 5 · mittel       | **Eigene Namen und Schreibvarianten**            | Eigene Vorschläge lokal ergänzen und zunächst getrennt vom Katalog bewerten. Für geteilte Stände ein versioniertes Format vorsehen; Schreibvarianten nur nach ausdrücklicher Bestätigung zusammenfassen. Unisex erst mit einer belastbaren Liste freigeben.                                                |
| 6 · mittel       | **Mehr Kontext beim Entscheiden**                | Eine optionale, offline verfügbare Detailkarte für Herkunft, Bedeutung oder Aussprache ergänzen, sofern geeignete Quellen vorliegen. Vergabezahlen immer mit Jahr und Region beschriften. Optional die volle Namenskombination mit einem Nachnamen ausprobieren, ohne ihn in geteilte Links zu übernehmen. |
| 7 · klein–mittel | **Spielweise anpassen**                          | Zusätzlich zu den Gewichten einen Modus für eine Runde fixieren oder eine kompaktere Arena anbieten. Wenn die Mindestzahl an offenen Namen unterschritten ist, den Wechsel erklären und mit einem verfügbaren Modus fortfahren.                                                                            |
| Später · groß    | **Vergleich mit mehr als zwei Personen**         | Zuerst prüfen, ob ein Mehrpersonenvergleich über separate Auswahlstände genügt. Live-Synchronisierung erst planen, wenn Nutzen, Infrastruktur, Datenschutz und Offline-Konflikte geklärt sind; kein Konto und kein Backend als Voraussetzung für bestehende Funktionen.                                    |

**Empfohlener Start:** Die Freigabepunkte zuerst abschließen. Danach „Rückgängig“ und die gemeinsame Shortlist
umsetzen: Beide verbessern den Weg zur Entscheidung, ohne dafür ein Backend einzuführen.
