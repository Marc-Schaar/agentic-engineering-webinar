# Silvester-Feuerwerksbatterie

Ein Browser-Quiz in Form einer Feuerwerksbatterie: 12 Stufen, die Lunte für Lunte gezündet werden. Jede richtige Antwort lässt den Funken zur nächsten Stufe springen, falsche Antworten erzeugen einen Blindgänger. Mehrere Profile spielen nacheinander auf einem Gerät — jedes mit eigenem Fortschritt.

## Starten

```bash
npm install                                  # einmalig im Repo-Root
npx json-server project-sylvester/backend/db.json
```

Danach `project-sylvester/index.html` im Browser öffnen. Der Datenserver muss während des Spielens laufen; ohne ihn zeigt das Spiel eine Fehlermeldung mit Retry-Button. Beim ersten Start legt ihr ein Profil an (Name + Emoji); Stufen und Profile liegen beide in `backend/db.json`.

## Profile & Familienmodus

- Vor der Batterie erscheint die Profil-Auswahl; jedes Profil hat einen Namen (2–12 Zeichen), ein Emoji und einen eigenen Fortschritt.
- Der Fortschritt wird pro gelöster Stufe als `progress.standard[]` bzw. `progress.expert[]` im Profil in `backend/db.json` gespeichert (`PATCH`); ein früheres `solvedStages[]` wird als Standard-Fortschritt gelesen. Nur die ID des aktiven Profils und der zuletzt gewählte Modus liegen in `localStorage`.
- „Profil wechseln" im Header führt zurück zur Auswahl; das aktive Profil bleibt nach einem Reload erhalten.
- Profile lassen sich auf der Auswahl-Seite löschen (mit Bestätigung). „Fortschritt zurücksetzen" betrifft nur das aktive Profil.
- Familienmodus heißt: nacheinander auf einem Gerät — kein Multiplayer und keine Synchronisation zwischen Geräten.

## Spielprinzip

- **Zwei Modi:** „Standard" und „Experte" unterscheiden sich über die Aufgabeninhalte. Jede Stufe hat vier Varianten (zwei Standard, zwei Experte); pro Durchlauf wird eine passende zufällig gezogen und bleibt bis zum Lösen stabil. Der Umschalter im Header wechselt den Modus, jeder Modus hat eigenen Fortschritt.
- Nur Stufe 1 ist zu Beginn zündbar; jede weitere Stufe wird erst nach Lösen der vorherigen freigeschaltet.
- Jede Stufe hat einen Aufgabentyp:
  - **Multiple Choice** — eine von vier Antworten ist richtig.
  - **Texteingabe** — Antwort eintippen; Groß-/Kleinschreibung, Leerzeichen und Umlaute werden tolerant verglichen.
  - **Speedclick** — drei Funken in der vorgegebenen Reihenfolge anklicken. Tastaturbedienung (Tab/Enter/Leertaste) und der lokale Schalter „Ohne Zeitdruck" sind immer verfügbar.
  - **Memory** — sechs Sylvester-Paare aufdecken; Fehlpaarungen drehen sich nach kurzer Zeit wieder um. Kein Zeitlimit, vollständig per Tastatur bedienbar.
  - **Lunten-Timing** — den Funken bis zur goldenen Marke brennen lassen und im richtigen Moment „Zünden" drücken. Der Schalter „Ohne Zeitdruck" hält die Lunte an; bei reduzierter Bewegung startet die Stufe direkt in diesem Modus.
- **Richtig:** Stufe gilt als gezündet, Belohnung erscheint, nächste Stufe wird frei.
- **Falsch:** „Blindgänger — versuch's noch mal!", die Stufe bleibt bereit.
- Gezündete Stufen bleiben anklickbar und zeigen ihre Belohnung erneut.
- Nach der letzten Stufe startet das **Mitternachts-Finale**: ein dreiphasiges Feuerwerk mit Gruß, standardmäßig ohne Ton (umschaltbar). `prefers-reduced-motion` ersetzt die Animation durch eine ruhige, statische Szene.
- **Atmosphäre:** Ereignisklänge (synthetisch per Web Audio), Funken-Burst beim Zünden einer Stufe, Rauch/Puls bei Blindgängern und ein Hintergrund, der mit dem Fortschritt wärmer wird. Der Ton ist standardmäßig aus; ein Umschalter im Header steuert alle Klänge inklusive Finale. Bei `prefers-reduced-motion` entfallen Partikel und Puls-Animationen.
- Fortschritt überlebt einen Reload, weil er im Profil in `backend/db.json` liegt; „Fortschritt zurücksetzen" verriegelt alle Stufen des aktiven Profils wieder. Der komplette Durchlauf lässt sich über „Nochmal spielen" im Finale neu starten.

## Datums-Logik

`COUNTDOWN_ENABLED` in `js/config.js` steuert, wann gespielt werden darf:

- `false` (Standard, Workshop): alle Stufen sind jederzeit der Reihe nach spielbar, das Finale erscheint direkt nach der letzten Stufe.
- `true`: Die Batterie ist nur am **31.12. und 1.1.** ganztägig spielbar; außerhalb zeigt die Seite „Zu früh dran — das Sylvester-Feuerwerk startet erst am 31.12./1.1.!", die Batterie bleibt verriegelt.

## Struktur

```
project-sylvester/
├── index.html
├── styles.css
├── js/
│   ├── config.js      # API-URL, Storage-Keys, Avatare, Toggles
│   ├── schedule.js    # Datums-/Countdown-Logik
│   ├── mode.js        # Modus-Präferenz pro Profil (localStorage)
│   ├── api.js         # Stufen und Profile von json-server laden/schreiben
│   ├── state.js       # Fortschritt des aktiven Profils, Freischalt-Logik
│   ├── audio.js       # Synthetische Ereignisklänge, globale Ton-Präferenz
│   ├── effects.js     # Gemeinsame Canvas-Schicht für Funken und Rauch
│   ├── render.js      # Batterie, Zustände und fortschrittsabhängiger Hintergrund
│   ├── minigames.js   # Texteingabe, Speedclick, Memory und Lunten-Timing
│   ├── quiz.js        # Dialog, Aufgaben-Dispatch, Belohnung
│   ├── finale.js      # Mitternachts-Finale (Canvas, Sound, Reduced Motion)
│   ├── profile.js     # Profil-Auswahl, Anlegen und Löschen
│   └── main.js        # Start, Profilwechsel, Reset, Fehlerbehandlung
├── backend/db.json    # 12 Stufen mit je 4 Varianten (2 Standard, 2 Experte) + Profile
├── docs/adr/          # Architektur-Entscheidungen
├── specs/             # gehärtete Grill-Specs
└── CHANGELOG.md
```

## Konfiguration

`js/config.js`:

- `API_BASE` — Adresse des json-servers (Default `http://localhost:3000`).
- `COUNTDOWN_ENABLED` — aktiviert die Datums-Logik (siehe oben).
- `ACTIVE_PROFILE_KEY` — Schlüssel für die ID des aktiven Profils (der Fortschritt selbst liegt in der DB).
- `sylvester.mode.v1.<profilId>` — im Code (`js/mode.js`) definierter Schlüssel für den zuletzt gewählten Modus pro Profil.
- `AVATARS` — Auswahl der Emoji-Avatare für neue Profile.
- `SOUND_KEY` — Schlüssel für die Ton-Präferenz von Spiel und Finale (Default: aus).
- `FINALE_DURATION_MS` — Dauer der Feuerwerks-Animation (Default `9000`).
- `SPEEDCLICK_DEFAULT_LIMIT_MS` — Fallback-Zeitlimit, falls eine Stufe keins mitbringt.

## Hintergrund

Die Stufen liegen in `backend/db.json`; die Oberfläche ist reines HTML/CSS/JS ohne Build-Schritt. Details und Entscheidungen siehe `specs/spec1.md`–`spec3.md` und `docs/adr/`.
