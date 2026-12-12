# Changelog

## [2026-12-12]

- Epic 1: 12-stufige Feuerwerksbatterie mit sequenzieller Zündung hinzugefügt
- Multiple-Choice-Rätsel mit Blindgänger-Feedback und Belohnung je Stufe
- Fortschritt wird lokal gespeichert, übersteht einen Reload und lässt sich zurücksetzen
- Stufendaten werden aus `backend/db.json` über json-server geladen (Startanleitung in README)
- Epic 2: Drei Aufgabenformate im Spiel — Multiple Choice, Texteingabe und Speedclick mit Tastaturbedienung und Schalter „Ohne Zeitdruck"
- Mitternachts-Finale nach der letzten Stufe: dreiphasiges Feuerwerk mit Gruß, optionalem Ton (standardmäßig aus) und ruhiger Variante bei reduzierter Bewegung
- Datums-Logik hinter `COUNTDOWN_ENABLED`: außerhalb von 31.12./1.1. ist die Batterie verriegelt und zeigt einen Hinweis
- Fortschritt wird zwischen offenen Tabs abgeglichen; das Finale lässt sich über „Finale ansehen" erneut starten
