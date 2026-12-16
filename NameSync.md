# 💛 NameSync – Produktkonzept

NameSync hilft Paaren, einen Vornamen für ihr Kind zu finden. Beide bewerten Namen zunächst unabhängig voneinander,
tauschen danach ihre Auswahlstände per Link aus und sehen im Vergleich, welche Namen ihnen beiden gefallen.

Die App ist **Mobile-First**, unterstützt auch Desktop und läuft als **offlinefähige PWA**. Auswahlen, Filter und
Vergleiche werden ausschließlich auf dem Gerät verarbeitet. Es gibt keine Konten, kein Backend, keine externen Dienste
und kein Tracking. Der eigene NGINX-Server liefert nur die statischen Dateien der App aus.

## 1. 🔎 MVP: Start und Filter

Der Startbildschirm bietet eine neue Runde, das Fortsetzen des lokal gespeicherten Stands, das Öffnen eines Links und
den Vergleich zweier Auswahlstände. Einstellungen sind über ein Zahnrad erreichbar; Impressum und Datenschutz sind von
dort oder vom Startbildschirm aus zugänglich. Der Betreiber liefert die Rechtstexte.

Für jede **neue Runde** ist der Filterassistent verpflichtend. Beim Fortsetzen einer bestehenden Runde werden die
gespeicherten Filter wiederhergestellt.

1. **Geschlecht:** Genau eine aktive Kategorie auswählen: im MVP männlich oder weiblich. Unisex ist per Feature-Flag
   deaktiviert.
2. **Anfangsbuchstaben:** A–Z, Ä, Ö, Ü und ẞ stehen auch ohne Treffer im Katalog zur Auswahl. Weitere Initialen aus
   dem Katalog werden ergänzt. Buchstaben lassen sich einzeln oder über „Alle“ und „Keiner“ auswählen.
   „Émile“ steht unter É, nicht unter E.
3. **Besonderheiten:** Nach Namenslänge und Bindestrich filtern. Weitere Merkmale wie „klassisch“, „modern“ oder
   „selten“ gehören nicht zum MVP.

Vor dem Start zeigt der Assistent die Trefferzahl. Bei null Treffern kann die Runde nicht starten; die Filter bleiben
bearbeitbar. Filteränderungen löschen keine vorhandenen Bewertungen.

### Namenskatalog

Der Projektinhaber stellt die Namensdateien je Geschlechtskategorie bereit. Die App liefert sie statisch aus und hält
sie für die Offline-Nutzung vor. Jeder Katalogeintrag erhält eine stabile ID; unterschiedliche Schreibweisen wie „Luca“
und „Luka“ bleiben getrennt bewertbar. Herkunft, Sprache und Jahrgang werden im MVP nicht berücksichtigt. Eigene Namen
lassen sich noch nicht ergänzen.

| Länge  | Buchstaben | Typische Silbenzahl | Beispiele                                   |
| ------ | ---------- | ------------------- | ------------------------------------------- |
| Kurz   | 2–4        | 1–2                 | Mia, Jan, Leo, Tom, Lia, Noah               |
| Mittel | 5–7        | 2–3                 | Lukas, David, Hannah, Jonas                 |
| Lang   | ab 8       | 3–4                 | Alexander, Magdalena, Maximilian, Valentina |

Für den Längenfilter zählt die Zahl der Buchstaben; Silbenzahlen dienen nur der Orientierung und der Bindestrich ist ein
separates Merkmal.

## 2. 👆 MVP: Swipe und bearbeitbare Ergebnisse

Im MVP gibt es nur **Swipe**. Die App zeigt offene Namen aus dem aktuellen Filter in zufälliger Reihenfolge an. Auf der
Karte steht nur der Name. Nach rechts wischen oder „Mag ich“ setzt die Bewertung auf **Ja**; nach links wischen oder
„Mag ich nicht“ setzt sie auf **Nein**. Die Karte folgt der Geste und zeigt die Richtung als Text. Eine kurze Geste
springt ohne Bewertung zurück. Beschriftete Buttons bieten dieselbe Bedienung ohne Gesten und ohne Farberkennung.
Anschließend erscheint der nächste offene Name. Bei aktivierter Bewegungsreduktion bleibt die Karte beim Ziehen still.

Es gibt kein Rundenziel: Der Zwischenstand ist jederzeit erreichbar, und die Auswahl lässt sich später fortsetzen. Jeder
Name hat pro Auswahlstand genau einen Status: **Mag ich**, **Unentschieden** oder **Mag ich nicht**. Unentschieden ist
keine Ablehnung und wird nicht als Ja oder Nein gespeichert.

Die Ergebnisliste lässt sich live filtern. Jede Zeile zeigt den Namen und ein Chevron. Beim Aufklappen erscheint
darunter eine Flexbox über die gesamte Zeilenbreite mit drei beschrifteten Optionen: **Mag ich** (leicht grün),
**Unentschieden** (leicht gelb) und **Mag ich nicht** (leicht rot). Die Auswahl ändert die Bewertung direkt;
„Unentschieden“ entfernt eine frühere Ja-/Nein-Bewertung. Die Ansicht zeigt auch, wie viele Namen im aktuellen Filter
bewertet beziehungsweise offen sind.

## 3. 🔗 MVP: Speichern, Teilen und Vergleichen

### Auswahlstand öffnen und fortsetzen

Pinia verwaltet den laufenden Zustand; der letzte eigene Auswahlstand bleibt im Browser-`localStorage` erhalten. Ein
geteilter Auswahllink stellt die Geschlechtskategorie, Anfangsbuchstaben, Besonderheiten sowie alle Ja-/Nein-Bewertungen
wieder her. Der Link muss die zufällige Reihenfolge nicht reproduzieren. Beim Öffnen eines fremden Links bietet die App
eine getrennte Kopie an und überschreibt den gespeicherten eigenen Stand nicht automatisch.

Links sind eigenständige Momentaufnahmen, keine Live-Synchronisierung. Die Kodierung soll ohne Backend möglichst kompakt
sein; das ursprünglich vorgeschlagene HEX-Format ist nicht vorgegeben. Eine Format- und Katalogversion schützt vor
falsch zugeordneten Bewertungen. Ungültige Daten oder nicht unterstützte Versionen führen zu einer verständlichen
Fehlermeldung. Ein URL-Fragment ist als Träger vorgesehen, damit Auswahldaten nicht mit der HTTP-Anfrage an NGINX
gesendet werden. Die Kodierung ist keine Verschlüsselung: Wer den Link hat, kann den freigegebenen Stand lesen.

### Zwei Auswahlstände vergleichen

Beide Personen spielen zuerst unabhängig und tauschen danach ihre Auswahllinks. Der Vergleich zeigt die zwei Stände
nebeneinander und verändert sie nicht:

| Bewertung                             | Darstellung                          |
| ------------------------------------- | ------------------------------------ |
| Ja / Ja                               | Gemeinsamer Favorit                  |
| Ja / Unentschieden                    | Einseitiger Favorit ohne Gegenstimme |
| Ja / Nein                             | Konflikt                             |
| Nein / Nein oder Nein / Unentschieden | Ablehnung                            |
| Unentschieden / Unentschieden         | Beidseitig offen                     |

„Außerhalb der Filter“ wird pro Person gesondert ausgewiesen, nicht als Ablehnung oder bloß als „noch nicht bewertet“.
Die Ansicht lässt sich unter anderem nach **„Nur gleich gewählt“** und **„Außerhalb der Filter“** filtern. Das
Vergleichsergebnis ist als eigener Link teilbar. Der Vergleichslink öffnet die Gegenüberstellung erneut und erzeugt
weder einen zusammengeführten Spielstand noch eine gemeinsame Shortlist.

### Zurücksetzen

„Zurücksetzen“ löscht nach Bestätigung Bewertungen, Filter, Fortschritt und den lokal gespeicherten Auswahlstand. Der
Dialog benennt diese Folgen ausdrücklich und weist darauf hin, dass bereits geteilte Links gültig bleiben.
**„Abbrechen“** (grau) ist sofort verfügbar. **„Löschen“** (rot) bleibt zunächst deaktiviert und wird erst nach **10
Sekunden** aktiv; der Countdown ist direkt auf der Schaltfläche sichtbar.

## 4. 🛠️ MVP: Technik und Qualität

- **Anwendung:** Vue 3 mit Vite und TypeScript als SPA, Pinia für den App-Zustand und `localStorage` für den lokalen
  Auswahlstand. Gemeinsame App-Einstellungen liegen zentral in `app.config.ts`.
- **Oberfläche:** Mobile-First mit Desktop-Unterstützung. Die Oberfläche ist zunächst ausschließlich deutsch; i18n ist
  von Anfang an mit Vue I18n vorgesehen, und alle UI-Texte liegen in `locales`. Tailwind CSS und PrimeIcons bilden die
  Grundlage für Styling und Icons. VueUse steht für wiederverwendbare Browser- und Vue-Funktionen bereit. Chart.js ist
  für optionale Visualisierungen vorgesehen; Diagramme sind keine Voraussetzung für den MVP.
- **Entwicklungswerkzeuge:** Die `package.json` enthält `@derkatzelp/cssorganizer` und
  `@derkatzelp/vuetemplateorganizer`. Die npm-Skripte `css-organize` und `tmp-organize` rufen die Organizer auf.
- **PWA und Hosting:** Statische Bereitstellung auf dem eigenen NGINX-Server. Nach dem ersten erfolgreichen Laden stehen
  App und Namenskatalog offline zur Verfügung. Filtern, Bewerten, Fortsetzen und der Vergleich aus vorhandenen Links
  funktionieren dann ohne Netzverbindung auf einem Gerät, auf dem die App bereits verfügbar ist.
- **Tests:** Umfassende Tests sind Teil des MVP. Vitest deckt insbesondere Filter, Zustandswechsel, Linkkodierung und
  -prüfung sowie Vergleichsregeln ab. Playwright prüft die zentralen Abläufe auf Mobil- und Desktop-Ansichten, darunter
  Teilen und Öffnen, getrennte Kopien, Offline-Nutzung und Reset mit Countdown.

Vor der Umsetzung sind die Formate der bereitgestellten Namensdateien und der Links festzulegen. Die Kataloggröße
bestimmt, welche Kodierung kompakt genug ist; dabei sind realistische Linklängen für Einzel- und Vergleichslinks zu
prüfen. Die langfristige Unterstützung älterer Katalogversionen ist noch nicht festgelegt.

## 5. Post-MVP

### 🎮 Spielmodi und automatischer Wechsel

**Frage: Wie werden Arena und Duel gewertet?**

**Antwort:** In der Arena werden bis zu zehn offene Namen gezeigt. Jeder Name startet mit zwei anklickbaren Bereichen
für „Ja“ und „Nein“. Nach der Wahl nimmt die gesamte Namensschaltfläche die Farbe der Entscheidung an; ein weiterer
Klick wechselt zum jeweils anderen Zustand. Im Duel stehen zwei Namen zur Wahl, zusätzlich gibt es „Beide Ja“ und „Beide
Nein“.

**Noch offen:** Wann wird eine Arena-Wertung übernommen und was passiert mit unberührten Namen? Bleibt der unterlegene
Name bei einer Einzelwahl im Duel offen oder erhält er ein Nein?

**Frage: Wie wechselt die App zwischen den Modi?**

**Antwort:** Die App wechselt automatisch. Sind für einen Modus zu wenige Namen offen, überspringt sie ihn und zeigt den
nächsten verfügbaren Modus. Bei genau einem offenen Namen folgt Swipe. In der ersten Ausbaustufe mit mehreren Modi ist
nur deren Häufigkeit in `app.config.ts` einstellbar. Weitere Einstellungen für die einzelnen Modi folgen später.

**Noch offen:** Wie viele Namen braucht eine Arena mindestens, welche Häufigkeiten gelten standardmäßig und welche
Einstellungen sollen später für einzelne Modi verfügbar sein?

### 🤝 Zusammenführen und gemeinsame Shortlist

**Frage: Was bedeutet „Zusammenführen“ konkret?** Soll daraus eine editierbare Favoritenliste, ein neuer Spielstand mit
gemeinsamen Bewertungen oder eine weitere Entscheidungsrunde entstehen? Wie werden Ja/Nein-Konflikte und einseitige
Favoriten behandelt?

**Antwort:** Noch offen. Im MVP gibt es nur den Vergleich und seinen teilbaren Link; die Einzelstände bleiben
unverändert.

### Eigene Namen und zusätzliche Namensinfos

**Frage: Wie lassen sich eigene Namen teilen und vergleichen?**

**Antwort:** Eigene Namen sollen später über einen Link auf anderen Geräten geöffnet und sowohl mit Katalognamen als
auch mit frei eingetragenen Varianten verglichen werden können. Offen bleibt, nach welchen Regeln Schreibvarianten und
Dubletten erkannt werden.

**Frage: Welche Zusatzinfos sollen auf Namenskarten erscheinen?**

**Antwort:** Noch offen. Mögliche Erweiterungen sind Aussprache, Herkunft, Bedeutung, Geschlechtskategorie und
Beliebtheit. Umfang und Datenquellen werden erst nach dem MVP festgelegt.

### Weitere Runden und Zusammenarbeit

**Frage: Soll es Live-Synchronisierung, mehrere parallele Runden oder Vergleiche mit mehr als zwei Personen geben?**

**Antwort:** Diese Erweiterungen sind nicht Teil des MVP. Offen ist, welche davon zuerst umgesetzt werden und wie sie
mit dem Offline-Betrieb und der lokalen Datenverarbeitung vereinbar sind.
