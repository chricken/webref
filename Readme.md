# Readme — JS-Ref (phpref)

Anwender-Anleitung für die JavaScript-Referenz-Website. Die Anwendung besteht aus einem
kleinen Node-Server, einem öffentlichen Frontend (die Referenz) und einem Editor (`/be`),
mit dem Seiten und Inhalte gepflegt werden. Gespeichert wird alles in JSON-Dateien unter
`public/data/` — es wird keine Datenbank benötigt.

---

## 1. Voraussetzungen

- **Node.js** (beliebige aktuelle LTS-Version) — prüfen mit `node -v`
- Ein moderner Browser (Chrome, Edge, Firefox)
- Optional: Git, um das Projekt zu klonen

## 2. Installation

```bash
cd phpref
npm install
```

Installiert die drei Abhängigkeiten aus `package.json`: `express`, `formidable`, `better-opn`.

## 3. Anwendung starten

```bash
node server.js
```

Der Server läuft danach auf **Port 8910** und öffnet automatisch zwei Browser-Tabs:

| URL | Zweck |
|---|---|
| `http://localhost:8910/` | Frontend — die Referenz (Startseite: Home, ID `123`) |
| `http://localhost:8910/be` | Editor — Seitenbaum und Inhalte bearbeiten |

> **Hinweis zu `start.bat` / `npm start`:** Die `start.bat` ruft `npm start` auf, in
> `package.json` ist aber kein `start`-Script definiert. `npm start` endet daher mit
> „Missing script: start". Direkt `node server.js` starten, oder in `package.json`
> ergänzen: `"scripts": { "start": "node server.js" }`.

Server beenden: `Strg + C` im Terminal.

## 4. Frontend bedienen (die Referenz)

- **Navigation:** Linke Sidebar zeigt den Seitenbaum. Auf das Plus-Symbol klicken, um
  Unterseiten auf-/zuklappen. Ein Klick auf einen Titel lädt die Seite.
- **URL:** Die Adresszeile enthält die Seiten-ID, z. B. `http://localhost:8910/?id=123`.
  Seite direkt aufrufen oder Link kopieren/teilen.
- **Suche:** Suchfeld oben in der Sidebar. Durchsucht den Volltext **aller** Seiten und
  zeigt Treffer mit Fundstellenanzahl. Klick auf einen Treffer lädt die Seite.
- **„Letzte Änderungen":** Auf der Startseite (Home) werden Seiten aufgelistet, die in den
  letzten 14 Tagen bearbeitet wurden.
- **Inhaltsnavigation:** Rechte/rechte Spalte (Subnav) listet alle Überschriften der
  aktuellen Seite als Sprungmarken.
- **Code-Blöcke:** Blauer Kasten mit „Kopieren"-Button (legt den Code in die Zwischenablage).
- **Bilder:** Klick auf „Bild vergrößern" öffnet ein Modal; schließen mit `Esc`, Klick auf
  den Hintergrund oder das ✕.

## 5. Editor bedienen (`/be`)

Der Editor ist zweigeteilt: links (`aside`) der **Seitenbaum**, rechts (`main`) der
**Inhalt** der gewählten Seite.

### 5.1 Seiten verwalten (linke Spalte)

Jeder Eintrag im Baum hat Buttons:

| Button | Bedeutung |
|---|---|
| ⯈ (Pfeil) | Details ein-/ausklappen (Titel, ID, Datum, Sichtbarkeit) |
| 🖫 | Seitenbaum speichern |
| ⇗ / ⇘ / ⇒ | Neue Seite **oberhalb** / **unterhalb** / **als Kind** dieser Seite anlegen |
| ✖ | Seite löschen (mit Sicherheitsabfrage — nicht rückgängig zu machen!) |
| ✂ + ⇗ / ⇘ / ⇒ | Seite **ausschneiden** und an anderer Stelle **einfügen** (verschieben) |

Im Detailbereich:
- **Titel** direkt im Eingabefeld ändern (wird beim Verlassen automatisch gespeichert).
- **Is Visible?** — Checkbox, ob die Seite im Frontend in der Navigation erscheint.
- **Zeige Inhalt von:** ID einer anderen Seite eintragen — diese Seite zeigt dann deren
  Inhalt an ( praktisch für Querverweise), ohne eigenen Inhalt zu haben.

> Die zuletzt geöffnete Seite wird im Browser gespeichert (`localStorage`) und beim
> nächsten Öffnen des Editors automatisch wieder geladen.

### 5.2 Inhalte bearbeiten (rechte Spalte)

Zwischen den Blöcken befinden sich grüne **„+"-Buttons**, um neue Blöcke einzufügen:
`+ Header` (h2), `+ Subheader` (h3), `+ Text`, `+ Code`, `+ Terminal`, `+ Links`, `+ Bild`.

- Jeder Block hat sein eigenes Eingabefeld und wird sofort in `public/data/pages/<id>.json`
  gespeichert (beim Speichern der Seite).
- **Bild-Upload:** Button „+ Bild" → Datei auswählen → wird nach
  `public/assets/img/uploads/` hochgeladen, der Dateiname wird im Block gespeichert.
- Blöcke lassen sich über eigene Buttons löschen/verschieben (je nach Implementierung
  im Block-Footer).

### 5.3 Content-Typen im Überblick

| Typ | Darstellung im Frontend |
|---|---|
| header | Große Überschrift (h2) + Subnav-Eintrag |
| subheader | Überschrift (h3) + Subnav-Eintrag |
| paragraph | Fließtext, HTML-Tags erlaubt |
| code | Code-Block (Monospace) mit Kopier-Button |
| terminal | Konsolen-/Terminal-Ausgabe |
| links | Liste von Links (Titel + URL) |
| image | Bild aus `uploads/` mit Vergrößerungs-Modal + optionalem Untertext |
| hint | Hinweis-Box mit „!"-Icon |
| funfact | Fun-Fact-Box |

## 6. Datenablage (wo was gespeichert wird)

```
public/data/
├── pages.json          alle Seiten als flache Liste; Baum über das Feld "parent"
└── pages/<id>.json     Inhalt einer Seite: { "content": [ ...Blöcke... ] }
public/assets/img/uploads/   hochgeladene Bilder
```

**Seiten-Eintrag in `pages.json`:**

```json
{
  "id": "hf8li0aggqw",
  "title": "Legal",
  "overview": "",
  "crDate": 1693906715354,
  "chDate": 1693906722676,
  "author": "",
  "parent": false,
  "visible": true,
  "moveMe": false,
  "hasChildren": false
}
```

- `parent: false` = Oberste Ebene; sonst die ID der Elternseite.
- `visible: false` = Seite erscheint nicht in der Frontend-Navigation.
- `showContentOf` (optional) = ID einer Seite, deren Inhalt angezeigt wird.

**Inhalts-Block in `pages/<id>.json`:**

```json
{
  "type": "code",
  "text": "console.log('Hallo');",
  "crDate": 1683203099843,
  "chDate": 1684228230103
}
```

Zum Sichern einfach den Ordner `public/data/` und `public/assets/img/uploads/` kopieren
(oder die vorhandenen `data.zip` / `public.zip` als Vorlage nutzen).

## 7. Server-API (für eigene Skripte)

Alle Endpunkte erwarten `POST` mit JSON-Body (`content-type: application/json`):

| Route | Body | Antwort |
|---|---|---|
| `POST /savePages` | kompletter Seitenbaum (`{"pages": [...]}`) | `{status: "ok"}` |
| `POST /createPageFile` | `{ "id": "<id>" }` | legt leere Seite an |
| `POST /getSinglePage` | `{ "id": "<id>" }` | `{status, payload: {content: [...]}}` |
| `POST /savePageFile` | `{ "id": "<id>", "payload": {...} }` | `{status: "ok"}` |
| `POST /uploadImg` | `multipart/form-data`, Feldname `upload` | `{status: "ok", filename: "..."}` |

Beispiel:

```bash
curl -X POST http://localhost:8910/getSinglePage \
  -H "content-type: application/json" \
  -d '{"id":"123"}'
```

## 8. React-App (Experiment, optional)

Unter `public/react/` liegt eine separate Vite-App (React 19 + Zustand), die dieselben
JSON-Daten rendert. Sie ist eigenständig und wird **nicht** vom Hauptserver gebaut:

```bash
cd public/react
npm install
npm run dev      # Entwicklungsserver (eigener Port, siehe Terminalausgabe)
npm run build    # Produktions-Build nach public/react/dist
```

## 9. Troubleshooting

| Problem | Ursache / Lösung |
|---|---|
| `npm start` → „Missing script: start" | In `package.json` fehlt das `start`-Script. Lösung: `node server.js` direkt starten oder Script ergänzen (siehe Kap. 3). |
| Port 8910 belegt → Server startet nicht | Eine andere Instanz läuft noch, oder ein anderer Dienst nutzt den Port. Prozess beenden oder Port in `server.js` ändern (`const port = 8910`). |
| Seite lädt nicht / 404 bei `?id=...` | Zur ID existiert keine Datei in `public/data/pages/`. IDs in `pages.json` und Dateinamen müssen übereinstimmen. |
| Änderungen im Editor erscheinen nicht im Frontend | Seite im Frontend neu laden (Browser-Cache); Editor speichern (🖫 bzw. Seite speichern). |
| Bild-Upload schlägt fehl | Ordner `public/assets/img/uploads/` muss existieren und beschreibbar sein. |
| Suche findet nichts | Die Suche lädt alle Seiten-JSONs beim Start; bei sehr vielen Seiten dauert das kurz. Konsole auf Fehler prüfen (`F12`). |
| `EADDRINUSE` | Siehe „Port belegt“. |

## 10. Projektstruktur (Kurzüberblick)

```
phpref/
├── server.js            Express-Server (Port 8910, API + statische Dateien)
├── start.bat            Windows-Start (ruft npm start auf — siehe Kap. 3)
├── package.json         Abhängigkeiten (express, formidable, better-opn)
├── description.md       Technische Projektbeschreibung (Architektur, Datenmodell)
├── public/
│   ├── index.html       Frontend
│   ├── assets/          CSS, JS-Module, Fonts, Bilder (uploads/)
│   ├── be/              Editor (index.html + assets/js)
│   ├── react/           React/Vite-Experiment (eigenes npm-Projekt)
│   └── data/            pages.json + pages/<id>.json (alle Inhalte)
```
