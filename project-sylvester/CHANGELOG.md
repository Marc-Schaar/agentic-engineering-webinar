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
- Epic 5: Atmosphäre — synthetische Klänge für Zünden, Blindgänger und Mini-Games; standardmäßig aus, ein Umschalter im Header steuert Spiel und Finale gemeinsam
- Funken-Burst auf der gezündeten Stufe, Rauch/Puls bei Blindgängern und ein einmaliges Aufleuchten gefundener Memory-Paare
- Der Hintergrund wird mit dem Fortschritt wärmer (Himmel, Sterne, Glühen); kurze Übergänge für Dialog, Belohnung und Fortschrittszähler
- Bei reduzierter Bewegung entfallen Partikel und Puls-Animationen, der Fortschritt bleibt farblich sichtbar
- Schlägt das Speichern nach dem Schließen eines Rätsels fehl, meldet die Seite den Fehler sichtbar und setzt die Stufe zurück, statt Fortschritt vorzutäuschen
- Im Speedclick landet der Tastaturfokus direkt auf dem ersten Funken statt auf dem Schalter „Ohne Zeitdruck"
- Epic 6: Zwei Schwierigkeitsmodi „Standard" und „Experte" mit je eigenem Fortschritt; Umschalter im Header, Wahl wird pro Profil gemerkt
- Jede Stufe hat jetzt vier Varianten (zwei Standard, zwei Experte), die pro Durchlauf zufällig gezogen werden — mehr Abwechslung beim Wiederspielen
- Profilkarten zeigen beide Fortschritte; Reset und „Nochmal spielen" betreffen nur den aktiven Modus
- Bestehende Profile mit bisherigem Fortschritt erscheinen automatisch im Standard-Modus, ohne Datenverlust
- Beim Moduswechsel bleibt die Kopfzeile mit Umschalter und Fortschritt im Blick
