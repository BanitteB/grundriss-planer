# Grundriss-Planer

Wände, Türen und Möbel planen, in 3D ansehen und durchlaufen. Läuft auf Tablet, Handy und Computer.

- `index.html`: Seite und Planer
- `moebel.js`: 3D-Möbel und Materialien
- `aussicht.jpg`: Rundblick aus eigenen Fotos, `sommer.jpg` die daraus gemalte Sommerfassung
- `fotos.js`, `modelle/`: Oberflächen und Möbel-Scans von [Poly Haven](https://polyhaven.com), CC0
- `lib/`: three.js r128 und supabase-js
- `sw.js`, `manifest.webmanifest`: Installation auf dem Home-Bildschirm und Offline-Betrieb

Entwürfe (je Person) und Varianten (für alle) liegen in Supabase in `plaene`, frühere Stände in `verlauf`, nur für freigeschaltete Konten lesbar. Der Schlüssel im Code ist der öffentliche Publishable Key.
