# 📚 Quellen des Namenskatalogs

[`male.json`](male.json) enthält 364 verschiedene Schreibweisen aus
[„Verzeichnis:Deutsch/Namen/Männliche Vornamen“, Revision 10775947](https://de.wiktionary.org/w/index.php?title=Verzeichnis%3ADeutsch%2FNamen%2FM%C3%A4nnliche_Vornamen&oldid=10775947)
von
den [Wiktionary-Mitwirkenden](https://de.wiktionary.org/w/index.php?title=Verzeichnis%3ADeutsch%2FNamen%2FM%C3%A4nnliche_Vornamen&action=history),
unter [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/deed.de). Übernommen wurden die Listeneinträge
der Buchstabenabschnitte, auch solche ohne eigenen Artikel. Änderungen: HTML entfernt, Unicode nach NFC
normalisiert, eine exakte Dublette entfernt und als JSON gespeichert. Die Liste ist nicht redaktionell verifiziert.
Die Lizenzangabe bezieht sich auf diesen Datenbestand, nicht auf den restlichen App-Code.

[`female.json`](female.json) enthält 260 verschiedene Schreibweisen aus
[„Verzeichnis:Deutsch/Namen/Weibliche Vornamen“, Revision 9853581](https://de.wiktionary.org/w/index.php?title=Verzeichnis%3ADeutsch%2FNamen%2FWeibliche_Vornamen&oldid=9853581)
von
den [Wiktionary-Mitwirkenden](https://de.wiktionary.org/w/index.php?title=Verzeichnis%3ADeutsch%2FNamen%2FWeibliche_Vornamen&action=history),
ebenfalls unter [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/deed.de). Die Listeneinträge der
Buchstabenabschnitte wurden von HTML befreit, nach Unicode NFC normalisiert und als JSON gespeichert.

Beide Listen werden über [`index.ts`](index.ts) geladen. Die Quellen und die Lizenz sind in der App unter
„Über NameSync“ verlinkt. Unisex ist im MVP deaktiviert; `index.ts` enthält dafür weiterhin eine Beispielliste.
