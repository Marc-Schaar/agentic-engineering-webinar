# Spec 5 — „Mehr Atmosphäre" (Epic 5)

## Meta

- **Nummer:** 5
- **Erstellt:** 2026-12-12
- **Status:** Abgeschlossen
- **Quelle:** `spec4.md` + eigenes Erweiterungs-Epic (nicht im Plan vorgegeben), geklärt über `/plan-custom-epic`

## Ausgangslage

Epic 1–4 sind umgesetzt: 12-stufige Batterie, drei Quiz-Typen plus `memory` und `sequence`, Profile mit Fortschritt in `backend/db.json`, Mitternachts-Finale. Das Spiel funktioniert, wirkt aber visuell und klanglich nüchtern: Das Finale besitzt bereits Canvas-Feuerwerk, Web-Audio und eine Ton-Präferenz (`SOUND_KEY`, Standard aus, Umschalter nur im Finale), der Rest der App ist still und der Hintergrund statisch.

Mit Epic 5 soll das Spiel atmosphärischer werden — ohne Spielmechanik, Rätselinhalte oder Freischaltlogik zu verändern.

### Ausgangslage der Teilnehmerin / des Teilnehmers

- **Stack:** klassisches HTML/CSS/JS, json-server als Fake-Backend, kein Build-Schritt.
- **Kenntnisstand:** HTML/CSS/JS sitzt; Canvas/CSS-Animationen und Web Audio wurden bereits selbst eingesetzt.
- **Ressourcen:** rein clientseitig lösbar — kein neuer Server, keine Datenbank, kein Deployment, keine Konten, keine Kosten. Keine Zusatzressourcen nötig.
- **Gewählte Option:** „Nativ & schlank" — synthetischer Sound per Web Audio, Canvas-Partikel, CSS-Hintergrund und Mikrointeraktionen; keine externen Assets, keine neuen Abhängigkeiten.

## Design-Tree dieser Runde

### Runde 1

### Q1 — Epic-Zuschnitt

- **Frage:** Alle vier Bereiche (Sound, Zünd-Effekte, Hintergrund, Übergänge) in einem Epic 5, bei unveränderten 12 Stufen und Aufgaben?
- **Empfehlung:** Ja; alle Bereiche teilen Audio-Kontext, Effekt-Schicht und CSS-Tokens.
- **Antwort:** **Bestätigt.**

### Q2 — Grundhaltung/Intensität

- **Frage:** Zurückhaltend-cineastisch (A), feierlich (B) oder sehr dezent (C)?
- **Empfehlung:** A — kurze Effekte (≤ ~1 s), Erfolg = Funkenburst + kurzer Lichtimpuls, Fehler = kleine Rauchwolke; kein Vollbild-Effekt, nichts blockiert Eingaben.
- **Antwort:** **Bestätigt (A).**

### Q3 — Sound-Umfang

- **Frage:** Nur Ereignisklänge oder zusätzlich eine durchgehende Ambient-Spur?
- **Empfehlung:** Nur Ereignisklänge (Zünden, Blindgänger, Memory aufdecken/Paar/Fehlpaarung, Lunte zünden/durchbrennen, UI-Klick); keine Dauerschleife; höchstens kurzes Knistern im Finale.
- **Antwort:** **Bestätigt.**

### Q4 — Klang-Präferenz

- **Frage:** Eine globale Ton-Einstellung (Standard aus, `SOUND_KEY`) mit Header-Umschalter, der auch den Finale-Ton steuert?
- **Empfehlung:** Ja; Header-Umschalter (`aria-pressed`) und Finale-Knopf lesen/schreiben denselben Schlüssel und bleiben synchron; Audio-Kontext erst nach Nutzeraktion entsperren.
- **Antwort:** **Bestätigt.**

### Q5 — Hintergrund & Stimmung

- **Frage:** Hintergrundstimmung progressiv mit dem Fortschritt verändern (Himmel, Sterne/Fernfeuerwerk, wärmeres Glühen), rein per CSS-Variablen?
- **Empfehlung:** Ja; ein `data-progress`-Wert (0–12) an `<body>` steuert Farbverlauf, Sterndichte und Glühen; keine JS-Loops; bei `prefers-reduced-motion` statisch, aber Farbstufe wechselt weiter.
- **Antwort:** **Bestätigt.**

### Q6 — Partikel-Technik & Auslöser

- **Frage:** Eine gemeinsame Canvas-Effekt-Schicht oder pro Stufe eigener Canvas/DOM-Partikel?
- **Empfehlung:** Gemeinsame Schicht (DPR-begrenzt, Partikel-Obergrenze, pausiert bei verstecktem Tab) mit Emitter-API (`burst`, `smoke`, `sparkle`); Auslöser Erfolg, Blindgänger, Memory-Paar; keine Partikel außerhalb aktiver Effekte.
- **Antwort:** **Bestätigt.**

### Q7 — Motion & Barrierefreiheit

- **Frage:** Bei `prefers-reduced-motion` keine Partikel/Hintergrundbewegung, statischer Hinweis; Sound unabhängig verfügbar; Effekte rein dekorativ?
- **Empfehlung:** Ja; `aria-live`-Rückmeldung bleibt die Wahrheit; kein Autoplay, kein Flackern über ~3 Hz.
- **Antwort:** **Bestätigt.**

### Q8 — Abgrenzung

- **Frage:** Bewusst nicht Teil des Epics: externe Audio-/Bilddateien, neue Libraries, Backend-/Datenmodell-Änderungen, Änderungen an Rätselinhalten, Timings, Freischaltlogik, Finale-Redesign (nur gemeinsame Ton-Einstellung)?
- **Empfehlung:** Ja, genau diese Grenzen.
- **Antwort:** **Bestätigt.**

### Runde 2

### Q9 — Effekte vs. modaler Dialog

- **Frage:** Wo erscheinen die Effekte, wenn der Quiz-Dialog im Top-Layer liegt?
- **Empfehlung (A):** Canvas nur auf der Batterie; Erfolgs-Burst auf der Stufe, sobald der Dialog geschlossen wird; im offenen Dialog CSS/DOM-Effekte (Memory-Paar-Sparkle, Puls/„Rauch" an der Fehlermeldung) plus Sound. Alternative B wäre ein zweiter Canvas im Dialog.
- **Antwort:** **Bestätigt (A).**

### Q10 — Klangcharakter

- **Frage:** Organisch, spielerisch oder Mischung; Lautstärke?
- **Empfehlung (A):** Mischung, fest und leise — Erfolg = aufsteigender heller Ton + Knistern; Blindgänger = dumpfer Tiefton + Rauschpuff; Memory = weiches Klick / heller Glockenton / dumpfer Ton; Lunte = Zisch-/Knisterverlauf bzw. Verlöschen; kein genereller Button-Klick, nur Quiz-Aktionen. Kein Lautstärkeregler.
- **Antwort:** **Bestätigt (A).**

### Q11 — Hintergrund-Geltungsbereich

- **Frage:** Nur Batterieansicht, ganze App oder inkl. Finale?
- **Empfehlung (A):** Nur Batterieansicht; Profilauswahl bleibt neutral, Finale behält seine Szene.
- **Antwort:** **Bestätigt (A).**

### Q12 — Mikrointeraktionen im Detail

- **Frage:** Welche Übergänge kommen dazu?
- **Empfehlung (A):** Dialog öffnet mit kurzem Fade/Scale (~180 ms), Schließen sofort; Belohnung blendet sanft ein (~250 ms); Fortschrittszähler zählt kurz hoch (~300 ms, rein visuell); frisch gezündete Stufe pulsiert einmal; Button-Druckfeedback; Hover/Fokus verfeinert. Reduced Motion: alles sofort.
- **Antwort:** **Bestätigt (A).**

## Beschlüsse

1. **Ein Epic 5** für alle vier Atmosphäre-Bereiche; 12 Stufen, Aufgaben und Freischaltlogik bleiben unverändert.
2. **Zurückhaltend-cineastisch:** kurze Effekte (≤ ~1 s), kein Vollbild-Effekt, keine Eingabeblockade; der große Moment bleibt dem Finale vorbehalten.
3. **Nur Ereignisklänge**, keine Ambient-Dauerschleife; höchstens kurzes Knistern im Finale.
4. **Eine globale Ton-Präferenz** (`SOUND_KEY`, Standard aus) mit Header-Umschalter und synchronisiertem Finale-Knopf; Audio erst nach Nutzeraktion entsperrt.
5. **Progressiver Hintergrund** über `data-progress` (0–12) an `<body>`, rein CSS; Reduced Motion statisch.
6. **Gemeinsame Canvas-Effekt-Schicht** mit Emitter-API; DPR- und Partikelgrenzen; Pause bei verstecktem Tab; dekorativ (`aria-hidden`).
7. **Reduced Motion:** keine Partikel/Hintergrundbewegung; `aria-live` bleibt einzige Pflicht-Rückmeldung; kein Autoplay, kein Flackern > ~3 Hz.
8. **Keine externen Assets, Libraries, Backend-Änderungen oder Gameplay-Änderungen;** Finale behält Optik, teilt nur die Ton-Präferenz.
9. **Canvas nur auf der Batterie:** Erfolgs-Burst beim Schließen des Dialogs an der gezündeten Stufe; im Dialog CSS/DOM-Effekte (Memory-Sparkle, Fehler-Puls/Rauch), kein zweiter Canvas, keine Z-Index-Tricks.
10. **Klang-Mix (organisch + heller Erfolgston), fest und leise**, ohne Lautstärkeregler; kein genereller Klick auf jedem Button, nur Quiz-Aktionen.
11. **Hintergrundstimmung nur in der Batterieansicht**; Profilauswahl neutral, Finale unverändert.
12. **Mikrointeraktionen:** Dialog-Öffnen ~180 ms, Belohnung ~250 ms, visueller Fortschrittszähler ~300 ms, einmaliger Stufen-Puls, Button-Druckfeedback; Reduced Motion sofort.

## Implementierungs-Grundlage (Zusammenfassung)

### Neue Bausteine

- **`js/audio.js`** — ein gemeinsam genutzter, lazily erzeugter `AudioContext` (Entsperrung erst nach Nutzergeste); `Sound.isEnabled()`, `Sound.setEnabled()`, `Sound.toggle()`, `Sound.play(event)`. Liest/schreibt `CONFIG.SOUND_KEY` (`"on"`/`"off"`, Default aus). Das Finale nutzt dieselbe Präferenz und, wo sinnvoll, dieselbe Utility.
- **`js/effects.js`** — gemeinsame, fixe Canvas-Schicht (`#effects-canvas`, `aria-hidden`, `pointer-events: none`, unter Dialogen), DPR auf ≤ 2 begrenzt, Partikel-Obergrenze ~220, Pause bei `document.hidden` und unter `prefers-reduced-motion`. API: `Effects.burst(x, y)`, `Effects.smoke(x, y)`; kleine, zustandslose Emitter.
- **`index.html`** — Canvas-Schicht und Header-Ton-Umschalter (`aria-pressed`, Label „Ton ein"/„Ton aus") ergänzen; sonst unverändert.
- **`styles.css`** — CSS-Tokens und `body[data-progress]`-Regeln für Himmel/Glühen/Sterne, Dialog-Öffnen, Belohnungs-Reveal, Stufen-Puls, Button-Druckfeedback; `prefers-reduced-motion`-Overrides.
- **Integration** — `Render`/`App` setzen `data-progress` aus `GameState.solvedCount()`; `Quiz`/`App` triggern den Erfolgs-Burst nach dem Dialogschluss an der Stufe; `Minigames` (Memory) nutzen CSS-Sparkle-Klassen; Fortschrittszähler im `aria-live`-Element bleibt semantisch korrekt (Animation nur visuell, `aria-live` erhält den Endwert einmal).

### Sound-Map (synthetisch)

| Ereignis | Klang |
| -------- | ----- |
| Stufe gelöst | aufsteigender heller Ton + kurzes Knistern |
| Blindgänger | dumpfer Tiefton + kurzer Rauschpuff |
| Memory: Karte aufgedeckt | weiches Klick |
| Memory: Paar gefunden | heller Glockenton |
| Memory: Fehlpaarung | dumpfer Ton |
| Lunte: Zündung | Zisch-/Knisterverlauf |
| Lunte: durchgebrannt | Verlöschen/Rauschabfall |
| Quiz-Aktion (Antwort, Zünden, Weiter) | dezenter Klick |
| Finale | bestehende Klänge, gleiche Präferenz |

### Verhalten

- **Ton:** Standard aus; vor der ersten Nutzergeste erklingt nichts. Header-Umschalter und Finale-Knopf spiegeln denselben Zustand (auch über `storage`-Events zwischen Tabs). Feste, leise Mischung, kein Regler.
- **Effekte:** Erfolg = Burst an der Stufe nach Dialogschluss; Blindgänger = kurzer Puls/Rauch an der Fehlermeldung im Dialog; Memory-Paar = Sparkle auf den beiden Karten. Alles dekorativ, blockiert nie Eingaben.
- **Hintergrund:** `data-progress` 0–12 nur in der Batterieansicht; Farbverlauf/Sterne/Glühen ändern sich in Stufen, keine Dauer-Animation. Profilauswahl neutral, Finale unverändert.
- **Motion:** Reduced Motion deaktiviert Partikel, Puls, Zähler-Animation und Einblendungen; Farbstufe wechselt weiter. Kein Flackern > ~3 Hz, kein Autoplay.
- **Performance:** Canvas pausiert bei verstecktem Tab, begrenzte Partikelzahl, DPR-Deckel, keine Leerlauf-Loops.
- **Unverändert:** Rätseltypen, Timings, Freischaltung, Fortschrittsmodell (`profiles.solvedStages`), Backend, Finale-Ablauf.

### Akzeptanzkriterien

- [ ] Ton ist standardmäßig aus; vor einer Nutzergeste erklingt nichts; Header-Umschalter und Finale-Knopf bleiben synchron und persistent.
- [ ] Ereignisklänge entsprechen der Sound-Map, sind leise und laufen nicht als Dauerschleife; kein Klick auf jedem beliebigen Button.
- [ ] Nach dem erfolgreichen Schließen eines Rätsels zündet ein sichtbarer Burst an der gezündeten Stufe; Blindgänger erzeugt einen CSS-Puls/Rauch im Dialog; ein Memory-Paar funkelt auf den Karten.
- [ ] Der Hintergrund verändert sich mit dem Fortschritt (0–12) nur in der Batterieansicht; Profilauswahl und Finale bleiben unverändert.
- [ ] Dialog-Öffnen (~180 ms), Belohnung (~250 ms), visueller Fortschrittszähler (~300 ms), Stufen-Puls und Button-Feedback funktionieren; `aria-live` erhält den Endwert nur einmal.
- [ ] Bei `prefers-reduced-motion` gibt es keine Partikel, keinen Puls, keine Zähler-Animation; Zustände wechseln sofort, keine Information geht verloren; Sound bleibt unabhängig verfügbar.
- [ ] Keine neuen Abhängigkeiten, keine externen Assets, keine Backend-/Datenmodell-Änderungen.
- [ ] Bestehende Abläufe (alle Aufgabentypen, Profile, Reload, Finale) funktionieren unverändert; Browser-Verifikation inkl. Fehlversuch, Erfolg, Ton an/aus und Reduced Motion.
- [ ] ADR 0006 dokumentiert Audio-/Effekt-Architektur und Ton-Präferenz; Changelog-Eintrag ergänzt.

## Frontier / Nächste Runde

**Leer.** Alle Zweige des Design-Baums sind entschieden; es bleiben keine stillschweigenden Annahmen. Grundlage für `/implement-spec` (Epic 5).

## Änderungsprotokoll

| Spec | Inhalt | Status |
| ---- | ------ | ------ |
| spec1.md | Wurzel-Entscheidungen (Plan, Stack, Branch) | Antworten eingearbeitet |
| spec2.md | Design, Inhalte, Datenquelle, Epic-3-Umfang | Antworten eingearbeitet |
| spec3.md | Profile, DB-Verhalten, Umsetzungszuschnitt | Abgeschlossen |
| spec4.md | Stretch-Mini-Games `sequence` & `memory` (Epic 4) | Abgeschlossen |
| spec5.md | „Mehr Atmosphäre" (Epic 5) | Abgeschlossen |
