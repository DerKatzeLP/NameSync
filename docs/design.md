# 🌱 NameSync-Design: Namensgarten

NameSync soll sich wie ein ruhiges Kartenspiel für Eltern anfühlen: warm und verspielt, ohne kleinteilige
Dekoration. Namen stehen im Mittelpunkt. Eine salbeifarbene Karte trägt jeweils einen Namen, Apricot begrüßt auf
der Startseite, und Papierflächen geben Filtern, Vergleichen und Rechtstexten eine klare Struktur.

## 🎨 Tailwind-Farben

Die gemeinsamen Tailwind-v4-Tokens stehen in [`src/assets/main.css`](../src/assets/main.css) unter `@theme`.
Verwende ihre semantischen Klassen (z. B. `bg-canvas`, `text-ink`) statt eigener Farbwerte in den Views.

| Rolle                                                   | Tailwind-Token                   | Farbmuster                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| ------------------------------------------------------- | -------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Creme, App-Hintergrund                                  | `canvas`                         | <span style="background-color:#FFF8EC; border:1px solid #D6DED2; border-radius:0.5rem; color:#252E29; display:inline-block; min-width:7rem; padding:0.35rem 0.6rem; text-align:center;">#FFF8EC</span>                                                                                                                                                                                                                                                                                                                                                     |
| Papier, neutrale Karten und Eingaben                    | `paper`                          | <span style="background-color:#FFFEFA; border:1px solid #D6DED2; border-radius:0.5rem; color:#252E29; display:inline-block; min-width:7rem; padding:0.35rem 0.6rem; text-align:center;">#FFFEFA</span>                                                                                                                                                                                                                                                                                                                                                     |
| Haupttext / Begleittext                                 | `ink` / `muted`                  | <span style="background-color:#252E29; border-radius:0.5rem; color:#fff; display:inline-block; min-width:7rem; padding:0.35rem 0.6rem; text-align:center;">#252E29</span> <span style="background-color:#526057; border-radius:0.5rem; color:#fff; display:inline-block; min-width:7rem; padding:0.35rem 0.6rem; text-align:center;">#526057</span>                                                                                                                                                                                                        |
| Dezente Linie / sichtbarer Eingaberand                  | `line` / `control`               | <span style="background-color:#D6DED2; border:1px solid #78857B; border-radius:0.5rem; color:#252E29; display:inline-block; min-width:7rem; padding:0.35rem 0.6rem; text-align:center;">#D6DED2</span> <span style="background-color:#78857B; border-radius:0.5rem; color:#fff; display:inline-block; min-width:7rem; padding:0.35rem 0.6rem; text-align:center;">#78857B</span>                                                                                                                                                                           |
| Salbeigrün, Hauptaktion / Hover                         | `garden` / `garden-dark`         | <span style="background-color:#285C46; border-radius:0.5rem; color:#fff; display:inline-block; min-width:7rem; padding:0.35rem 0.6rem; text-align:center;">#285C46</span> <span style="background-color:#1D4735; border-radius:0.5rem; color:#fff; display:inline-block; min-width:7rem; padding:0.35rem 0.6rem; text-align:center;">#1D4735</span>                                                                                                                                                                                                        |
| Helles Salbei für „Mag ich“                             | `leaf`                           | <span style="background-color:#E1EFE2; border:1px solid #D6DED2; border-radius:0.5rem; color:#252E29; display:inline-block; min-width:7rem; padding:0.35rem 0.6rem; text-align:center;">#E1EFE2</span>                                                                                                                                                                                                                                                                                                                                                     |
| Apricot für spielerische Akzente                        | `peach`                          | <span style="background-color:#FFE1CB; border-radius:0.5rem; color:#252E29; display:inline-block; min-width:7rem; padding:0.35rem 0.6rem; text-align:center;">#FFE1CB</span>                                                                                                                                                                                                                                                                                                                                                                               |
| Honig und dunkler Text für „Unentschieden“ und Hinweise | `honey` / `honey-ink`            | <span style="background-color:#FFF0C0; border:1px solid #62420F; border-radius:0.5rem; color:#252E29; display:inline-block; min-width:7rem; padding:0.35rem 0.6rem; text-align:center;">#FFF0C0</span> <span style="background-color:#62420F; border-radius:0.5rem; color:#fff; display:inline-block; min-width:7rem; padding:0.35rem 0.6rem; text-align:center;">#62420F</span>                                                                                                                                                                           |
| Blütenrosa und Beere für „Mag ich nicht“ und Löschen    | `petal` / `berry` / `berry-dark` | <span style="background-color:#FBE5E6; border:1px solid #9B3045; border-radius:0.5rem; color:#252E29; display:inline-block; min-width:7rem; padding:0.35rem 0.6rem; text-align:center;">#FBE5E6</span> <span style="background-color:#9B3045; border-radius:0.5rem; color:#fff; display:inline-block; min-width:7rem; padding:0.35rem 0.6rem; text-align:center;">#9B3045</span> <span style="background-color:#792135; border-radius:0.5rem; color:#fff; display:inline-block; min-width:7rem; padding:0.35rem 0.6rem; text-align:center;">#792135</span> |
| Sichtbarer Tastaturfokus                                | `focus`                          | <span style="background-color:#255D99; border-radius:0.5rem; color:#fff; display:inline-block; min-width:7rem; padding:0.35rem 0.6rem; text-align:center;">#255D99</span>                                                                                                                                                                                                                                                                                                                                                                                  |

Die Farbfelder sind inline dargestellte Muster; der Hexwert bleibt jeweils als Text lesbar.

## 🧩 Komponenten und Bedienung

- **`AppCard`** vereinheitlicht Flächen, Rundung und Schatten. Die Karte bleibt je nach Verwendung ein `section`,
  `article`, `li`, `details` oder `div`.
- **`AppButton`** verwendet Links für Navigation und native Buttons für Aktionen. Primäraktionen sind salbeigrün,
  Bewertungstöne bleiben beschriftet und die destruktive Aktion ist separat gekennzeichnet.
- **`ChoiceTile`** fasst native Radios und Checkboxen ein. **`AppNotice`** gestaltet Hinweise und Fehler einheitlich,
  ohne der View ihre Entscheidung über `role="status"` oder `role="alert"` abzunehmen.
- Im Anfangsbuchstabenfilter stehen quadratische 44-Pixel-Kacheln mit 8 Pixel Abstand in einem Raster. Je nach
  verfügbarer Breite passt das Raster die Spaltenzahl an, nicht die Kachelgröße.
- Eingaben, Links und Überschriften nutzen `app-field`, `app-link` und `page-title`. Karten bleiben auf schmalen
  Displays einspaltig; Aktionen dürfen umbrechen. Vergleichskarten stehen ab `md` zu zweit nebeneinander.
  Die Fortschrittsanzeige benennt „Bewertet“ und „Offen“ ausdrücklich. Im Vergleich zeigt jede Namenskarte zusätzlich,
  ob und warum der Name außerhalb der Filter einer Person liegt. Gemeinsame Favoriten sind salbeigrün, gemeinsam
  abgelehnte Namen blütenrot hinterlegt. Bewertung ist auch ohne Wischgeste möglich.
- Unterhalb von `sm` stehen die Namenskarte und Bewertungsbuttons bei Swipe sowie die Namens- und Bewertungsbuttons
  bei Duel knapp über dem unteren Bildschirmrand. Arena und das Layout auf breiteren Bildschirmen bleiben unverändert.
- Die Schriftgrößen für `h1` bis `h6` stehen zentral in `main.css`: mobil `text-3xl`, `text-2xl`, `text-xl`, `text-lg`
  und für `h5`/`h6` `text-base`. Ab `sm` wachsen `h1` und `h2` um eine Stufe. `page-title` behält seine eigene
  Größe; kompakte Überschriften wie die Namen in der Arena können die Basisgröße gezielt überschreiben.
- Seitentitel (`page-title`) stehen in dunklem Salbeigrün (`garden-dark`). Der Textschatten `text-shadow-heading`
  kombiniert eine helle Papierkante, einen leicht versetzten Apricot-Akzent und weiche salbeigrüne Tiefe.
  Unterüberschriften und kompakte Kartenbeschriftungen bleiben schattenfrei.
- Während des Spiels ist der Footer ausgeblendet. Auf anderen Seiten bleibt er am unteren Rand sichtbar und behält
  am Seitenende seinen Platz im Layout. „Über NameSync“ bietet Quellen und Rechtshinweise als eingeklappte Bereiche.
- Links sind appweit ohne Unterstreichung. Der sichtbare Tastaturfokus bleibt erhalten.
- Die App verwendet Systemschriften. Buttons, Auswahlkacheln und Eingabefelder sind für Touch mindestens 44 px hoch.
  `AppButton` mit `size="small"` verwendet kleinere Schrift und weniger Innenabstand. Bei einem präzisen Zeiger
  wie einer Maus kann die Variante 32 px hoch sein.
  Auswahlzustände haben Beschriftungen bzw. native Zustände; Farbe ist nicht der einzige Hinweis.
  Optionale Farbtransitionen respektieren `prefers-reduced-motion`.

HTML-Theme-Farbe, PWA-Manifest und App-Icon greifen Salbei und Creme bzw. Apricot auf und werden bei einer Änderung
dieser Markenfarben mitgepflegt.
