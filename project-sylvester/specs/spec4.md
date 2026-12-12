# Spec 4 — Stretch-Mini-Games (`sequence` & `memory`)

## Meta

- **Nummer:** 4
- **Erstellt:** 2026-12-12
- **Status:** Abgeschlossen
- **Quelle:** `spec3.md` + `projektbeschreibung/sylvester-plan.md`, Abschnitt 6 (Optionale Stretch-Aufgaben)

## Ausgangslage

Die drei Pflicht-Epics (Batterie-Kern, Datums-Logik/Mini-Games/Finale, Profile & Familienmodus) sind umgesetzt und liegen auf `feature/epic-3-profile-familienmodus`. Ein Merge nach `main` wurde zunächst abgelehnt. Mit dieser Runde wird der letzte im Plan vorgesehene, noch nicht gebaute Umfang gehärtet: die optionalen Aufgaben-Typen `sequence` (Lunten-Timing) und `memory` (Paar-Finden). Beide ergänzen die bestehenden Typen `mc`, `text` und `speedclick` und nutzen dieselbe Freischalt- und Belohnungslogik.

## Design-Tree dieser Runde

### Q1 — Umfang: beide Stretch-Games in einem Epic 4?

- **Frage:** `sequence` und `memory` zusammen in einem Epic, weiterhin 12 Stufen ohne neue Seite?
- **Empfehlung:** Ja, beide in Epic 4; 12 Stufen bleiben.
- **Antwort:** **Bestätigt.**

### Q2 — Welche Stufen werden ersetzt?

- **Frage:** Verteilung 7×`mc`, 3×`text`, 2×`speedclick`; welche Stufen weichen den neuen Typen?
- **Empfehlung (A):** Stufe 9 (`mc`, „zwischen den Jahren") → `memory`; Stufe 10 (`speedclick`, Feuerzangenbowle) → `sequence`. Neue Verteilung: 6×`mc`, 3×`text`, 1×`speedclick`, 1×`sequence`, 1×`memory`.
- **Antwort:** **Bestätigt (A).** Damit wird die in Spec 2 fixierte Verteilung bewusst angepasst; Stufe 12 bleibt wie beschlossen eine reguläre `mc`-Abschlussfrage.

### Q3 — `sequence`-Mechanik

- **Frage:** Wie streng ist das Timing, wie sieht der Ablauf aus?
- **Empfehlung:** Lunte brennt sichtbar ~4 s ab, ein Zielbereich ist markiert; Klick/Enter im Zielfenster (± ~400 ms um die Marke) zündet. Zu früh/zu spät = Blindgänger mit erneutem Versuch, kein Lebensverlust. Feste Brenndauer, kein Zufall.
- **Antwort:** **Bestätigt.**

### Q4 — `memory`-Umfang

- **Frage:** Wie groß ist das Paar-Feld?
- **Empfehlung:** 6 Paare (12 Karten) im 3×4-Raster mit Sylvester-Symbolen (🎆 🚀 🍀 🐷 🥂 ⏰); Fehlpaarung deckt sich nach ~900 ms wieder zu; kein Zeitlimit; gelöst bei allen Paaren.
- **Antwort:** **Bestätigt.**

### Q5 — Barrierefreiheit `sequence`

- **Frage:** Braucht das Timing-Spiel einen „Ohne Zeitdruck"-Modus?
- **Empfehlung:** Ja — lokaler Schalter im Dialog (Standard aus) analog zu Speedclick; Tastaturbedienung (Tab/Enter/Leertaste); `aria-live`-Rückmeldung; bei `prefers-reduced-motion` statische Lunte mit klarem Positionshinweis statt Animation.
- **Antwort:** **Bestätigt.**

### Q6 — Fortschritt & Wiederaufnahme

- **Frage:** Werden Zwischenstände gespeichert?
- **Empfehlung:** Nein. Reload startet das jeweilige Mini-Game neu; gelöste Stufen zeigen weiterhin nur die Belohnung (`openSolved`), das Spiel öffnet sich nicht erneut. Keine Änderung am Fortschrittsmodell, nur neue Aufgabenfelder in `db.json`.
- **Antwort:** **Bestätigt.**

### Q7 — Branch & Auslieferung

- **Frage:** Auf Epic 3 aufsetzen und nicht mergen?
- **Empfehlung:** Branch `feature/epic-4-stretch-minigames` von `feature/epic-3-profile-familienmodus`; kein Merge ohne Anweisung.
- **Antwort:** **Bestätigt.**

## Beschlüsse

1. **Epic 4 umfasst beide Stretch-Games** `sequence` und `memory`; es bleiben **12 Stufen** und eine Seite.
2. **Stufenbelegung:** Stufe 9 wird `memory`, Stufe 10 wird `sequence`. Stufe 12 bleibt `mc`; das Finale folgt weiterhin nach der letzten Stufe. Die Verteilung aus Spec 2 wird damit auf **6×`mc`, 3×`text`, 1×`speedclick`, 1×`sequence`, 1×`memory`** geändert.
3. **`sequence`:** sichtbar abbrennende Lunte (~4 s, feste Dauer), markierter Zielbereich, Trefferfenster ±400 ms; ein einziger Zünd-Button/eine Fläche; Fehlversuch = Blindgänger ohne Strafe, erneuter Versuch möglich.
4. **`memory`:** 6 Paare / 12 Karten im 3×4-Raster, Symbole 🎆 🚀 🍀 🐷 🥂 ⏰; Fehlpaarung wird nach ~900 ms verdeckt; kein Zeitlimit.
5. **Barrierefreiheit:** beide Spiele mit Tastatur bedienbar und `aria-live`; `sequence` hat einen lokalen Schalter „Ohne Zeitdruck" (Standard aus) und bei `prefers-reduced-motion` eine statische Darstellung mit Positionshinweis; `memory` meldet Aufdecken/Paare per `aria-live` und ist ohne Farbe verständlich.
6. **Fortschritt:** unverändert pro Profil über `profiles.solvedStages`; Mini-Game-Zwischenstände werden nicht persistiert; gelöste Stufen öffnen nur die Belohnung.
7. **Umsetzung:** klassische Skripte, CSS/SVG only, keine neuen Abhängigkeiten; neue Aufgabenfelder in `backend/db.json`; neue Typen werden in `minigames.js` dispatcht.
8. **Branch:** `feature/epic-4-stretch-minigames` von `feature/epic-3-profile-familienmodus`; **kein Merge ohne ausdrückliche Anweisung.**

## Implementierungs-Grundlage (Zusammenfassung)

### Datenmodell (`backend/db.json`)

Stufe 9 (`memory`):

```json
{
  "stage": 9,
  "type": "memory",
  "question": "Finde alle sechs Sylvester-Paare!",
  "pairs": [
    { "icon": "🎆", "label": "Feuerwerk" },
    { "icon": "🚀", "label": "Rakete" },
    { "icon": "🍀", "label": "Kleeblatt" },
    { "icon": "🐷", "label": "Glücksschwein" },
    { "icon": "🥂", "label": "Sektglas" },
    { "icon": "⏰", "label": "Mitternachtsuhr" }
  ],
  "reward": "…",
  "fuseLabel": "Lunte 9"
}
```

Stufe 10 (`sequence`):

```json
{
  "stage": 10,
  "type": "sequence",
  "question": "Die Feuerzangenbowle ist fast fertig — zünde im richtigen Moment!",
  "instruction": "Klicke Zünden, wenn der Funke die Marke erreicht.",
  "fuseDurationMs": 4000,
  "targetAtMs": 3200,
  "windowMs": 800,
  "reward": "…",
  "fuseLabel": "Lunte 10"
}
```

- `windowMs` ist die Gesamtbreite des Trefferfensters (± `windowMs / 2` um `targetAtMs`).
- Alle sichtbaren Texte auf Deutsch, Code und Bezeichner auf Englisch.

### Verhalten

- **Gemeinsam:** Erfolg ruft `Quiz`-Erfolgspfad (`markSolved` → PATCH → Belohnung → Freischaltung) auf; Fehlversuch nutzt den bestehenden Blindgänger-Pfad. Speicherfehler-Verhalten aus Epic 3 (Controls wieder freigeben, Speedclick-Retry) gilt sinngemäß.
- **`sequence`:** Timer startet mit dem ersten Zündversuch bzw. beim Öffnen; Anzeige von Restweg/Position; Treffer im Fenster = gelöst; außerhalb = Blindgänger + erneuter Versuch. „Ohne Zeitdruck" hält die Lunte an bzw. lässt jedenzeitiges Zünden zu. Reduced Motion: keine laufende Animation, Position wird textlich/SVG-statisch mitgeteilt.
- **`memory`:** Karten mischen, zwei aufdecken; gleiche Paare bleiben offen, ungleiche nach ~900 ms zu; Eingaben während der Vergleichspause gesperrt; alle Paare = gelöst. Fokus bleibt tastaturbedienbar, Karten sind Buttons mit `aria-label` (verdeckt/aufgedeckt) und `aria-pressed`.
- **Reload:** startet das offene Mini-Game neu; gelöste Stufen zeigen `openSolved` mit Belohnung.
- **Bestehende Stufen 1–8, 11, 12** bleiben inhaltlich und typseitig unverändert.

### Definition of Done / Akzeptanzkriterien

- [ ] Stufe 9 öffnet `memory` mit 6 Paaren; Treffer bleiben offen, Fehlpaarungen schließen nach ~900 ms; vollständige Auflösung setzt die Stufe auf gelöst, zeigt die Belohnung und schaltet Stufe 10 frei.
- [ ] Stufe 10 öffnet `sequence`; die Lunte brennt ~4 s, ein Zünden im ±400-ms-Fenster löst aus, ein Zünden außerhalb erzeugt einen Blindgänger mit erneutem Versuch.
- [ ] `sequence` hat den lokalen Schalter „Ohne Zeitdruck" (Standard aus); mit `prefers-reduced-motion` erscheint eine statische, verständliche Darstellung.
- [ ] Beide Spiele sind vollständig per Tastatur bedienbar; Rückmeldungen laufen über `aria-live`; Zustände hängen nicht allein an Farbe.
- [ ] Erfolgreiche Stufen werden im aktiven Profil gespeichert und überleben einen Reload; nach Reload startet ein nicht gelöstes Mini-Game neu, eine gelöste Stufe zeigt nur die Belohnung.
- [ ] Stufen 1–8, 11 und 12 sowie das Finale verhalten sich unverändert; die Batterie bleibt lückenlos von 1 bis 12 spielbar.
- [ ] Keine neuen Abhängigkeiten; Umsetzung in klassischen Skripten und CSS/SVG.
- [ ] ADR 0005 dokumentiert die neuen Aufgabentypen und Felder; Changelog-Eintrag ergänzt; Verifikation im Browser (mind. ein Durchlauf beider Spiele inkl. Fehlversuch, Erfolg, Reload).

## Frontier / Nächste Runde

**Leer.** Alle Zweige des Design-Baums sind entschieden; es bleiben keine stillschweigenden Annahmen. Grundlage für `/implement-spec` (Epic 4).

## Änderungsprotokoll

| Spec | Inhalt | Status |
| ---- | ------ | ------ |
| spec1.md | Wurzel-Entscheidungen (Plan, Stack, Branch) | Antworten eingearbeitet |
| spec2.md | Design, Inhalte, Datenquelle, Epic-3-Umfang | Antworten eingearbeitet |
| spec3.md | Profile, DB-Verhalten, Umsetzungszuschnitt | Abgeschlossen |
| spec4.md | Stretch-Mini-Games `sequence` & `memory` (Epic 4) | Abgeschlossen |
