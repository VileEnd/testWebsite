# Feinkost Höhn – Website

Website für **Feinkost Höhn**, Voltastraße 48, 90459 Nürnberg.
Statische Seite (HTML/CSS/JS, kein Build nötig) mit News als Markdown-Dateien,
automatischer Pipeline über GitHub Actions und einer Admin-Seite zur Pflege.

```
├── index.html              ← die Website (eine Seite, alle Sektionen)
├── css/style.css           ← Design
├── js/main.js              ← News-Anzeige + Sprachumschalter
├── i18n/de.json, en.json   ← alle Texte (Deutsch / Englisch)
├── content/news/           ← ★ News-Beiträge als Markdown
│   ├── index.json          ← wird automatisch erzeugt – nicht von Hand pflegen
│   └── 2026-06-10-….md
├── admin/index.html        ← ★ Verwaltungsseite für neue Beiträge
├── scripts/build-news.js   ← erzeugt index.json aus den Markdown-Dateien
└── .github/workflows/news-index.yml ← die Pipeline (läuft automatisch)
```

---

## 1 · Veröffentlichen auf GitHub Pages

1. Neues Repository auf [github.com](https://github.com) anlegen (z. B. `website`),
   alle Dateien dieses Ordners hochladen bzw. pushen. Der Branch muss `main` heißen.
2. Im Repository: **Settings → Pages → Source: „Deploy from a branch"**,
   Branch `main`, Ordner `/ (root)` auswählen, speichern.
3. Nach ein bis zwei Minuten ist die Seite unter
   `https://<benutzername>.github.io/<repo>/` erreichbar.
4. *(Optional)* Eigene Domain (z. B. `feinkost-hoehn.de`) unter
   **Settings → Pages → Custom domain** eintragen und beim Domain-Anbieter
   einen CNAME-Eintrag auf `<benutzername>.github.io` setzen.

> Die Seite funktioniert genauso auf jedem normalen Webspace: einfach alle
> Dateien per FTP hochladen. Nur die automatische Index-Pipeline ist dann
> nicht aktiv – in dem Fall nach jedem neuen Beitrag einmal
> `node scripts/build-news.js` lokal ausführen und `index.json` mit hochladen.

## 2 · So funktioniert die News-Pipeline

1. Ein Beitrag ist eine **Markdown-Datei** in `content/news/`,
   z. B. `2026-06-10-erdbeeren-aus-franken.md`.
2. Sobald eine Datei dazukommt, geändert oder gelöscht wird (egal ob über die
   Admin-Seite oder direkt auf GitHub), startet automatisch die GitHub Action
   `News-Index aktualisieren`. Sie erzeugt `content/news/index.json` neu.
3. GitHub Pages stellt die Seite danach automatisch neu bereit.
   **Vom Speichern bis zur sichtbaren Änderung: ca. 1–2 Minuten.**

### Aufbau eines Beitrags

```markdown
---
title: Erdbeeren aus Franken sind da!
title_en: Franconian strawberries have arrived!   ← optional
date: 2026-06-10
tag: Frisch im Laden                              ← optional
---
Hier steht der deutsche Text. **Fett**, *kursiv* und

- Aufzählungen

funktionieren wie gewohnt in Markdown.

<!-- en -->
Optional: hier der englische Text. Fehlt er, wird auf der
englischen Seite einfach der deutsche Text angezeigt.
```

Dateiname am besten immer `JJJJ-MM-TT-kurzer-titel.md` – die Admin-Seite
macht das automatisch richtig.

## 3 · Die Admin-Seite (für Ursula 🙂)

Aufruf: `https://<eure-seite>/admin/` – die Seite ist bewusst simpel:
ein Formular, ein Knopf „Beitrag veröffentlichen", fertig.

### Einmalige Einrichtung: Zugriffsschlüssel erstellen

Die Admin-Seite speichert Beiträge direkt im GitHub-Repository. Dafür braucht
sie einen **Fine-grained Personal Access Token**:

1. Auf GitHub einloggen → Profilbild → **Settings**
   → **Developer settings** → **Personal access tokens** → **Fine-grained tokens**
   → **Generate new token**.
2. Einstellungen:
   - **Token name:** z. B. „Website Admin"
   - **Expiration:** z. B. 1 Jahr (rechtzeitig erneuern!)
   - **Repository access:** „Only select repositories" → das Website-Repo wählen
   - **Permissions → Repository permissions → Contents: Read and write**
     (sonst nichts!)
3. Token erzeugen, den Wert (`github_pat_…`) kopieren und auf der Admin-Seite
   bei „Verbinden" eintragen. Der Browser merkt sich die Daten lokal –
   am Laden-Rechner also nur einmal nötig.

> **Sicherheit:** Der Schlüssel kann *nur* Dateien in diesem einen Repository
> ändern. Trotzdem: nicht weitergeben, und auf fremden Rechnern nach der
> Nutzung „Zugangsdaten vergessen" klicken.

### Beiträge schreiben, ändern, löschen

- **Neu:** Überschrift, Datum, Text eintragen → „Beitrag veröffentlichen".
- **Bearbeiten / Löschen:** unten in der Liste „Bestehende Beiträge".
- **Vorschau:** zeigt, wie der Text formatiert aussehen wird.
- Englische Fassung ist optional und kann jederzeit ergänzt werden.

## 4 · Texte der Website ändern (Über uns, Sortiment, …)

Alle festen Texte stehen gesammelt in `i18n/de.json` (und `i18n/en.json` für
Englisch). Datei direkt auf GitHub im Browser bearbeiten („Stift"-Symbol),
speichern – fertig. Öffnungszeiten stehen zusätzlich als Zahlen in
`index.html` (Hero-Kärtchen) – bei Änderungen beide Stellen prüfen.

## 5 · Lokal testen

```bash
# im Projektordner – irgendeinen kleinen Webserver starten, z. B.:
python3 -m http.server 8000
# dann http://localhost:8000 öffnen
```

(Direktes Öffnen der `index.html` per Doppelklick funktioniert nicht ganz,
weil der Browser dann die News-Dateien nicht nachladen darf.)

## 6 · Offene Punkte / bewusste Entscheidungen

- **Google-Eintrag prüfen:** Der Google-Maps-Eintrag des Ladens zeigt derzeit
  andere Öffnungszeiten als die Website (z. B. Sa 8–14 statt 9–12:30). Den
  Eintrag über das Google-Unternehmensprofil aktualisieren, damit beide
  Quellen übereinstimmen.
- **Gründungsjahr:** Auf der Seite steht überall die belegte Angabe
  „Familienbetrieb in dritter Generation **seit 1934**". Falls sich „seit 1900"
  durch Familienunterlagen belegen lässt, die Stellen in `i18n/*.json`
  (Suche nach „1934") und in `index.html` anpassen.
- **Formulierung:** „**Einer der letzten** Tante-Emma-Läden Nürnbergs" statt
  „einer von zwei" – die exakte Zahl ist nicht belegbar.
- **E-Mail-Adresse:** Es gibt bislang keine – sobald vorhanden, im
  Kontakt-Bereich (`index.html`) ergänzen.
- **Fotos:** Aktuell nur das Logo. Echte Fotos vom Laden (Markise, Theke,
  Preisschilder!) würden die Seite deutlich aufwerten – einfach in `assets/`
  legen und in `index.html` einbinden.
