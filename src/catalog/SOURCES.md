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

[`male_modern.json`](male_modern.json) enthält 179 Namen aus `male_full.json`, die das Standesamt Rostock
[2025 bei männlichen Neugeborenen beurkundet hat](https://www.opendata-hro.de/de/dataset/vornamen_von_neugeborenen_2025/resource/002aca4c-2034-4954-9975-392e2a637347).
[`female_modern.json`](female_modern.json) enthält analog 188 Namen aus `female_full.json`, die dort
[2025 bei weiblichen Neugeborenen beurkundet wurden](https://www.opendata-hro.de/de/dataset/vornamen_von_neugeborenen_2025/resource/accb2f1e-7fa9-4295-9884-e78aab7fc11e).
Beide Vergleichsdatensätze stehen unter [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) (Stand: 27. Mai
2026).
Für den Abgleich genügt eine Vergabe an beliebiger Vornamensposition. Schreibweisen werden nach NFC-Normalisierung
exakt verglichen; Reihenfolge und Schreibweise der Ausgangsliste bleiben erhalten. Die Auswahl ist regional,
keine bundesweite Rangliste. Nicht enthaltene Namen können andernorts vergeben worden sein. Die beiden
`*_modern.json`-Dateien stehen in der App unter „2025 (Rostock)“ zur Auswahl.

Die beiden Wiktionary-Listen stehen unter
[CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/deed.de). Ihre Listeneinträge wurden von HTML
befreit, nach Unicode NFC normalisiert und als JSON gespeichert. Die vollständigen Listen stammen von
vornamen-weltweit.de; für diese Daten wird hier keine Lizenzangabe gemacht. Die Einträge sind nicht redaktionell
verifiziert.

[`male_test.json`](male_test.json) und [`female_test.json`](female_test.json) enthalten je 15 Beispiele aus den
bestehenden Rostock-Teillisten. Sie verwenden dieselben IDs wie die vollständigen Listen, damit vorhandene
Bitpositionen in Auswahllinks unverändert bleiben.

Alle Listen werden über [`index.ts`](index.ts) geladen. Quellen und Lizenzangabe sind in der App unter
„Über NameSync“ verlinkt. Unisex ist im MVP deaktiviert; `index.ts` enthält dafür weiterhin eine Beispielliste.
