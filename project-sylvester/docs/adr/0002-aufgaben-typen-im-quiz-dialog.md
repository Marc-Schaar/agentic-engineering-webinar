# 0002 - Aufgaben-Typen im gemeinsamen Quiz-Dialog

## Status
Akzeptiert

## Kontext
Bis Epic 1 kannte der Quiz-Dialog nur `mc`-Fragen mit `options` und `correctIndex`. Epic 2 ergänzt `text` und `speedclick`. Für die Umsetzung standen zur Wahl: je ein eigener Dialog pro Typ, eine wachsende `quiz.js` oder ein gemeinsamer Dialog, der die Aufgabenfläche an ein separates Minigame-Modul delegiert. Gleichzeitig verlangt die Spec für Speedclick Tastaturbedienung und einen Modus ohne Zeitdruck.

## Entscheidung
1. Es bleibt **ein** Dialog (`#quiz-dialog`). `quiz.js` behält den gemeinsamen Ablauf (Öffnen, „richtig/falsch", Belohnung, Weiter-Schließen) und wählt anhand von `stage.type` den Renderer.
2. `mc` rendert `quiz.js` selbst; `text` und `speedclick` liegen in `js/minigames.js`. Die Minigames melden nur `onCorrect` / `onWrong` / `onRetry` zurück.
3. `text` prüft groß-/kleinschreibungs- und leerzeichenunabhängig sowie umlauttolerant (`ß` = `ss`, Diakritika entfernt). Akzeptierte Schreibweisen stehen als `answers[]` in der Datenbank.
4. `speedclick` nutzt native `<button>`-Elemente (damit Tab/Enter/Leertaste ohne Zusatzcode funktionieren). Die Reihenfolge steht als `sequence[]` in der DB, wird angezeigt gemischt und muss in der Originalreihenfolge geklickt werden. Das Zeitlimit startet erst beim ersten Klick; der Schalter „Ohne Zeitdruck" ist lokal im Dialog, standardmäßig aus und pausiert den Timer.

## Konsequenzen
- Ein Dialog bleibt der einzige Ort für Aufgaben-Logik; neue Typen brauchen nur einen Renderer und einen DB-Eintrag.
- `quiz.js` und `minigames.js` bleiben getrennt testbar und lesbar, obwohl das Projekt ohne Build-Schritt mit klassischen Skripten arbeitet.
- Der Timer startet erst beim ersten Klick, was ihn fair macht, aber einen absichtlichen „Warte-Trick" erlaubt — für ein Familien-Quiz unkritisch.
- Umlauttolerantes Vergleichsverhalten kann seltene Falsch-Positive erzeugen; das ist für ein Sylvester-Quiz akzeptabel.
