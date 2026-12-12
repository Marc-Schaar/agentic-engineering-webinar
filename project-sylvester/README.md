# Silvester-Feuerwerksbatterie

Ein Browser-Quiz in Form einer Feuerwerksbatterie: 12 Stufen, die Lunte für Lunte gezündet werden. Jede richtige Antwort lässt den Funken zur nächsten Stufe springen, falsche Antworten erzeugen einen Blindgänger.

## Starten

```bash
npm install                                  # einmalig im Repo-Root
npx json-server project-sylvester/backend/db.json
```

Danach `project-sylvester/index.html` im Browser öffnen. Der Datenserver muss während des Spielens laufen; ohne ihn zeigt das Spiel eine Fehlermeldung mit Retry-Button.

## Spielprinzip

- Nur Stufe 1 ist zu Beginn zündbar; jede weitere Stufe wird erst nach Lösen der vorherigen freigeschaltet.
- Jede Stufe hat einen Aufgabentyp:
  - **Multiple Choice** — eine von vier Antworten ist richtig.
  - **Texteingabe** — Antwort eintippen; Groß-/Kleinschreibung, Leerzeichen und Umlaute werden tolerant verglichen.
  - **Speedclick** — drei Funken in der vorgegebenen Reihenfolge anklicken. Tastaturbedienung (Tab/Enter/Leertaste) und der lokale Schalter „Ohne Zeitdruck" sind immer verfügbar.
- **Richtig:** Stufe gilt als gezündet, Belohnung erscheint, nächste Stufe wird frei.
- **Falsch:** „Blindgänger — versuch's noch mal!", die Stufe bleibt bereit.
- Gezündete Stufen bleiben anklickbar und zeigen ihre Belohnung erneut.
- Nach der letzten Stufe startet das **Mitternachts-Finale**: ein dreiphasiges Feuerwerk mit Gruß, standardmäßig ohne Ton (umschaltbar). `prefers-reduced-motion` ersetzt die Animation durch eine ruhige, statische Szene.
- Fortschritt überlebt einen Reload (`localStorage`); „Fortschritt zurücksetzen" verriegelt alles wieder. Der komplette Durchlauf lässt sich über „Nochmal spielen" im Finale neu starten.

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
│   ├── config.js      # API-URL, Storage-Keys, Toggles
│   ├── schedule.js    # Datums-/Countdown-Logik
│   ├── api.js         # Stufen von json-server laden
│   ├── state.js       # Fortschritt, Freischalt-Logik, Persistenz
│   ├── render.js      # Batterie und Zustände rendern
│   ├── minigames.js   # Texteingabe und Speedclick
│   ├── quiz.js        # Dialog, Aufgaben-Dispatch, Belohnung
│   ├── finale.js      # Mitternachts-Finale (Canvas, Sound, Reduced Motion)
│   └── main.js        # Start, Reset, Fehler- und Storage-Handling
├── backend/db.json    # 12 Stufen (7 mc, 3 text, 2 speedclick)
├── docs/adr/          # Architektur-Entscheidungen
├── specs/             # gehärtete Grill-Specs
└── CHANGELOG.md
```

## Konfiguration

`js/config.js`:

- `API_BASE` — Adresse des json-servers (Default `http://localhost:3000`).
- `COUNTDOWN_ENABLED` — aktiviert die Datums-Logik (siehe oben).
- `STORAGE_KEY` — Schlüssel für den lokalen Fortschritt.
- `SOUND_KEY` — Schlüssel für die Ton-Präferenz des Finales (Default: aus).
- `FINALE_DURATION_MS` — Dauer der Feuerwerks-Animation (Default `9000`).
- `SPEEDCLICK_DEFAULT_LIMIT_MS` — Fallback-Zeitlimit, falls eine Stufe keins mitbringt.

## Hintergrund

Die Stufen liegen in `backend/db.json`; die Oberfläche ist reines HTML/CSS/JS ohne Build-Schritt. Details und Entscheidungen siehe `specs/spec1.md`–`spec3.md` und `docs/adr/`.
