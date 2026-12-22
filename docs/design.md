# 🌱 NameSync-Design: Namensgarten

NameSync soll sich wie ein ruhiges Kartenspiel für Eltern anfühlen: warm und verspielt, ohne kleinteilige
Dekoration. Namen stehen im Mittelpunkt. Eine salbeifarbene Karte trägt jeweils einen Namen, Apricot begrüßt auf
der Startseite, und Papierflächen geben Filtern, Vergleichen und Rechtstexten eine klare Struktur.

## 🎨 Tailwind-Farben

Die gemeinsamen Tailwind-v4-Tokens stehen in [`src/assets/main.css`](../src/assets/main.css) unter `@theme`.
Verwende ihre semantischen Klassen (z. B. `bg-canvas`, `text-ink`) statt eigener Farbwerte in den Views.

| Rolle                                                   | Tailwind-Token                   | Farbe                             |
| ------------------------------------------------------- | -------------------------------- | --------------------------------- |
| Creme, App-Hintergrund                                  | `canvas`                         | `#FFF8EC`                         |
| Papier, neutrale Karten und Eingaben                    | `paper`                          | `#FFFEFA`                         |
| Haupttext / Begleittext                                 | `ink` / `muted`                  | `#252E29` / `#526057`             |
| Dezente Linie / sichtbarer Eingaberand                  | `line` / `control`               | `#D6DED2` / `#78857B`             |
| Salbeigrün, Hauptaktion / Hover                         | `garden` / `garden-dark`         | `#285C46` / `#1D4735`             |
| Helles Salbei für „Mag ich“                             | `leaf`                           | `#E1EFE2`                         |
| Apricot für spielerische Akzente                        | `peach`                          | `#FFE1CB`                         |
| Honig und dunkler Text für „Unentschieden“ und Hinweise | `honey` / `honey-ink`            | `#FFF0C0` / `#62420F`             |
| Blütenrosa und Beere für „Mag ich nicht“ und Löschen    | `petal` / `berry` / `berry-dark` | `#FBE5E6` / `#9B3045` / `#792135` |
| Sichtbarer Tastaturfokus                                | `focus`                          | `#255D99`                         |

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
  Bewertung ist auch ohne Wischgeste möglich.
- Unterhalb von `sm` stehen die Namenskarte und Bewertungsbuttons bei Swipe sowie die Namens- und Bewertungsbuttons
  bei Duel knapp über dem unteren Bildschirmrand. Arena und das Layout auf breiteren Bildschirmen bleiben unverändert.
- Die Schriftgrößen für `h1` bis `h6` stehen zentral in `main.css`: mobil `text-3xl`, `text-2xl`, `text-xl`, `text-lg`
  und für `h5`/`h6` `text-base`. Ab `sm` wachsen `h1` und `h2` um eine Stufe. `page-title` behält seine eigene
  Größe; kompakte Überschriften wie die Namen in der Arena können die Basisgröße gezielt überschreiben.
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
