# Changelog

## [2026-12-12]

- Speicherfehler sperren den Quiz-Dialog nicht mehr: Antworten lassen sich nach einer fehlgeschlagenen Speicherung erneut absenden; beim Speedclick gibt es dafür „Erneut speichern"
- Wird das Rätsel während des Speicherns geschlossen oder eine andere Stufe geöffnet, landet die Belohnung nicht mehr auf der falschen Stufe
- Ein Profilwechsel in einem anderen Tab schließt ein offenes Rätsel, damit Antworten nicht beim falschen Profil gespeichert werden
- Epic 1: 12-stufige Feuerwerksbatterie mit sequenzieller Zündung hinzugefügt
- Multiple-Choice-Rätsel mit Blindgänger-Feedback und Belohnung je Stufe
- Fortschritt wird lokal gespeichert, übersteht einen Reload und lässt sich zurücksetzen
- Stufendaten werden aus `backend/db.json` über json-server geladen (Startanleitung in README)
- Epic 2: Drei Aufgabenformate im Spiel — Multiple Choice, Texteingabe und Speedclick mit Tastaturbedienung und Schalter „Ohne Zeitdruck"
- Mitternachts-Finale nach der letzten Stufe: dreiphasiges Feuerwerk mit Gruß, optionalem Ton (standardmäßig aus) und ruhiger Variante bei reduzierter Bewegung
- Datums-Logik hinter `COUNTDOWN_ENABLED`: außerhalb von 31.12./1.1. ist die Batterie verriegelt und zeigt einen Hinweis
- Fortschritt wird zwischen offenen Tabs abgeglichen; das Finale lässt sich über „Finale ansehen" erneut starten
- Epic 3: Profil-Auswahl mit Emoji-Avatar und eigenem Fortschritt pro Profil; Profile lassen sich anlegen, wechseln und mit Bestätigung löschen
- Fortschritt liegt jetzt in `backend/db.json` statt im Browser; ohne Datenserver erscheint die bekannte Fehlermeldung mit Retry, kein stiller Fallback
- „Fortschritt zurücksetzen" und „Nochmal spielen" betreffen nur das aktive Profil
- Epic 4: Memory-Stufe mit sechs Sylvester-Paaren (Stufe 9) — Karten per Tastatur oder Klick aufdecken, Fehlpaarungen drehen sich nach kurzer Zeit um
- Lunten-Timing-Stufe (Stufe 10): Funke läuft zur goldenen Marke, „Zünden" im richtigen Moment; zu früh oder zu spät ergibt einen Blindgänger mit erneutem Versuch
- Das Lunten-Timing hat den Schalter „Ohne Zeitdruck"; bei reduzierter Bewegung startet es direkt im statischen Modus. Memory braucht keinen Schalter, weil es kein Zeitlimit hat
