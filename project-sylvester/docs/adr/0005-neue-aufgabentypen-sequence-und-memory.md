# 0005 - Neue Aufgabentypen `sequence` und `memory`

## Status

Akzeptiert

## Kontext

Epic 4 ergänzt die optionalen Stretch-Aufgaben aus dem Plan: ein Timing-Spiel an der
brennenden Lunte (`sequence`) und ein Paar-Finden (`memory`). Beide müssen sich in die
bestehende Aufgaben-Dispatch-Logik, das Freischalt-Modell und die Barrierefreiheits-
Anforderungen einfügen, ohne das Fortschrittsmodell (Profile in `db.json`) zu verändern.
Unklar war, wie die neuen Aufgaben ihre Daten in `backend/db.json` beschreiben und wo
die Grenze zwischen Aufgaben- und Spiellogik liegt.

## Entscheidung

- Beide Typen werden als weitere Aufgaben-Typen neben `mc`, `text` und `speedclick`
  geführt und in `minigames.js` gerendert; `quiz.js` dispatcht nur noch nach `type`.
- Neue, typspezifische Felder in `backend/db.json`:
  - `memory`: `pairs[]` mit `{ icon, label }`; die Kartenzahl ergibt sich aus den Paaren.
  - `sequence`: `fuseDurationMs`, `targetAtMs`, `windowMs` beschreiben Brenndauer und
    Trefferfenster in Millisekunden.
- Das bestehende Feld `sequence` bei `speedclick` (Reihenfolge der Funken) bleibt
  unverändert; der neue Typ heißt ebenfalls `sequence`. Die Bedeutung ist eindeutig,
  weil sie am jeweiligen `type` hängt.
- Zwischenstände werden nicht persistiert. Erfolg und Blindgänger nutzen unverändert
  `markSolved` bzw. den bestehenden Fehlerpfad inklusive Speicher-Retry.
- Keine neue Abhängigkeit: Darstellung ausschließlich mit DOM, CSS und SVG-nahen
  CSS-Mitteln; bei `prefers-reduced-motion` wird `sequence` ohne laufende Animation
  als statische Lunte mit Positionshinweis dargestellt.

## Konsequenzen

- `db.json` und die Dispatch-Logik wachsen um zwei Typen; neue Stufen können jeden Typ
  deklarativ nutzen, ohne JavaScript anzupassen.
- `minigames.js` übernimmt Rendering und Tastatur-/`aria-live`-Verhalten beider Spiele; die
  Datei bleibt der zentrale Ort für Aufgaben-Interaktion.
- Das Timing-Spiel braucht eine bewusste Ausnahme für reduzierte Bewegung und den
  Schalter „Ohne Zeitdruck", sonst wäre es nicht barrierefrei bedienbar.
- Die in Spec 2 ursprünglich fixierte Typverteilung ändert sich (Spec 4 dokumentiert
  das): 6×`mc`, 3×`text`, 1×`speedclick`, 1×`sequence`, 1×`memory`.
