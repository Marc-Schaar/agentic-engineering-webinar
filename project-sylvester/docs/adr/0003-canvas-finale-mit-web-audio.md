# 0003 - Canvas-Finale mit optionalem WebAudio

## Status
Akzeptiert

## Kontext
Die Spec verlangt ein „mitternachts-feierliches" Finale: mehrere Salven, Farbwechsel, Gruß, ca. 8–10 s, Sound optional und standardmäßig aus, `prefers-reduced-motion` respektiert. Zur Wahl standen reines CSS, SVG oder ein Canvas. Außerdem musste der Ton ohne externe Audio-Dateien und ohne Build-Schritt funktionieren.

## Entscheidung
1. Das Finale ist ein fullscreen `<dialog>` mit einem **Canvas 2D** als Hintergrund; die Begrüßung und Bedienelemente liegen als echtes HTML darüber (lesbar, fokussierbar, kontrastreich).
2. Die Animation läuft in **drei Phasen** (Gold → Türkis/Pink → buntes Finale) über `FINALE_DURATION_MS` (Default 9 s). Partikel werden pro Salve erzeugt, verblassen über ihre Lebensdauer und werden nach Ablauf nicht weiter gespawnt.
3. **Sound** entsteht zur Laufzeit über die Web Audio API (Oszillator-Boom plus gefiltertes Rauschen), ist standardmäßig aus und wird pro Gerät in `localStorage` gemerkt. Der AudioContext wird erst beim aktiven Einschalten erzeugt (Browser-Autoplay-Regeln).
4. Bei `prefers-reduced-motion: reduce` wird keine Animation gestartet; das Finale zeigt eine statische, stimmungsvolle Fläche mit demselben Gruß und denselben Aktionen.
5. Das Finale öffnet sich automatisch, sobald die letzte Stufe gelöst und der Quiz-Dialog geschlossen wurde. Über „Finale ansehen" im Header bleibt es erneut aufrufbar.

## Konsequenzen
- Keine Binär-Assets, kein Build-Schritt und volle Kontrolle über Farben und Timing.
- Canvas-Partikel kosten mehr CPU als CSS, sind aber auf 9 s begrenzt und werden beim Schließen sauber gestoppt; Reduced-Motion-Nutzer bekommen gar keinen Animations-Loop.
- Der Ton ist synthetisch und bewusst zurückhaltend; für echte Aufnahmen müsste man später Audio-Dateien ergänzen.
- Ein Fullscreen-Dialog sperrt den Hintergrund-Scroll (`html.no-scroll`), damit das Finale wie eine eigene Bühne wirkt.
