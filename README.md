# Grundriss-Planer

Wände, Türen und Möbel planen, in 3D ansehen und durchlaufen. Läuft auf Tablet, Handy und Computer.

- `index.html`: Seite und Planer
- `moebel.js`: 3D-Möbel und Materialien
- `lib/`: three.js r128 und supabase-js
- `sw.js`, `manifest.webmanifest`: Installation auf dem Home-Bildschirm und Offline-Betrieb

Entwurf und Varianten liegen in Supabase (Tabelle `plaene`), nur für freigeschaltete Konten lesbar. Der Schlüssel im Code ist der öffentliche Publishable Key.
