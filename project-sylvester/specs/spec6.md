# Spec 6 — Spielinhalte: Fragenpools & Modi (Epic 6)

## Meta

- **Nummer:** 6
- **Erstellt:** 2026-12-12
- **Status:** Abgeschlossen
- **Quelle:** `spec5.md` + eigenes Erweiterungs-Epic (nicht im Plan vorgegeben), geklärt über `/plan-custom-epic`

## Ausgangslage

Epic 1–5 sind umgesetzt: 12 Stufen (6×`mc`, 3×`text`, 1×`speedclick`, 1×`memory`, 1×`sequence`), Profile mit Fortschritt in `backend/db.json`, Mitternachts-Finale sowie Sound-, Effekt- und Hintergrund-Atmosphäre. Jede Stufe hat bisher genau eine Aufgabe; nach einem Durchlauf ist der Inhalt vollständig bekannt, und es gibt nur eine Schwierigkeitsstufe.

Epic 6 erweitert die **Spielinhalte**: pro Stufe mehrere Varianten und zwei wählbare Modi (Standard/Experte), die sich über die Inhalte unterscheiden — ohne neue Aufgabentypen, neue Stufen oder neue Strafmechaniken.

### Ausgangslage der Teilnehmerin / des Teilnehmers

- **Stack:** klassisches HTML/CSS/JS, json-server als Fake-Backend, kein Build-Schritt.
- **Kenntnisstand:** unverändert; HTML/CSS/JS, Canvas/CSS-Animationen und Web Audio bereits selbst eingesetzt.
- **Ressourcen:** rein client- und `db.json`-seitig lösbar — kein neuer Server, keine Datenbank, kein Deployment, keine Konten, keine Kosten.
- **Gewählte Option:** „Fragenpools + Moduswahl" — Varianten pro Stufe und ein inhaltsbasierter Standard-/Experten-Modus mit eigenem Fortschritt.

## Design-Tree dieser Runde

### Runde 1

### Q1 — Was ist ein „Modus"?

- **Frage:** Schwierigkeit über Inhalt (A), zusätzliche Timer (B) oder ein Versuch (C)?
- **Empfehlung:** A — Standard nutzt leichtere, Experte schwierigere Varianten; keine neuen Strafregeln oder Timer.
- **Antwort:** **Bestätigt (A).**

### Q2 — Welche Stufen bekommen Varianten?

- **Frage:** Nur `mc`/`text` oder alle 12 Stufen?
- **Empfehlung:** Alle Stufen; bei Mini-Games ändern Varianten Funkenfolge, Symbolpaare oder Timing-Daten.
- **Antwort:** **Bestätigt.**

### Q3 — Poolgröße

- **Frage:** Wie viele Varianten pro Stufe?
- **Empfehlung:** Drei pro Stufe (36 Aufgaben); Verteilung wird in Runde 2 geklärt.
- **Antwort:** **Bestätigt** (in Runde 2 auf 4 pro Stufe präzisiert).

### Q4 — Auswahl-Timing

- **Frage:** Variante pro Durchlauf (A), bei jedem Öffnen (B) oder fix pro Profil (C)?
- **Empfehlung:** A — pro Seitenladen fest, stabil bis zum Lösen, Reload zieht neu.
- **Antwort:** **Bestätigt (A).**

### Q5 — Fortschritt pro Modus

- **Frage:** Gemeinsamer oder getrennter Fortschritt?
- **Empfehlung:** Getrennt: `progress: { standard: [], expert: [] }` pro Profil; bestehendes `solvedStages` wird als Standard gelesen.
- **Antwort:** **Bestätigt.**

### Q6 — Modus-Auswahl in der UI

- **Frage:** Header-Umschalter (A), Schritt auf der Profilauswahl (B) oder Dialog beim Start (C)?
- **Empfehlung:** A — segmentierter Umschalter im Header, jederzeit wechselbar, lokal gemerkt.
- **Antwort:** **Bestätigt (A).**

### Q7 — Abgrenzung & Inhalte

- **Frage:** 12 Stufen ohne neue Typen/Server-/Dependency-Änderungen; wer schreibt die Varianten?
- **Empfehlung:** Ja zu den Grenzen; der Agent schreibt die Varianten auf Deutsch, der Nutzer prüft gebündelt.
- **Antwort:** **Bestätigt.**

### Runde 2

### Q8 — Varianten pro Schwierigkeit

- **Frage:** 4 pro Stufe (2× Standard, 2× Experte) oder 3 (2/1)?
- **Empfehlung:** A — 4 pro Stufe, insgesamt 48 Aufgaben; nur so ist auch Experte wiederholbar.
- **Antwort:** **Bestätigt (A).**

### Q9 — Dürfen Experten-Varianten mechanisch schwerer sein?

- **Frage:** Über bestehende Felder (Memory-Paare, Speedclick-Funken/Limit, Sequence-Fenster)?
- **Empfehlung:** Ja, mit fairen Grenzen: Memory max. 8 Paare, Speedclick max. 5 Funken und mind. 8 s, Sequence-Fenster mind. 600 ms, Brenndauer 4–6 s; „Ohne Zeitdruck" und Reduced Motion bleiben.
- **Antwort:** **Bestätigt.**

### Q10 — Was setzt „Reset" zurück?

- **Frage:** Nur aktiven Modus (A) oder beide (B)?
- **Empfehlung:** A — Reset und „Nochmal spielen" betreffen nur den aktiven Modus; `solvedStages` wird als Standard migriert.
- **Antwort:** **Bestätigt (A).**

### Q11 — Wo wird die Moduswahl gemerkt?

- **Frage:** Pro Profil (A) oder global (B)?
- **Empfehlung:** A — `localStorage` je Profil-ID, Default Standard.
- **Antwort:** **Bestätigt (A).**

### Q12 — Moduswechsel bei offenem Rätsel

- **Frage:** Dialog schließen (ohne Speichern) und neu rendern?
- **Empfehlung:** Ja; laufende PATCHes dürfen nie in den falschen Modus schreiben; gelöste Stufen bleiben gelöst.
- **Antwort:** **Bestätigt.**

### Runde 3

### Q13 — Fortschritt auf der Profilkarte

- **Frage:** Beide Werte (A), nur letzter Modus (B) oder Gesamtzahl (C)?
- **Empfehlung:** A — „Standard 8/12 · Experte 2/12", aria-label ausgeschrieben.
- **Antwort:** **Bestätigt (A).**

### Q14 — Wann ist „Experte" verfügbar?

- **Frage:** Sofort oder erst nach Standard-Abschluss?
- **Empfehlung:** Sofort; keine künstliche Freischaltung.
- **Antwort:** **Bestätigt.**

### Q15 — Finale in beiden Modi

- **Frage:** Ein gemeinsames Finale ohne eigene Experten-Inszenierung?
- **Empfehlung:** Ja; erscheint je Modus nach Stufe 12, „Nochmal spielen" setzt nur den aktiven Modus zurück.
- **Antwort:** **Bestätigt.**

## Beschlüsse

1. **Zwei Modi über Inhalte:** „Standard" und „Experte"; keine neuen Strafregeln, Timer oder Sperren.
2. **Alle 12 Stufen** unterstützen Varianten; ein Typ pro Stufe bleibt fest.
3. **4 Varianten pro Stufe** (2× `standard`, 2× `expert`), insgesamt 48 Aufgaben.
4. **Auswahl pro Seitenladen:** pro Stufe und Modus eine Variante, stabil bis zum Lösen (auch bei Fehlversuchen); Reload zieht neu.
5. **Getrennter Fortschritt:** `progress: { standard: [], expert: [] }` pro Profil; bestehendes `solvedStages` wird beim Laden als Standard übernommen.
6. **Header-Umschalter** (Standard | Experte) mit `aria-pressed`, jederzeit wechselbar; Modus wird pro Profil in `localStorage` gemerkt, Default Standard.
7. **Reset und „Nochmal spielen"** betreffen nur den aktiven Modus; die Bestätigung nennt den Modus.
8. **Moduswechsel** schließt ein offenes Rätsel ohne Speichern; laufende PATCHes schreiben nie in den falschen Modus; gelöste Stufen bleiben gelöst.
9. **Experten-Varianten** dürfen über bestehende Felder schwerer sein, mit den Grenzen aus Q9; „Ohne Zeitdruck" und Reduced Motion bleiben unverändert.
10. **Profilkarten** zeigen beide Fortschritte („Standard x/12 · Experte y/12").
11. **Experte ist sofort verfügbar.**
12. **Ein gemeinsames Finale** in beiden Modi; kein zweites Finale.
13. **Grenzen:** 12 Stufen, keine neuen Aufgabentypen, keine neuen Abhängigkeiten, kein neuer Server; nur `backend/db.json`-Schema und Profilform ändern sich. Der Agent schreibt die Varianten, der Nutzer prüft sie.

## Implementierungs-Grundlage (Zusammenfassung)

### Datenmodell (`backend/db.json`)

Stufe mit Varianten (Beispiel `mc`):

```json
{
  "stage": 1,
  "type": "mc",
  "fuseLabel": "Lunte 1",
  "variants": [
    {
      "difficulty": "standard",
      "question": "…",
      "options": ["…"],
      "correctIndex": 1,
      "reward": "…"
    },
    { "difficulty": "standard", "question": "…", "options": ["…"], "correctIndex": 2, "reward": "…" },
    { "difficulty": "expert", "question": "…", "options": ["…"], "correctIndex": 0, "reward": "…" },
    { "difficulty": "expert", "question": "…", "options": ["…"], "correctIndex": 3, "reward": "…" }
  ]
}
```

- `variants[]` enthält alle typspezifischen Aufgabenfelder. `stage`, `type` und `fuseLabel` bleiben auf Stufenebene.
- Mini-Games: Varianten ändern nur bestehende Felder (`sequence`-Liste, `timeLimitMs`, `pairs`, `fuseDurationMs`, `targetAtMs`, `windowMs`).
- **Migration:** Fehlen `variants`, gelten die bisherigen Stufenfelder als eine `standard`-Variante (Fallback im Loader). Kein Datenverlust.
- Profil:

```json
{
  "id": "…",
  "name": "…",
  "avatar": "…",
  "createdAt": "…",
  "progress": { "standard": [1, 2, 3], "expert": [1] }
}
```

- Beim Laden wird ein vorhandenes `solvedStages` als `progress.standard` interpretiert; geschrieben wird nur noch `progress`. `solvedStages` bleibt als Lese-Fallback, bis alle Profile migriert sind.

### Verhalten

- **Modus:** `Mode.get(profileId)` / `Mode.set(profileId, mode)`; Default `standard`. Der Header-Umschalter (`role="group"`, zwei `button[aria-pressed]`) zeigt den aktiven Modus und wechselt ihn. Ein Wechsel schließt ein offenes Rätsel (`Quiz.close` ohne Speichern), wählt die Varianten des neuen Modus und rendert Batterie/Header/Fortschritt neu.
- **Variantenwahl:** Beim Seitenladen (bzw. Profilwechsel/Moduswechsel) wird pro Stufe und aktivem Modus eine Variante zufällig gezogen und im Speicher gehalten (`Map`), bis die Stufe gelöst ist; Reload würfelt neu. Expertenmodus nutzt ausschließlich `expert`-Varianten, Standard ausschließlich `standard`.
- **Fortschritt:** `GameState` liest/schreibt nur `progress[activeMode]`; Freischaltung, Lösen, Reset und `isComplete` arbeiten auf dem aktiven Modus. Beim Profilwechsel werden beide Modus-Listen geladen. Laufende PATCHes binden an den beim Start aktiven Modus (analog zur bestehenden Profil-Absicherung).
- **UI:** Profilkarten zeigen „Standard x/12 · Experte y/12" (aria-label ausgeschrieben). Reset-Bestätigung nennt den aktiven Modus. Das Finale bleibt unverändert und nutzt den aktiven Modus.
- **Fehlerfälle:** Speicherfehler verhalten sich wie bisher (Banner/Retry, kein falscher Fortschritt); beim Moduswechsel während eines laufenden PATCH gilt: Ergebnis wird verworfen/gebunden, nie in den neuen Modus geschrieben.
- **Unverändert:** Sound/Effekte/Atmosphäre, alle Aufgabentypen und ihre Bedienung, Profile anlegen/löschen, Datums-Logik, Finale-Optik.

### Akzeptanzkriterien

- [ ] Jede der 12 Stufen hat 4 Varianten (2× `standard`, 2× `expert`) desselben Typs; Stufen ohne `variants` fallen auf die bisherigen Felder zurück.
- [ ] Standard und Experte ziehen ausschließlich Varianten ihrer Schwierigkeit; zwei Seitenladen führen zu unterschiedlichen Varianten (Stichprobe), eine geöffnete Stufe behält ihre Variante auch nach Fehlversuchen.
- [ ] Experten-Varianten halten die Grenzen aus Q9 ein; „Ohne Zeitdruck" und Reduced Motion funktionieren unverändert.
- [ ] Der Header-Umschalter zeigt und wechselt den Modus; die Wahl überlebt einen Reload pro Profil; ein Moduswechsel bei offenem Rätsel schließt es ohne Speichern.
- [ ] Fortschritt wird getrennt pro Modus gespeichert und überlebt einen Reload; ein bestehendes `solvedStages` erscheint als Standard-Fortschritt.
- [ ] Reset und „Nochmal spielen" betreffen nur den aktiven Modus; die Bestätigung nennt ihn.
- [ ] Profilkarten zeigen beide Fortschrittswerte; Experte ist sofort wählbar.
- [ ] Das gemeinsame Finale erscheint nach Stufe 12 in beiden Modi unverändert.
- [ ] Alle bisherigen Funktionen (Aufgabentypen, Sound/Effekte, Profile, Datums-Logik, Fehlerpfade) laufen unverändert; keine neuen Abhängigkeiten, kein neuer Server.
- [ ] Browser-Verifikation inkl. Moduswechsel, Variantenwechsel über Reload, Reset, Speicherfehler und Reduced Motion; ADR 0007 dokumentiert Varianten-/Modus-Datenmodell; Changelog ergänzt.

## Frontier / Nächste Runde

**Leer.** Alle Zweige des Design-Baums sind entschieden; es bleiben keine stillschweigenden Annahmen. Grundlage für `/implement-spec` (Epic 6).

## Änderungsprotokoll

| Spec | Inhalt | Status |
| ---- | ------ | ------ |
| spec1.md | Wurzel-Entscheidungen (Plan, Stack, Branch) | Antworten eingearbeitet |
| spec2.md | Design, Inhalte, Datenquelle, Epic-3-Umfang | Antworten eingearbeitet |
| spec3.md | Profile, DB-Verhalten, Umsetzungszuschnitt | Abgeschlossen |
| spec4.md | Stretch-Mini-Games `sequence` & `memory` (Epic 4) | Abgeschlossen |
| spec5.md | „Mehr Atmosphäre" (Epic 5) | Abgeschlossen |
| spec6.md | Spielinhalte: Fragenpools & Modi (Epic 6) | Abgeschlossen |
