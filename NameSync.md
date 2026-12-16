# **Konzept: Mobile-First-Vornamen-Finder für Paare**

## **1. Grundidee**

Eine mobile-first Webanwendung (Vue.js 3 SPA), mit der Paare gemeinsam oder unabhängig voneinander passende Vornamen für
ihr Kind finden können.

Das Auswahlprinzip orientiert sich an Tinder: Namen werden nacheinander angezeigt und durch Wischen oder Buttons als
„Mag ich“ oder „Mag ich nicht“ bewertet.

Die Entscheidungen werden direkt in der URL gespeichert. Dadurch lassen sich Auswahlstände teilen, vergleichen und
zusammenführen.

**URL-Struktur:**\
`?yes=<HEX_value>&no=<HEX_value>`

- `yes`: Ausgewählte Namen
- `no`: Abgelehnte Namen
- Die Werte werden platzsparend als HEX-kodierte Daten gespeichert.

## **2. Spielprinzip und Auswahlmodi**

Die Anwendung bietet verschiedene Spielmodi, um die Namensauswahl abwechslungsreich zu gestalten.

### **Swipe**

- Ein Name wird groß und zentral angezeigt.
- Nach rechts wischen oder den grünen Button („Mag ich“) drücken.
- Nach links wischen oder den roten Button („Mag ich nicht“) drücken.
- Anschließend erscheint der nächste Name.

### **Arena**

- Zehn Namen werden gleichzeitig angezeigt.
- Der Nutzer schießt alle Namen ab, die ihm nicht gefallen.
- Die übrigen Namen bleiben in der Auswahl.

### **Duel**

- Zwei Namen werden gleichzeitig angezeigt.
- Folgende Entscheidungen sind möglich:
    - Einen der beiden Namen auswählen.
    - „Ich mag beide“ auswählen.
    - „Beide nicht“ auswählen.

Die verschiedenen Modi können während einer Spielrunde abwechseln.

## **3. Aufbau der Anwendung**

### **1. Startbildschirm**

- App-Name und kurze Beschreibung.
- Einstieg in die Namensauswahl.
- Einstellungen über ein Zahnrad-Icon.
- Legal-Informationen (Impressum, Datenschutz etc.).

### **2. Geschlechtsauswahl**

Auswahl des gewünschten Geschlechts der Vornamen, beispielsweise:

- Männlich
- Weiblich
- Unisex

### **3. Anfangsbuchstaben**

Darstellung aller Buchstaben des Alphabets als interaktive Checkboxen.

- Einzelne Buchstaben aktivieren oder deaktivieren.
- „Alle“ auswählen.
- „Keiner“ auswählen.
- Ausgewählte Buchstaben werden visuell hervorgehoben.

Die Auswahl bestimmt, mit welchen Anfangsbuchstaben die angezeigten Namen beginnen dürfen.

### **4. Namensbesonderheiten**

Auswahl bestimmter Eigenschaften und Namensarten, beispielsweise:

- Namen mit Bindestrich (abc-def).
- Kurze oder lange Namen.
- Klassische oder moderne Namen.
- Weitere Namensmerkmale und Besonderheiten.

### **5. Namensauswahl**

Start der eigentlichen Spielrunde.

- Wechselnde Spielmodi (Swipe, Arena, Duel).
- Speicherung jeder Entscheidung.
- Abwechslungsreiche Darstellung der Namen.
- Mobile-optimierte Bedienung.

### **6. Auswertung und Ergebnis**

Nach Abschluss der Auswahl erhält der Nutzer eine persönliche URL mit allen Entscheidungen.

Diese URL ermöglicht:

- Das spätere Fortsetzen der Auswahl.
- Das Teilen der eigenen Auswahl mit dem Partner.
- Die Auswertung aller positiven und negativen Bewertungen.
- Den Vergleich zweier unterschiedlicher Auswahlen.
- Das Zusammenführen zweier Auswahlstände.

Ziel ist es, Namen zu identifizieren, die beiden Partnern gefallen.

## **4. Weitere Funktionen**

### **Auswahlstände vergleichen**

Zwei unterschiedliche URLs können miteinander verglichen werden.

Dabei werden Gemeinsamkeiten und Unterschiede sichtbar:

- Namen, die beiden gefallen.
- Namen, die nur einer Person gefallen.
- Namen, die mindestens eine Person abgelehnt hat.
- Namen, die noch nicht bewertet wurden.

### **Auswahlstände zusammenführen**

Zwei Auswahlstände können übereinandergelegt werden, um eine gemeinsame Entscheidungsgrundlage zu schaffen.

### **Zurücksetzen**

Ein kleiner Reset-Button ermöglicht das Zurücksetzen der aktuellen Auswahl.

Vor dem Zurücksetzen erscheint ein Bestätigungsmodal. Die Aktion muss explizit bestätigt werden, um versehentliches
Löschen zu verhindern.

**Technische Grundidee:** Die Anwendung ist eine Vue.js-3-SPA. Der Auswahlstand wird URL-basiert gespeichert, sodass
keine Registrierung und idealerweise auch kein Backend für die grundlegende Nutzung erforderlich sind.

Als nächsten Schritt bietet sich ein technisches Konzept für das URL-Datenformat, die Spielzustände und die
Zusammenführung zweier Auswahlen an.

## 5. Ausarbeitung: Vorschlag für die erste Version

Die folgenden Regeln sind Vorschläge, keine Festlegungen. Die offenen Entscheidungen stehen im Frage-und-Antwort-Bereich
darunter.

### Ablauf und Spielregeln

1. **Start:** Eine neue Auswahl beginnen, einen vorhandenen Link öffnen oder zwei Auswahlstände vergleichen. Vor einer
   neuen Runde zeigen die Filter, wie viele Namen übrig bleiben. Bei null Treffern lässt sich die Runde nicht starten;
   die Filter bleiben direkt erreichbar.
2. **Bewerten:** Swipe ist der kleinste vollständige Spielmodus und reicht für die erste durchgehende Version. Wischen
   und beschriftete Buttons lösen dieselben Aktionen aus; die Runde bleibt ohne Gesten und ohne Farberkennung bedienbar.
   „Überspringen“ lässt einen Namen offen, „Rückgängig“ nimmt die letzte Wertung zurück. Bereits bewertete Namen werden
   nicht ungefragt erneut angezeigt.
3. **Pause und Ergebnis:** Zwischenstand und Favoriten sind jederzeit erreichbar, nicht erst nach dem letzten Namen. Die
   Ergebnisansicht zeigt die Zahl der bewerteten und offenen Namen im aktuellen Filter. Beim Fortsetzen zählen die
   gespeicherten Bewertungen weiter; Filteränderungen löschen keine Bewertungen.

Jeder Katalogname hat pro Person genau einen Zustand: **Ja**, **Nein** oder **offen**. Alle Spielmodi arbeiten auf
demselben Modell:

| Modus | Vorschlag für die Wertung                                                                                                                                                              |
|-------|----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| Swipe | Eine Aktion setzt genau einen Namen auf Ja oder Nein.                                                                                                                                  |
| Arena | Bis zu zehn offene Namen. Abgewählte Namen werden erst beim Bestätigen zu Nein, die übrigen zu Ja. Vor dem Bestätigen bleibt alles unverändert.                                        |
| Duel  | „Beide“ setzt beide auf Ja, „keiner“ beide auf Nein. Bei Wahl eines Namens erhält dieser ein Ja; der andere bleibt offen, weil ein verlorenes Duell nicht zwingend Ablehnung bedeutet. |

### Vergleich und gemeinsamer Stand

Der Vergleich hält beide Einzelstände getrennt und verändert sie nicht. Er unterscheidet **gemeinsame Favoriten**
(Ja/Ja), **einseitige Favoriten ohne Gegenstimme** (Ja/offen), **Ablehnungen** (mindestens ein Nein, mit eigens
sichtbarem Konflikt Ja/Nein) und **beidseitig offene Namen** (offen/offen). Damit zählt „noch nicht gesehen“ nicht
versehentlich als Ablehnung.

„Zusammenführen“ sollte vom reinen Vergleich getrennt bleiben: Ein gemeinsamer Stand könnte als neue, editierbare
Shortlist aus den gemeinsamen Favoriten starten. Die Einzelbewertungen bleiben dabei erhalten; Konflikte werden nicht
stillschweigend in Ja oder Nein umgewandelt.

### Namenskatalog und teilbare Links

- **Katalog:** Eine statisch ausgelieferte Datei reicht für den Einstieg. Jeder Eintrag hat eine stabile ID, eine
  Anzeigeschreibweise und die für die vereinbarten Filter nötigen Merkmale. Quelle und Lizenz werden mitgeführt. Bei
  gepackten Bitmasken bestimmt eine unveränderliche, versionierte Katalogreihenfolge die Bitpositionen; eine bloße
  Änderung der Anzeigesortierung darf keine alten Links umdeuten.
- **Linkformat:** Der bisherige Ansatz `?yes=<HEX>&no=<HEX>` ist der Ausgangspunkt. Zusätzlich braucht der Link eine
  Format- und eine Katalogversion, etwa `?v=1&catalog=1&yes=…&no=…`. Für einen Katalog mit \(N\) Namen belegen zwei
  vollständige Hex-Bitmasken bei byteweiser Packung zusammen `4 × ceil(N / 8)` Zeichen vor URL-Overhead. Bei 10.000
  Namen sind das 5.000 Zeichen. Vor der Festlegung sollten wir daher realistische Kataloggrößen, Freigabekanäle und
  alternativ eine kompaktere Kodierung prüfen. Ein URL-Fragment wäre eine Option, falls Bewertungsdaten nicht in
  HTTP-Anfragen an den Hoster landen sollen.
- **Öffnen und Speichern:** Unbekannte Versionen, unlesbare Daten und zugleich als Ja und Nein markierte Namen werden
  mit einer verständlichen Fehlermeldung abgewiesen, nicht als leere Auswahl geöffnet. Bewertungen werden lokal in der
  SPA verarbeitet. Ein kopierter Link ist eine Momentaufnahme, keine Live-Synchronisierung. Kodierung ist keine
  Verschlüsselung: Wer den Link hat, kann den enthaltenen Stand lesen.
- **Reset:** Nach Bestätigung wird nur der aktuell geöffnete Stand zurückgesetzt. Bereits geteilte Links bleiben gültig;
  darauf sollte der Bestätigungsdialog hinweisen.

## 6. Fragen & Antworten

Antworten können direkt unter die jeweilige Frage geschrieben werden. **MVP** markiert Entscheidungen, die den ersten
lauffähigen Stand beeinflussen; **Später** betrifft den Ausbau.

### MVP: Umfang und Spielablauf

**1. Was muss beim ersten Release dabei sein?** Reicht Swipe mit Filtern, Fortsetzen, Teilen und Vergleich, oder gehören
Arena, Duel oder eine gemeinsame Shortlist schon dazu?

**Antwort:** Für den MVP reicht Swipe mit Filtern, Fortsetzen, Teilen und Vergleich. Arena, Duel und gemeinsame
Shortlist können später ergänzt werden, sobald die Grundfunktionen stabil laufen und getestet sind.

**2. Wie beginnt die Auswahl?** Sind Geschlecht, Anfangsbuchstaben und Besonderheiten ein Pflichtassistent oder kann man
mit Standardfiltern sofort starten? Darf man mehrere Geschlechtskategorien gleichzeitig wählen?

**Antwort:** Geschlecht, Anfangsbuchstaben und Besonderheiten sind Pflichtassistenten und müssen immer bei einer neuen
Runde absolviert werden. Es darf nur exakt ein Geschlecht gewählt werden.

**3. Wie soll sich eine Runde anfühlen?** Werden Namen zufällig, alphabetisch oder nach Beliebtheit gezeigt? Soll es ein
Rundenziel geben oder reicht jederzeitiger Zugriff aufs Ergebnis?

**Antwort:** Namen werden zufällig angezeigt, um eine faire Bewertung zu gewährleisten. Es gibt kein Rundenziel; der
Nutzer kann jederzeit auf das Ergebnis zugreifen und die Auswahl fortsetzen.

**4. Wie lassen sich Entscheidungen nachträglich ändern?** Soll es „Überspringen“, „Rückgängig“ und eine bearbeitbare
Ergebnisliste geben? Wann sollen übersprungene Namen wieder auftauchen?

**Antwort:** Es soll eine bearbeitbare Ergebnisliste geben. In dieser kann man live Filtern und in jeder Zeile steht ein
Name und dann ein Chevron (jede Zeile ist ein Collapser). Geht der Collapser auf, befindet sich darunter eine Flexbox
über die gesamte Breite mit (mag ich (leicht grün) | unentschieden (leicht gelb) | mag ich nicht (leicht rot))

**5. Welche Informationen soll eine Namenskarte anzeigen?** Reicht der Name oder gehören etwa Aussprache, Herkunft,
Bedeutung, Geschlechtskategorie oder Beliebtheit dazu?

**Antwort:** Für den MVP reicht der Name. Weitere Informationen wie Aussprache, Herkunft, Bedeutung,
Geschlechtskategorie oder Beliebtheit können später ergänzt werden, sobald die Grundfunktionen stabil laufen und
getestet sind.

### MVP: Katalog und Filter

**6. Welchen Katalog sollen wir verwenden?** Gibt es schon eine Quelle mit passender Weiterverwendungslizenz? Welche
Länder, Sprachen oder Jahrgänge sollen die Namen abdecken und wie groß soll der Startkatalog sein?

**Antwort:** Ich füge Files für die Geschlechter hinzu, dort sind dann alle Namen vorhanden. Auf Sprachen und ähnliches
gehen wir im MVP nicht ein.

**7. Wann gelten zwei Schreibweisen als derselbe Name?** Sollen etwa „Luca“ und „Luka“ separat bewertet werden? Wie
sollen Umlaute und Akzente beim Anfangsbuchstaben behandelt werden, etwa „Émile“ unter E oder É?

**Antwort:** Für den MVP gilt, dass jeder Name separat bewertet wird. Umlaute und Akzente werden beim Anfangsbuchstaben
berücksichtigt, sodass „Émile“ unter É einsortiert wird.

**8. Welche Namensmerkmale sind unverzichtbar?** Reichen Bindestrich und messbare Länge, oder sollen „klassisch“,
„modern“ und „selten“ schon in die erste Version? Nach welcher Quelle oder Regel werden solche Kategorien vergeben?

**Antwort:** Für den MVP nur Länge (kurz/lang) und Bindestrich.

| Kategorie | Buchstaben | Silben     | Beispiele                                   |
|-----------|------------|------------|---------------------------------------------|
| Kurz      | 2 bis 4    | 1 bis 2    | Mia, Jan, Leo, Tom, Lia, Noah               |
| Mittel    | 5 bis 7    | 2 bis 3    | Lukas, Emma, David, Hannah, Jonas           |
| Lang      | ab 8       | ab 3 bis 4 | Alexander, Magdalena, Maximilian, Valentina |

**9. Sollen eigene Namen ergänzt werden können?** Falls ja: Müssen sie auch auf anderen Geräten aus einem Link geladen
und mit Katalognamen oder frei eingetragenen Varianten verglichen werden können?

**Antwort:** Nein im MVP kann nichts ergänzt werden. Später kann man eigene Namen ergänzen, die dann auch auf anderen
Geräten aus einem Link geladen und mit Katalognamen oder frei eingetragenen Varianten verglichen werden können.

### MVP: Links, Vergleich und Veröffentlichung

**10. Was muss ein Link wiederherstellen?** Nur Ja/Nein oder auch Filter, Runde und Reihenfolge? Soll die App zusätzlich
den letzten Stand im Browser behalten und beim Öffnen eines fremden Links eine getrennte Kopie anbieten?

**Antwort:** Geschlecht, Anfangsbuchstaben und Besonderheiten sowie Ja/Nein müssen im Link wiederhergestellt werden. Die
App soll den
letzten Stand im Browser behalten und beim Öffnen eines fremden Links eine getrennte Kopie anbieten.

**11. Wie sollen Links geteilt werden?** Sind `yes`/`no` und HEX gesetzt oder darf das Format kompakter werden bzw. ins
URL-Fragment wandern? Über welche Kanäle müssen Links funktionieren, und sollen ältere Links nach Katalogupdates weiter
nutzbar bleiben?

**Antwort:** Die App ist in der Entwicklung. Die URL soll so kompakt wie möglich sein. Ein Backend gibt es nicht.

**12. Wie sollen zwei Personen vergleichen?** Sollen beide erst unabhängig spielen und danach Links tauschen, oder darf
man den Stand des anderen schon während der Auswahl ansehen? Soll das Ergebnis auch als gemeinsamer Link teilbar sein?

**Antwort:** Die beiden Personen sollen erst unabhängig spielen und danach Links tauschen. Das Ergebnis soll auch als
gemeinsamer Link teilbar sein.

**13. Was zeigt der Vergleich bei unterschiedlichen Filtern?** Sollen Namen, die eine Person nie sehen konnte, einfach
als offen gelten oder erkennbar „außerhalb ihrer Filter“ sein? Welche Gruppen sollen standardmäßig sichtbar sein?

**Antwort:** Erkennbar "außerhalb ihrer Filter". In der Vergleichsansicht soll nach "nur gleich gewählt", "außerhalb der
Filter" und weiterem gefiltert werden können.

**14. Was genau soll „Zurücksetzen“ löschen?** Nur Bewertungen oder auch Filter, Fortschritt und einen ggf. lokal
gespeicherten Stand?

**Antwort:** Es soll alles Zurückgesetzt werden, also Bewertungen, Filter, Fortschritt und ein ggf. lokal gespeicherter
Stand. Dabei muss dies dem Nutzer im Modal deutlich gemacht werden. Im Modal soll der "löschen" (rot) Button und der
"abbrechen" (grau) Button sein. Dabei ist der Löschen Button erst nach 10 Sekunden (Countdown im Button sichtbar) aktiv.

**15. Wo und für wen soll die App laufen?** Ist ein öffentliches statisches Hosting geplant, welche UI-Sprachen und
Browser sollen unterstützt werden, und wer liefert für eine Veröffentlichung die Rechtstexte? Soll die App ohne externe
Dienste und Tracking auskommen?

**Antwort:** Ich hoste es auf einem NGINX Server bei mir. MVP ist die UI nur deutsch (aber i18n vorsehen und alles
sauber in locales ablegen). Rechtstexte werden von mir geliefert. Die App soll ohne externe Dienste und Tracking
auskommen und nur lokal auf dem Gerät laufen. Dies ist der USP der APP!

**16. Gibt es technische Vorgaben für den Projektstart?** Ist Vue 3 mit Vite und TypeScript passend, oder sind
Paketmanager, Testwerkzeuge oder Zielplattform schon vorgegeben?

**Antwort:** Ja, Vue 3 mit Vite und TypeScript ist passend. Vitest ist für Unit-Tests vorgesehen. Für die Zielplattform
ist Mobile-First vorgesehen, aber auch Desktop soll unterstützt werden. Die App soll als PWA laufen und offlinefähig
sein. Nutze auch Pinia, den Browser locale Storage und für E2E Tests bitte playwright. Gute und umfängliche Tests sind
MVP und wichtig.

### Später: Mehr Spielmodi und gemeinsame Auswahl

**17. Wie werden Arena und Duel gewertet?** Sind in der Arena alle nicht entfernten Namen nach dem Bestätigen
automatisch "Ja"? Bleibt der unterlegene Name im Duel offen oder wird er zu "Nein"?

**Antwort:** In der Arena soll jeder Name zwei klickbare Bereiche haben "Ja" und "Nein", wenn eine Entscheidung
getroffen wurde, wechselt der gesamte Namnes-Button zu dieser Farbe und mich einem weiteren klick switcht er zum anderen
Zustand.
Im Duel soll es auch "Beide Ja" und "Beide Nein" geben.

**18. Wie werden die Modi ausgewählt?** Wählt man einen Modus pro Runde, wechselt man manuell oder wechselt die App
automatisch? Was passiert bei zu wenigen offenen Namen für den nächsten Modus?

**Antwort:** Die App wechselt automatisch zwischen den Modi. Bei zu wenigen offenen Namen für den nächsten Modus wird
der nächste Modus übersprungen und der nächste verfügbare Modus wird angezeigt. Wenn nur noch ein Name offen ist, wird
automatisch der Swipe-Modus angezeigt. Dabei möchte ich die Häufigkeit in einer setup.ts oder config.ts (denke dir einen
guten Namen aus) Einstellen können. In dieser File sollen alle Einstellungen für die App liegen. Die Modi gibt es, damit
das Spiel abwechslungsreicher wird. Die Modi sollen in der ersten Version noch nicht konfigurierbar sein, sondern nur
die Häufigkeit der Modi. Später kann man dann die Modi auch konfigurieren.

**19. Was bedeutet „Zusammenführen“ konkret?** Soll daraus eine editierbare Favoritenliste, ein neuer Spielstand mit
gemeinsamen Bewertungen oder eine weitere Entscheidungsrunde entstehen? Wie sollen Ja/Nein-Konflikte und einseitige
Favoriten behandelt werden?

**Antwort:** Füge diese Frage bitte in den POST-MVP Bereich (den du noch hier in dieser File anlegen musst). Im MVP gibt
es das Feature noch nicht.

**20. Bleibt gemeinsames Spielen beim Linktausch?** Oder soll es später Live-Synchronisierung, mehrere parallele Runden,
mehr als zwei Personen oder Offline-Nutzung geben?

**Antwort:** Offline-Nutzung ist ein Muss. Live-Synchronisierung, mehrere parallele Runden und mehr als zwei Personen
sind für die erste Version nicht vorgesehen. Später kann man dies dann erweitern. (Post-MVP Bereich)