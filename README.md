# 📺 TV Games – Wohnzimmer Spieleabend (Fire TV + Smartphone)

Eine Web-Spieleplattform für deinen **Fire TV Stick 4K (Amazon Silk Browser)** – gesteuert über Smartphones per QR-Code und Echtzeit-WebSockets (**Cloudflare Workers + Durable Objects**).

## Enthalten

1. **🎨 Montagsmaler** (2–10 Spieler)
   - Zeichnen direkt per Touch auf dem Handy – jeder Strich erscheint live auf dem TV.
   - Kuratierter deutscher Wortpool (Leicht / Mittel / Knifflig), automatische Buchstaben-Tipps, „Fast dran!“-Erkennung und Punktestand.
2. **🐺 Werwolf** (3–12 Spieler, automatischer TV-Moderator)
   - Der TV führt automatisch durch Nacht & Tag (inkl. optionaler deutscher Sprachausgabe).
   - Geheime Rollen auf dem Handy (Werwolf, Seherin, Hexe, Amor, Jäger, Dorfbewohner) mit Tipp-zum-Aufdecken-Schutz.
3. **🥂 Herz & Funke – Paar-Monopoly** (2 Spieler)
   - 20-Felder-Brettspiel im Monopoly-Stil für Paare mit **3 wählbaren Modi**:
     - **Modus 1:** ✨ Spielerisch & Locker
     - **Modus 2:** 🌹 Romantisch & Tiefgründig
     - **Modus 3:** 🕯️ Sinnlich & Prickelnd (geschmackvoll)
   - Date-Felder beanspruchen & verzaubern, „Funken zahlen ODER Aufgabe annehmen“, Funken-Karten, Herzensfragen, synchronisierte Timer und einlösbare Wunsch-Gutscheine.

## Lokal testen

```bash
npm install
npm run build
npm run dev:worker
```

Danach im Browser öffnen:
- **TV-Ansicht:** `http://127.0.0.1:8787/`
- **Handy-Ansicht:** `http://127.0.0.1:8787/join` (oder QR-Code scannen)

## Auf Cloudflare Workers über GitHub deployen (Free Plan kompatibel!)

Dieses Projekt nutzt SQLite-gestützte Durable Objects (`new_sqlite_classes`), die im **Cloudflare Workers Free Plan** enthalten sind.

1. Projekt zu GitHub pushen:
   ```bash
   git push -u origin main
   ```
2. Im **Cloudflare Dashboard** → **Workers & Pages** → **Create** → **Import a repository** (`Jonas-Alker/Tv-games`).
3. Build-Einstellungen prüfen:
   - **Build command:** `npm run build`
   - **Deploy command:** `npx wrangler deploy`
4. Nach dem Deploy erhältst du eine feste URL (z. B. `https://tv-games.<dein-account>.workers.dev`).
5. Diese URL einfach im **Amazon Silk Browser** auf deinem Fire TV Stick öffnen (am besten als Lesezeichen speichern!), QR-Code mit dem Handy scannen und losspielen!
