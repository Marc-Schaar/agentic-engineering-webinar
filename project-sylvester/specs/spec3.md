# Spec 3 — Profile, DB-Verhalten & Umsetzungszuschnitt

## Meta

- **Nummer:** 3
- **Erstellt:** 2026-12-12
- **Status:** Abgeschlossen
- **Quelle:** `spec2.md`

## Ausgangslage

Nach Runde 2 stehen Design, Inhalte, Datenquelle (DB) und der Pflichtumfang inklusive Profile fest. Diese Runde schließt die daraus abhängigen Detailentscheidungen ab.

## Design-Tree dieser Runde

### Q1 — Profil-Flow & Fortschrittsspeicherung

- **Frage:** Profil-Auswahl vor der Batterie; Fortschritt pro Profil in `db.json`?
- **Empfehlung:** Ja: Profilkarten, „Neues Profil" (Name 2–12 Zeichen + Emoji-Avatar), Fortschritt in `db.json`, aktives Profil als ID in `localStorage`, „Profil wechseln"-Button.
- **Antwort:** **Bestätigt.**

### Q2 — Verhalten ohne laufenden `json-server`

- **Frage:** Fehlermeldung + Retry oder Offline-Fallback?
- **Empfehlung:** Klare Fehlermeldung + „Erneut versuchen" inkl. Startbefehl; kein stiller Fallback.
- **Antwort:** **Bestätigt.**

### Q3 — Datenmodell in `db.json`

- **Frage:** Zwei Collections (`stages`, `profiles` mit `solvedStages`) oder eigene `progress`-Collection?
- **Empfehlung:** Zwei Collections, Fortschritt eingebettet in `profiles.solvedStages`; ein `PATCH` pro gelöster Stufe.
- **Antwort:** **Bestätigt.**

### Q4 — Profil-Reset & -Löschung

- **Frage:** Reset nur aktiv oder auch Profile löschen?
- **Empfehlung:** Beides: Reset fürs aktive Profil, Profil-Löschung mit Bestätigung auf dem Profil-Screen.
- **Antwort:** **Bestätigt.**

### Q5 — UX „ohne Zeitdruck" bei `speedclick`

- **Frage:** Lokaler Schalter im Dialog oder globale Einstellung?
- **Empfehlung:** Lokaler Schalter im Speedclick-Dialog (Default aus), pro Versuch umschaltbar.
- **Antwort:** **Bestätigt.**

### Q6 — „Realistische" Grafik

- **Frage:** CSS/SVG oder Bilddateien?
- **Empfehlung:** Komplett CSS/SVG, keine Binär-Assets (SVG-Batterie, CSS-Lonten mit Glow, CSS/Canvas-Funken).
- **Antwort:** **Bestätigt.**

### Q7 — Definition „Familienmodus"

- **Frage:** Mehrere Profile nacheinander auf einem Gerät oder gleichzeitig auf mehreren Geräten?
- **Empfehlung:** Nacheinander auf einem Gerät; kein Multiplayer/Sync.
- **Antwort:** **Bestätigt.**

### Q8 — Epic-Zuschnitt

- **Frage:** Drei Pflicht-Epics (1 Kern, 2 Datum/Mini-Games/Finale, 3 Profile/Familie) statt Profile in Epic 1?
- **Empfehlung:** Reihenfolge 1 → 2 → 3; Epic 1 mit `localStorage`, Epic 3 stellt auf Profile um.
- **Antwort:** **Bestätigt.**

## Beschlüsse

1. **Profil-Auswahl** vor der Batterie; Profile mit Name + Emoji-Avatar; aktive Profil-ID in `localStorage`.
2. **`db.json` ist die Datenquelle** für Stufen und Profile; ohne Server klare Fehlermeldung + Retry, **kein Fallback**.
3. **Datenmodell:** `stages` (12) und `profiles` (`id`, `name`, `avatar`, `solvedStages[]`, `createdAt`); Fortschritt per `PATCH`.
4. **Reset** fürs aktive Profil; **Profil löschen** mit Bestätigung.
5. **Speedclick:** lokaler Schalter „Ohne Zeitdruck" im Dialog, Default aus; Tastaturbedienung (Tab/Enter/Space).
6. **Grafik:** komplett CSS/SVG, keine Bilddateien.
7. **Familienmodus:** mehrere Profile nacheinander auf einem Gerät.
8. **Epics:** 1 Kern → 2 Datums-Logik/Mini-Games/Finale → 3 Profile & Familienmodus.

## Implementierungs-Grundlage (Zusammenfassung)

- **Produkt:** Sylvester-Feuerwerksbatterie mit 12 Stufen, Quiz/Minispielen, sequenzieller Zündung, Nachhol-Logik hinter `COUNTDOWN_ENABLED`, großem Mitternachts-Finale beim Durchspielen.
- **Stack:** HTML/CSS/JS (klassische `<script>`-Tags, keine ES-Module nötig — sofern die Umsetzung es zulässt), `json-server` (`npm run backend`) als Datenquelle.
- **Daten:** `backend/db.json` mit `stages` und `profiles`; `localStorage` nur für aktive Profil-ID und UI-Präferenzen.
- **Sicherheit/Scope:** Keine echte Authentifizierung; Profile sind ein einfacher Umschalter. Kein Multiplayer über Geräte hinweg.
- **Accessibility:** Tastaturbedienung, `aria-live`, Labels, Kontrast ≥ 4.5:1, Zustände über Icon/Text zusätzlich zur Farbe, `prefers-reduced-motion`, Entspannt-Modus bei Speedclick.
- **Epic 3-Umbau:** von `localStorage`-Fortschritt (Epic 1) auf `profiles.solvedStages` in der DB.

## Frontier / Nächste Runde

**Leer.** Alle Zweige des Design-Baums sind entschieden; es bleiben keine stillschweigenden Annahmen.

## Änderungsprotokoll

| Spec | Inhalt | Status |
| ---- | ------ | ------ |
| spec1.md | Wurzel-Entscheidungen (Plan, Stack, Branch) | Antworten eingearbeitet |
| spec2.md | Design, Inhalte, Datenquelle, Epic-3-Umfang | Antworten eingearbeitet |
| spec3.md | Profile, DB-Verhalten, Umsetzungszuschnitt | Abgeschlossen |
