# 📚 Quellen des Namenskatalogs

[`male.json`](male.json) enthält 364 verschiedene Schreibweisen aus
[„Verzeichnis:Deutsch/Namen/Männliche Vornamen“, Revision 10775947](https://de.wiktionary.org/w/index.php?title=Verzeichnis%3ADeutsch%2FNamen%2FM%C3%A4nnliche_Vornamen&oldid=10775947)
von
den [Wiktionary-Mitwirkenden](https://de.wiktionary.org/w/index.php?title=Verzeichnis%3ADeutsch%2FNamen%2FM%C3%A4nnliche_Vornamen&action=history).
Beim Import wurde eine exakte Dublette entfernt.

[`female.json`](female.json) enthält 260 verschiedene Schreibweisen aus
[„Verzeichnis:Deutsch/Namen/Weibliche Vornamen“, Revision 9853581](https://de.wiktionary.org/w/index.php?title=Verzeichnis%3ADeutsch%2FNamen%2FWeibliche_Vornamen&oldid=9853581)
von
den [Wiktionary-Mitwirkenden](https://de.wiktionary.org/w/index.php?title=Verzeichnis%3ADeutsch%2FNamen%2FWeibliche_Vornamen&action=history).

[`male_full.json`](male_full.json) enthält die 1.342 Einträge aus den paginierten
[Jungennamen-Seiten](https://www.vornamen-weltweit.de/jungennamen) (Seiten 1–27),
[`female_full.json`](female_full.json) die 1.396 Einträge aus den paginierten
[Mädchennamen-Seiten](https://www.vornamen-weltweit.de/maedchennamen) (Seiten 1–28).
Die Listen wurden am 16. Dezember 2026 abgerufen; Einträge folgen der jeweiligen Seitenauswahl.

Die beiden Wiktionary-Listen stehen unter
[CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/deed.de). Ihre Listeneinträge wurden von HTML
befreit, nach Unicode NFC normalisiert und als JSON gespeichert. Die vollständigen Listen stammen von
vornamen-weltweit.de; für diese Daten wird hier keine Lizenzangabe gemacht. Die Einträge sind nicht redaktionell
verifiziert.

Die Listen werden über [`index.ts`](index.ts) geladen. Quellen und Lizenzangabe sind in der App unter
„Über NameSync“ verlinkt. Unisex ist im MVP deaktiviert; `index.ts` enthält dafür weiterhin eine Beispielliste.
