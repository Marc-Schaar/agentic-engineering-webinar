# 0004 - Profile und Fortschritt im Backend statt im Browser

## Status
Akzeptiert

## Kontext
Epic 1 und 2 speicherten den Fortschritt als Stufenliste in `localStorage`. Epic 3 verlangt mehrere Profile (Familienmodus) mit getrenntem Fortschritt, Profil-Auswahl vor der Batterie, Löschen mit Bestätigung und eine klare Fehlermeldung ohne Backend statt eines stillen Fallbacks. Die Spec legt zwei Collections (`stages`, `profiles`) mit eingebettetem `solvedStages[]` und einen `PATCH` pro gelöster Stufe fest.

## Entscheidung
1. **Datenquelle:** `profiles` ist eine eigene Collection in `backend/db.json`. Ein Profil hat `id`, `name`, `avatar`, `solvedStages[]` und `createdAt`.
2. **Fortschritt:** `GameState` hält die gelösten Stufen des aktiven Profils im Speicher und schreibt nach jeder Lösung ein `PATCH /profiles/:id` mit der vollständigen `solvedStages`-Liste (idempotent, keine Reihenfolgeabhängigkeit). Bei einem Schreibfehler wird die lokale Markierung zurückgerollt und der Dialog zeigt einen Fehlerhinweis.
3. **`localStorage`:** speichert nur noch die ID des aktiven Profils (`sylvester.activeProfile.v1`) sowie die Ton-Präferenz. Beim Start werden Stufen und Profile parallel geladen; existiert die gespeicherte ID nicht mehr, erscheint die Profil-Auswahl.
4. **Profil-UI:** eigene Ansicht vor der Batterie mit Karten (Avatar, Name, Fortschritt), Dialog „Neues Profil" (Name 2–12 Zeichen, Emoji-Avatar aus fester Liste) und Löschen mit Bestätigung. Aktives Profil ist im Header als Chip mit „Profil wechseln" sichtbar.
5. **Fehlerverhalten:** Schlägt das Laden von Stufen oder Profilen fehl, zeigt die Seite die bestehende Fehlermeldung mit Startbefehl und Retry — es gibt keinen `localStorage`-Fallback für Profile oder Fortschritt.
6. **Familienmodus:** Profile werden nacheinander auf einem Gerät genutzt; kein Multiplayer, keine Synchronisation zwischen Geräten.

## Konsequenzen
- Fortschritt ist geräteübergreifend nur über dieselbe `db.json` verfügbar; für ein echtes Familien-Backend wäre später eine echte API/Auth nötig.
- Ein `PATCH` pro Lösung erzeugt mehr Requests als ein einzelner Sammel-PATCH, bleibt aber einfach und idempotent.
- Die Profil-Liste ist ungeschützt (bewusst, wie in der Spec): Wer die Seite öffnet, kann Profile sehen und löschen.
- Das Spiel braucht jetzt zwingend den laufenden `json-server`; das ist die gewünschte Konsequenz aus „kein stiller Fallback".
