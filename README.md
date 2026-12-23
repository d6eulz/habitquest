# HabitQuest – Projekt J (iPhone-Web-App)

**Version J-23.12.26b** · eigenständiger Zweig, unabhängig vom Hauptprojekt `HabitQuest_Projekt` (Abgabefassung 20.12.26F).

HabitQuest läuft hier **komplett im Browser des iPhones**: Es ist kein Mac und kein Server nötig, die App funktioniert auch offline, und alle Daten bleiben nur auf dem iPhone. Funktionen und Spielregeln entsprechen Version 20.12.26F: Gewohnheiten mit Wenn-dann-Plan, Medikamente mit Zeitfenster ±60 Minuten, Serie mit Joker, Level mit Freischaltung, Medaillen, Punkte, Feier mit Konfetti, Nacht- und heller Modus, Questcoon. Neu in Projekt J ist der **Shop**: Dort lassen sich 25, 50, 100, 200 oder 500 Punkte einlösen, aber nur, wenn genug Punkte da sind. Sonst erscheint eine Fehlermeldung. Nach dem Einlösen kommt eine Glückwunsch-Einblendung mit Konfetti. Einen Testmodus gibt es nicht.

---

## 1. Einmalig veröffentlichen (GitHub Pages)

Das iPhone muss die App einmal über eine https-Adresse laden. GitHub Pages stellt sie kostenlos bereit.

1. Auf **github.com** anmelden oder ein kostenloses Konto anlegen. Passwort und Bestätigung gibst du selbst ein.
2. Oben rechts **+ → New repository**: Name `habitquest`, Sichtbarkeit **Public**, dann **Create repository**.
3. Auf der leeren Seite des Repositorys **uploading an existing file** anklicken. Alle Dateien und Ordner aus `Projekt J` in das Fenster ziehen: `index.html`, `manifest.webmanifest`, `sw.js`, `README.md` und die Ordner `css`, `fonts`, `icons`, `js` und `tests`. Dann unten **Commit changes** anklicken.
4. **Settings → Pages** öffnen. Unter „Build and deployment“ bei **Source** „Deploy from a branch“ wählen, als Branch `main` und den Ordner `/ (root)`, dann **Save**.
5. Nach etwa einer Minute erscheint dort die Adresse, zum Beispiel `https://DEIN-NAME.github.io/habitquest/`.

Im Repository liegt nur der Programmcode. Deine Eingaben werden nie hochgeladen.

## 2. Auf dem iPhone installieren

1. Die Adresse aus Schritt 1.5 in **Safari** öffnen.
2. Auf **Teilen** tippen (Quadrat mit Pfeil) und dann **Zum Home-Bildschirm**. Je nach iOS-Version steht der Eintrag unter **Mehr** (…).
3. Den Schalter **Als Web-App öffnen** eingeschaltet lassen und auf **Hinzufügen** tippen.
4. HabitQuest ab jetzt über das **Questcoon-Symbol** auf dem Home-Bildschirm starten. Die App läuft dann im Vollbild ohne Safari-Leisten und funktioniert auch offline.

## 3. Wichtig zu deinen Daten

- Die Daten liegen **nur in der Home-Bildschirm-App auf diesem iPhone**. Safari im normalen Tab hat einen getrennten Speicher.
- **Wird das Symbol vom Home-Bildschirm gelöscht, sind die Daten weg.** Eine Synchronisation oder Sicherung gibt es nicht.
- Im privaten Safari-Modus kann nichts gespeichert werden. Die App zeigt dann einen Hinweis.
- Es werden keine Wirkstoffe, Dosierungen oder Diagnosen gespeichert. Am besten neutrale Namen wählen, z. B. „Morgentablette“.

## 4. Updates einspielen

1. Die geänderten Dateien wie in Schritt 1.3 erneut hochladen.
2. In `sw.js` die Zeile `const VERSION = "habitquest-j-…"` auf eine neue Kennung ändern. Nur dann lädt das iPhone die neuen Dateien.
3. Die App auf dem iPhone schließen und neu öffnen. Eventuell ist das zweimal nötig.

## 5. Auf dem Mac ausprobieren (optional)

Im Terminal im Ordner `Projekt J`:
```
python3 -m http.server 8000
```
Dann im Browser `http://localhost:8000` öffnen. Beenden mit Strg + C.

**Tests der Spielregeln** (Node.js nötig): `node --test` im Ordner `Projekt J` startet 22 Tests: dieselben Fälle wie die Python-Tests von Version 20.12.26F und dazu die Shop-Regeln.

---

## Dateien

| Datei | Aufgabe |
|---|---|
| `index.html` | Grundgerüst der App: Kopfzeile mit Punkten, Menü, Fußzeile; Einstellungen für den iPhone-Home-Bildschirm |
| `js/logik.js` | Spielregeln (Serie, Joker, Level, Freischaltung, Zeitfenster, Medaillen, Punkte, Einlösen) |
| `js/speicher.js` | Speichern und Laden im iPhone (localStorage); gleiche Datenstruktur wie die Datenbank im Hauptprojekt |
| `js/app.js` | Oberfläche und Abläufe: Ansichten „Heute“, „Neue Gewohnheit“ und „Shop“, Abhaken, Löschen, Einlösen, Feier, Questcoon-Sätze |
| `js/questcoon.js` | Questcoon als SVG-Zeichnung (froh, jubelnd, ruhig) |
| `js/animation.js` | Konfetti und hochzählender Punktestand |
| `css/style.css` | Design (hell und Nachtmodus), dazu Anpassungen für Notch, Home-Leiste und Eingabefelder auf dem iPhone |
| `fonts/` | Schrift Nunito mit Lizenz (SIL Open Font License) |
| `icons/` | App-Symbol für den Home-Bildschirm (180, 192 und 512 Pixel) |
| `manifest.webmanifest` | Name, Symbol und Vollbild-Modus der Web-App |
| `sw.js` | Service Worker: speichert die App-Dateien für den Offline-Start |
| `.nojekyll` | sorgt dafür, dass GitHub Pages die Dateien unverändert ausliefert |
| `tests/logik.test.js` | automatische Tests der Spielregeln |
