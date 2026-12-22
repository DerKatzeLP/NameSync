# 🔒 Datenschutzhinweise für NameSync – Entwurf

> **Vor Veröffentlichung:** Die offenen Punkte im [Frage-und-Antwort-Bereich](#fragen-und-antworten) ergänzen.
> Die vorgeschlagenen Rechtsgrundlagen und Fristen sind noch nicht bestätigt.
> Dieser Arbeitsentwurf ist nicht Teil des App-Builds. Die sichtbare Entwurfsfassung unter `/datenschutz` wird in
> [`legal.locale.json`](../src/locales/legal.locale.json) gepflegt und enthält keine nicht freigegebenen Kontaktdaten.

## Verantwortlicher

David Fischer (Privatperson)  
Auf dem Pützacker 1  
51067 Köln, Deutschland

Ein Datenschutzbeauftragter wurde nicht benannt.

## Bereitstellung und Serverprotokolle

Beim Abruf von NameSync wird deine IP-Adresse für die Übertragung der App-Dateien an den Server übermittelt.
NameSync wird in Köln, Deutschland, bereitgestellt. Nach aktuellem Stand werden keine Serverprotokolle geschrieben.

Zwecke: Bereitstellung der App sowie, soweit tatsächlich erforderlich, Sicherstellung des Betriebs und Abwehr von
Missbrauch. Vorgesehene Rechtsgrundlage für einen nicht-öffentlichen Betreiber: Art. 6 Abs. 1 lit. f DSGVO (berechtigtes
Interesse an sicherem und stabilem Betrieb).

## Lokale Auswahl und Offline-Nutzung

NameSync braucht kein Konto und setzt im App-Code kein Tracking ein. Dein eigener Auswahlstand mit Filtern und
Bewertungen wird im lokalen Browserspeicher (`localStorage`) gespeichert, damit du die Runde fortsetzen kannst. Du
kannst ihn über „Auswahl zurücksetzen“ oder durch Löschen der Website-Daten entfernen. Der Service Worker speichert
App-Dateien und den Namenskatalog im Browser für die Offline-Nutzung, nicht deine Bewertungen. Diesen Cache kannst
du über die Website-Daten deines Browsers löschen. Die Gewichte der Spielmodi werden getrennt vom Spielstand
im Browserspeicher abgelegt. Sie werden beim Zurücksetzen der Auswahl nicht gelöscht, wohl aber beim Löschen
der Website-Daten. Der Testmodus und sein separater Testspielstand werden ebenfalls im Browser gespeichert.
Beim Zurücksetzen der Auswahl wird nur der jeweils aktive Spielstand gelöscht.

Über das Käfer-Icon kannst du GitHub Issues in einem neuen Tab öffnen. NameSync sendet dabei keine Filter,
Bewertungen oder Einstellungen an GitHub. Beim Öffnen gelten die Datenschutzhinweise von GitHub.

## Geteilte Links

Wenn du eine Auswahl oder einen Vergleich teilst, enthält der Link Filter und Bewertungen im URL-Fragment (`#[…]`).
Dieser Teil wird beim Abruf der Seite nicht an den NameSync-Webserver gesendet. Personen mit dem Link
können den enthaltenen Stand lesen und weitergeben. Je nach Freigabekanal erhält auch dessen Anbieter den Link.
Bereits versandte Links lassen sich durch einen lokalen Reset nicht widerrufen.

## Kontakt per E-Mail

Für die App ist noch kein E-Mail-Kontakt freigegeben. Sobald ein Kontakt eingerichtet ist, im finalen Text ergänzen,
wie Absenderadresse und Nachrichteninhalt zur Bearbeitung von Anfragen verarbeitet und gelöscht werden.

## Deine Rechte

Im gesetzlichen Rahmen hast du das Recht auf Auskunft, Berichtigung, Löschung, Einschränkung der Verarbeitung und
Datenübertragbarkeit. Gegen eine Verarbeitung auf Grundlage berechtigter Interessen kannst du aus Gründen deiner
besonderen Situation Widerspruch einlegen. Du kannst dich bei einer Datenschutzaufsichtsbehörde beschweren.

Prüfgrundlagen: [Art. 13 DSGVO](https://eur-lex.europa.eu/eli/reg/2016/679/oj?locale=de) und
[§ 25 TDDDG](https://www.gesetze-im-internet.de/ttdsg/__25.html).

## Fragen und Antworten

**1. Reicht als Privatperson die Stadt statt einer vollständigen Anschrift?**

**Antwort (Einordnung):** Art. 13 Abs. 1 lit. a DSGVO verlangt den Namen und die Kontaktdaten des Verantwortlichen.
Die Stadt allein ist kein Kontaktweg. Davon getrennt verlangt § 18 Abs. 1 MStV grundsätzlich Name und Anschrift bei
Angeboten, die nicht ausschließlich persönlichen oder familiären Zwecken dienen. Dass du NameSync als
Privatperson betreibst, macht ein öffentliches Angebot nicht automatisch zu einem solchen privaten Angebot.
Wenn eine Anschrift im Impressum erforderlich ist, reicht „Köln“ allein nicht. Ob § 5 DDG zusätzlich greift, hängt
vom konkreten Angebot ab.
Siehe [Landesanstalt für Medien NRW](https://medienanstalt-nrw.de/aufsicht/transparenz-im-internet.html)
und [§ 5 DDG](https://www.gesetze-im-internet.de/ddg/__5.html).

**Deine Antwort:** Die im Entwurf genannte Anschrift bleibt vorerst unveröffentlicht.
[Vor Veröffentlichung eine freigegebene Zustellanschrift ergänzen.]

**2. Welche E-Mail-Adresse soll für Datenschutzanfragen veröffentlicht werden?**

Die unten genannte Adresse ist vorerst nicht für die Veröffentlichung freigegeben.

**Antwort:** info@david-fischer.dev

**3. Wer stellt die App technisch bereit und wer hat dabei Zugriff auf Besuchsdaten?**

**Antwort:** Standort: Köln, Deutschland. Der Server ist selbstbetrieben und läuft auf einem Raspberry Pi bei mir
zuhause. Er liefert nur die SPA aus und speichert keine Protokolle. Andere Dienste gibt es hier nicht.

**4. Sind Zugriffs- und Fehlerprotokolle auch im späteren Produktivbetrieb deaktiviert?**

**Antwort:** Derzeit werden keine Logs geschrieben. Soweit mir bekannt ist, wird überhaupt nichts mitgeschrieben.

**5. Welcher Dienst verarbeitet Kontakt-E-Mails, und wie lange bewahrst du sie auf?**

**Antwort:** Zur Zeit habe ich noch gar keinen E-Mail Provider (in MVP nicht vorgesehen)
[Anbieter, Verarbeitungsland, etwaige Drittlandübermittlungen und Garantien sowie Löschfrist oder
Kriterien dafür eintragen.]

**6. Welche Rechtsgrundlagen sollen nach Prüfung im finalen Text stehen?**

**Antwort:** [Für Bereitstellung und etwaige Protokolle das berechtigte Interesse nach Art. 6 Abs. 1 lit. f DSGVO
bestätigen oder anpassen. Für E-Mails je nach Anlass Art. 6 Abs. 1 lit. b oder f prüfen.
Für `localStorage` und den Offline-Cache getrennt prüfen, ob sie zur ausdrücklich gewünschten Funktion unbedingt
erforderlich sind (§ 25 Abs. 2 Nr. 2 TDDDG). Soweit dabei personenbezogene Daten verarbeitet werden, zusätzlich
die Rechtsgrundlage nach Art. 6 DSGVO bestimmen.]

**7. Welche Datenschutzaufsichtsbehörde möchtest du mit Kontaktdaten nennen?**

**Antwort:** [Für einen Betrieb in Köln kommt die Landesbeauftragte für Datenschutz und Informationsfreiheit
Nordrhein-Westfalen (LDI NRW) in Betracht. Zuständigkeit und Kontaktdaten vor Veröffentlichung bestätigen.]
