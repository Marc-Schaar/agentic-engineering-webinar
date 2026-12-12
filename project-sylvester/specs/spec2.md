# Spec 2 — Design & Inhalte

## Meta

- **Nummer:** 2
- **Erstellt:** 2026-12-12
- **Status:** Antworten eingearbeitet
- **Quelle:** `spec1.md`

## Ausgangslage

Plan und Stack stehen fest. Diese Runde klärt die im Plan offen markierten Designfragen (Lunten, Finale) sowie Stufenanzahl, Aufgabenmix, Inhalte, Datenquelle, Epic-3-Umfang und die barrierefreie Speedclick-Alternative.

## Design-Tree dieser Runde

### Q1 — Stufenanzahl `N`

- **Frage:** 12 Stufen oder mehr/weniger?
- **Empfehlung:** 12.
- **Antwort:** **12 Stufen.**

### Q2 — Optik & Lunten-Design

- **Frage:** Realistisch oder stilisiert? Zustandsdarstellung?
- **Empfehlung:** stilisiert, CSS-only, dunkler Nachthimmel, Glow/Funken + Icon/Label.
- **Antwort:** **Realistische Lunte mit Glow und Funken.** Daraus folgt: erdige Farbwelt, Batterie mit 12 Lonten; Zustände über Glow/Funken **und** zusätzlich Icon/Label (nie nur Farbe).

### Q3 — Stärke des Mitternachts-Finales

- **Frage:** Umfang, Dauer, Sound?
- **Empfehlung:** 3 Phasen, ca. 8–10 s, 3–4 Salven, Sound optional/aus.
- **Antwort:** **Empfehlung übernommen.**

### Q4 — Aufgabenmix über 12 Stufen

- **Frage:** Verteilung `mc`/`text`/`speedclick`; ist Stufe 12 das Finale?
- **Empfehlung:** 7× `mc`, 3× `text`, 2× `speedclick`; Stufe 12 normale Frage, Finale danach.
- **Antwort:** **Finale nach dem Lösen** (Empfehlung übernommen). Verteilung gilt.

### Q5 — Inhalte

- **Frage:** Echte oder Platzhalter-Fragen?
- **Empfehlung:** 12 echte kurze deutsche Sylvester-Fragen inkl. Belohnungen.
- **Antwort:** **Ja.**

### Q6 — Datenquelle & Persistenz

- **Frage:** Statische `stages.json` oder Stufen über `json-server` aus `backend/db.json`?
- **Empfehlung:** statische `stages.json`.
- **Antwort:** **Aus der DB laden** (Abweichung). Die 12 Stufen werden über `json-server` aus `backend/db.json` gelesen; Fortschritt in `localStorage` bzw. ab Epic 3 pro Profil.

### Q7 — Epic 3 (Profile/Familienmodus)

- **Frage:** Jetzt mit härten oder nur Ausblick?
- **Empfehlung:** nur Ausblick.
- **Antwort:** **Direkt Profile und Familienmodus mit aufnehmen** (Abweichung). Epic 3 wird Teil dieser Spec und des Umsetzungsumfangs.

### Q8 — Barrierefreie Speedclick-Alternative

- **Frage:** Großzügiges Limit + Tastatur oder zusätzlich ohne Zeitdruck?
- **Empfehlung:** nur großzügiges Limit + Tastatur.
- **Antwort:** **Ohne Zeitdruck und Tastatur** (Abweichung). Speedclick braucht beides: Tastaturbedienung und eine Option ohne Zeitlimit.

## Beschlüsse

1. **12 Stufen**, vertikale Batterie.
2. **Realistische Lunten-Optik** mit Glow und Funken; Zustände zusätzlich über Icon/Label.
3. **Finale:** 3 Phasen, ca. 8–10 s, mehrere Salven, Farbwechsel, Gruß; Sound optional und standardmäßig aus; `prefers-reduced-motion` respektiert.
4. **Aufgabenmix:** 7× `mc`, 3× `text`, 2× `speedclick`; Stufe 12 ist eine reguläre Frage, das Feuerwerk folgt nach dem Lösen.
5. **Inhalte:** 12 echte deutsche Sylvester-Fragen mit Belohnungen.
6. **Stufendaten kommen aus `backend/db.json`** über `json-server`.
7. **Profile & Familienmodus (Epic 3) sind Pflichtumfang.**
8. **Speedclick:** Tastaturbedienung + Modus ohne Zeitdruck.

## Frontier / Nächste Runde

- Profil-Flow und Fortschrittsspeicherung, Verhalten bei nicht laufendem `json-server`, Datenmodell in `db.json`, Profil-Reset/-Löschung, UX des „ohne Zeitdruck"-Modus, Grafik-Umsetzung (CSS/SVG), Definition „Familienmodus", Epic-Zuschnitt → Runde 3 (`spec3.md`).

## Änderungsprotokoll

| Spec | Inhalt | Status |
| ---- | ------ | ------ |
| spec1.md | Wurzel-Entscheidungen (Plan, Stack, Branch) | Antworten eingearbeitet |
| spec2.md | Design, Inhalte, Datenquelle, Epic-3-Umfang | Antworten eingearbeitet |
