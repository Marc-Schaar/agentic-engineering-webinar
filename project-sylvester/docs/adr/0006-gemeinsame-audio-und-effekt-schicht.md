# 0006 - Gemeinsame Audio- und Effekt-Schicht für Atmosphäre

## Status

Akzeptiert

## Kontext

Epic 5 soll das Spiel atmosphärischer machen: Ereignisklänge, Partikel an Zündmomenten,
ein fortschrittsabhängiger Hintergrund und kurze Mikrointeraktionen. Zur Wahl standen
echte Audio-/Bilddateien (ggf. mit Library), rein synthetische Klänge mit Canvas/CSS
oder ein rein CSS-basiertes Minimal-Paket. Außerdem lag die Ton-Präferenz bisher nur im
Finale (`SOUND_KEY`, Umschalter ausschließlich dort), während der Rest der App still war.
Offen war, wie mehrere Stellen (Quiz, Mini-Games, Finale, Header) denselben Audio-Kontext
und dieselbe Einstellung teilen, ohne Abhängigkeiten oder externe Assets einzuführen.

## Entscheidung

- **Synthetischer Sound statt Dateien:** `js/audio.js` erzeugt alle Ereignisklänge mit
  Web Audio (Oszillatoren, Rausch-Buffer, Filter, Hüllkurven). Ein einziger, lazily
  erzeugter `AudioContext` mit Master-Gain wird geteilt; entsperrt wird er erst nach
  einer Nutzergeste. Die Mischung ist fest und leise, ohne Lautstärkeregler.
- **Eine globale Präferenz:** `SOUND_KEY` (Default aus) gilt für alle Klänge inklusive
  Finale. Header-Umschalter und Finale-Knopf lesen/schreiben denselben Zustand und
  synchronisieren sich über ein `soundchange`-Event sowie `storage`-Events zwischen Tabs.
- **Eine gemeinsame Effekt-Schicht:** `js/effects.js` betreibt ein fixes Canvas
  (`#effects-canvas`, `aria-hidden`, `pointer-events: none`) mit einer kleinen
  Emitter-API (`burst`, `smoke`). Die Schicht ist DPR-begrenzt (≤ 2), hat eine
  Partikel-Obergrenze, pausiert bei verstecktem Tab und schaltet sich unter
  `prefers-reduced-motion` vollständig ab.
- **Effekte liegen diesseits des Modals:** Weil `showModal()` im Top-Layer rendert, kann
  das Canvas nicht darüber zeichnen. Der Erfolgs-Burst zündet deshalb auf der Stufe,
  sobald der Dialog geschlossen wird; im offenen Dialog übernehmen CSS-Effekte
  (Puls an der Fehlermeldung, Sparkle auf Memory-Karten). Kein zweiter Canvas.
- **Hintergrund per CSS-Variablen:** `Render` setzt `data-progress` und
  `--progress-ratio` aus dem Fortschritt; Himmel, Sterne und Glühen reagieren in CSS,
  ohne JS-Loops. Die Stimmung gilt nur in der Batterieansicht; Profilauswahl und Finale
  bleiben unverändert.

## Konsequenzen

- Keine neuen Abhängigkeiten und keine Asset-Dateien; alles funktioniert offline und
  bleibt ohne Build-Schritt wartbar.
- Klänge klingen synthetisch statt filmreif — bewusst akzeptiert, um Lizenzen, Ladezeiten
  und Dateigrößen zu vermeiden.
- Alle künftigen Klänge laufen über `Sound.play(event)` und respektieren automatisch die
  globale Präferenz und den geteilten Kontext.
- Das Canvas ist dekorativ; Rückmeldungen bleiben in `aria-live`-Regionen. Unter
  reduzierter Bewegung entfallen Partikel und Puls, ohne Informationsverlust.
- Der Fortschrittszähler ist rein visuell (`aria-hidden`); die Live-Region erhält den
  Endwert einmal, damit Screenreader nicht jede Zwischenstufe ansagen.
