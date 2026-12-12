# 0001 - Klassische Skripte und projekteigene Datenbankdatei

## Status
Akzeptiert

## Kontext
Die Spec legt HTML/CSS/JS plus `json-server` als Stack fest und verlangt, dass Stufen aus einer Datenbank geladen werden. Im Repo-Root existiert bereits ein leeres `backend/db.json`; `CLAUDE.md` verlangt zugleich, dass alles, was zu einem Projekt gehört, im Ordner `project-<name>/` liegt. Für das Frontend standen ES-Module (modularer, aber braucht einen Server/Build) oder klassische `<script>`-Tags (einfacher, einsteigerfreundlich) zur Wahl.

## Entscheidung
1. Die Projektdatenbank liegt unter `project-sylvester/backend/db.json` und wird per `npx json-server project-sylvester/backend/db.json` gestartet. Das Root-`backend/` bleibt unberührt.
2. Das Frontend nutzt klassische Skripte in fester Reihenfolge statt ES-Modulen; der Spielzustand liegt in einem globalen `GameState`-Modul mit klaren Funktionsgrenzen.

## Konsequenzen
- Projektordner bleibt vollständig isoliert; keine Vermischung mit anderen Workshop-Projekten.
- Kein Build-Schritt, die Seite läuft direkt per Doppelklick (json-server liefert CORS-Header).
- Klassische Skripte erschweren späteres Refactoring in separate Module; die Trennung nach Dateien (config/api/state/render/quiz/main) hält die Übersicht trotzdem hoch.
- Der Startbefehl enthält den Projektpfad; er ist in README und Fehlermeldung dokumentiert.
