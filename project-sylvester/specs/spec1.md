# Spec 1 — Wurzel-Entscheidungen

## Meta

- **Nummer:** 1
- **Erstellt:** 2026-12-12
- **Status:** Antworten eingearbeitet
- **Quelle:** `projektbeschreibung/sylvester-plan.md`

## Ausgangslage

Im Repo liegen drei gehärtete Kandidaten-Pläne. Die erste Grill-Runde klärte, welcher Plan gebaut wird, mit welchem Stack und wie der Arbeitsbranch aussieht.

## Design-Tree dieser Runde

### Q1 — Welcher Plan wird gehärtet?

- **Frage:** Adventskalender, Sylvester oder tres?
- **Empfehlung:** Adventskalender-Quiz.
- **Antwort des Nutzers:** **Sylvester-Feuerwerk-Batterie** (`sylvester-plan.md`).

### Q2 — Stack & Kenntnisstand

- **Frage:** HTML/CSS/JS + json-server, Vite+TS, Angular oder Django?
- **Empfehlung:** HTML/CSS/JS + `json-server`.
- **Antwort des Nutzers:** keine explizite Antwort; Empfehlung übernommen → **HTML/CSS/JS + `json-server`**.

### Q3 — Arbeitsbranch & `package-lock.json`

- **Frage:** Branch anlegen? Uncommittete `package-lock.json`-Änderung verwerfen, mitnehmen oder committen?
- **Empfehlung:** verwerfen, sauberer Branch.
- **Antwort des Nutzers:** keine explizite Antwort. Beschluss: Branch anlegen; die Änderung bleibt **unangetastet** und uncommittet auf dem Branch (kein Verwerfen ohne Zustimmung).

## Beschlüsse

1. Projekt: **Sylvester-Feuerwerk-Batterie**, Projektordner `project-sylvester/`.
2. Stack: **HTML/CSS/JS + `json-server`** (klassische Skripte, kein Build-Schritt).
3. Arbeitsbranch: **`feature/sylvester-spec`** (von `main`).
4. `package-lock.json`-Änderung wird nicht verworfen, aber auch nicht committet.

## Frontier / Nächste Runde

- Design der Lunten, Finale-Stärke, Stufenanzahl, Aufgabenmix, Inhalte, Datenquelle, Epic-3-Umfang, Accessibility → Runde 2 (`spec2.md`).

## Änderungsprotokoll

| Spec | Inhalt | Status |
| ---- | ------ | ------ |
| spec1.md | Wurzel-Entscheidungen (Plan, Stack, Branch) | Antworten eingearbeitet |
