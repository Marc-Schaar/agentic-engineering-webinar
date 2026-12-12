# 0007 - Varianten und Modi im Stufen- und Profil-Datenmodell

## Status

Akzeptiert

## Kontext

Epic 6 erweitert die Spielinhalte um Fragenpools und zwei Schwierigkeitsmodi. Bisher
trug jede Stufe genau eine Aufgabe (Fragenfelder direkt auf der Stufe), und der
Fortschritt lag als flache Liste `solvedStages[]` im Profil. Mit Varianten und getrenntem
Fortschritt pro Modus mussten Datenmodell, Auswahl-Logik und Persistenz erweitert werden,
ohne bestehende Profile oder Stufen zu brechen. Offen war, ob Varianten als getrennte
Arrays pro Schwierigkeit, als Schlüssel-Objekt oder als eine Liste mit
`difficulty`-Feld abgelegt werden und wie die Moduswahl gespeichert wird.

## Entscheidung

- **Eine Variantenliste pro Stufe:** `variants[]` enthält vollständige Aufgabenobjekte
  mit `difficulty: "standard" | "expert"`. `stage`, `type` und `fuseLabel` bleiben auf
  Stufenebene, damit Typ und Anzeige unabhängig von der Variante stabil sind.
- **Legacy-Fallback im Loader:** Fehlt `variants`, werden die bisherigen Stufenfelder
  (Frage, Optionen, Antworten, Mini-Game-Daten, Belohnung) als eine `standard`-Variante
  interpretiert. Alte `db.json`-Stände bleiben damit spielbar.
- **Auswahl im Speicher, nicht in der DB:** Pro Seitenladen und Modus wird pro Stufe
  einmal zufällig eine passende Variante gezogen und in einer `Map` gehalten. Sie bleibt
  bis zum Lösen stabil, ein Reload würfelt neu. Kein Persistieren der Variante.
- **Getrennter Fortschritt:** Profilfortschritt wird zu
  `progress: { standard: [], expert: [] }`. Geschrieben wird nur noch dieses Objekt;
  ein vorhandenes `solvedStages` wird beim Laden als `progress.standard` gelesen
  (Lese-Fallback, keine Datenmigration im Backend nötig).
- **Moduswahl pro Profil in `localStorage`:** Schlüssel
  `sylvester.mode.v1.<profileId>` speichert `standard` oder `expert`, Default standard.
  Der Modus ist eine Geräte-/Profil-Präferenz, kein serverseitiger Zustand.
- **Sicherheit bei Wechseln:** Fortschritts-Schreibvorgänge binden Modus und Profil an
  den Zeitpunkt des Starts; ein Modus- oder Profilwechsel während eines laufenden
  PATCH schreibt nie in den falschen Modus. Ein offenes Rätsel wird beim Moduswechsel
  ohne Speichern geschlossen.

## Konsequenzen

- `backend/db.json` wächst auf 48 Aufgabenobjekte; neue Varianten sind rein deklarativ.
- `state.js` wird zur zentralen Stelle für Variantenauswahl und modusgebundenen
  Fortschritt; `render.js` fragt aufgelöste Stufen ab, `quiz.js`/`minigames.js` bleiben
  unverändert in ihrer Dispatch-Logik.
- Ein vorhandenes Profil mit `solvedStages` erscheint ohne Migration als Standard-
  Fortschritt; beim nächsten Speichern entsteht das neue `progress`-Objekt.
- Alte Clients, die `solvedStages` lesen, sehen nach dem ersten Speichern keine Updates
  mehr — im Workshop irrelevant, da nur eine App-Version läuft.
- Reset, Finale-Wiederholung und Profilkarten beziehen sich bewusst auf den aktiven
  Modus bzw. zeigen beide Stände.
