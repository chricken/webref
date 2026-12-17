# Webref — Projektbeschreibung

Eine persönliche **Web-Referenz** (Fokus PHP). Sie dient als Nachschlagewerk
und stellt den gesamten Inhalt als navigierbaren Seitenbaum dar. Inhalte werden
nicht in einer Datenbank, sondern in **JSON-Dateien auf dem Dateisystem** gespeichert
und über einen kleinen Node-Server gepflegt.

Vorgänger war die JavaScript-Referenz **jsref** (online: http://jsreferenz.de) —
der JS-Datenbestand (`public/data_js`) wurde inzwischen entfernt; das JS-Original
ist online und in der Git-Historie erreichbar. Reste der JS-Referenz sind als
unsichtbare Abschnitte (HTML, CSS) im Baum erhalten.

## Technologie-Stack

| Ebene | Technologie |
|---|---|
| Server | Node.js + Express 4 (`server.js`, Port **8910**) |
| Frontend | Vanilla JS (ES-Module), kein Build-Step |
| Editor (Backend) | Vanilla JS (ES-Module) unter `public/be/` |
| Markdown-Rendering | marked (ESM) unter `public/assets/js/libraries/` |
| Datei-Upload | formidable 2 |
| Browser öffnen | better-opn |
| Datenspeicher | JSON-Dateien (`public/data/`) |

Abhängigkeiten siehe `package.json` (nur `express`, `formidable`, `better-opn`).
Start: `npm start` bzw. `start.bat` → startet `server.js`, öffnet automatisch
`http://localhost:8910/be` (Editor) und `http://localhost:8910/` (Frontend).

## Projektstruktur

```
phpref/
├── server.js                  Express-Server (API + statische Auslieferung)
├── start.bat                  "npm start"
├── package.json
├── PHP Developer.pdf          Lehrplan des Kurses (8 Wochen)
├── description.md             Diese Datei
├── Readme.md                  Projekt-README
├── MEMORY.md                  Projekt-Erkenntnisse & Regeln (Escaping, Glossar-Abgleich, Stil, Farben)
├── AGENTS.md                  Projekt-Hinweise für Agenten
├── public/
│   ├── AGENTS.md              Hinweis für Agenten im public-Verzeichnis
│   ├── index.html             Frontend-Einstieg (nav / subnav / main / footer)
│   ├── favicon.ico/.png/.psd  Favicons
│   ├── assets/
│   │   ├── css/               styles.css, main.css, nav.css — Farbschema: Erd-Töne (Orange/Beige/Rot)
│   │   ├── js/                index.js, components.js, dom.js, ajax.js, helpers.js, settings.js
│   │   │   └── libraries/     marked.esm.js (Markdown-Rendering)
│   │   ├── fonts/             Acre, Hack, Luxi-Mono (Webfonts + Lizenzen)
│   │   └── img/               Bilder + uploads/ (Upload-Ziel)
│   ├── be/                    Backend-Editor „PHP-Ref Backend" (eigenes CSS-Schema)
│   │   ├── index.html
│   │   ├── favicon_be.ico
│   │   └── assets/
│   │       ├── css/           aside.css, main.css, styles.css
│   │       └── js/            be.js, ajax.js, settings.js, components/{pages.js, content.js, clipboard.js}
│   ├── data/                  Referenz-Daten (Datenspeicher)
│   │   ├── pages.json         Seitenbaum-Metadaten (662 Seiten, 94 davon unsichtbar)
│   │   └── pages/<id>.json    Inhalt pro Seite (805 Dateien inkl. Kopien, 5.117 Content-Blöcke)
│   └── data - Kopie/          Backup des Datenbestands (Kopie von data/)
└── .idea/                     IntelliJ-Projektdateien
```

## Server-API (`server.js`)

| Route | Funktion |
|---|---|
| `GET /*` | Statische Dateien aus `public/` (mit `extensions: ['html']`) |
| `POST /savePages` | Speichert den kompletten Seitenbaum nach `public/data/pages.json` |
| `POST /createPageFile` | Legt `public/data/pages/<id>.json` mit `{content: []}` an |
| `POST /getSinglePage` | Liefert den Inhalt einer Seite (`{id}`) zurück |
| `POST /savePageFile` | Speichert den Inhalt einer Seite (`{id, payload}`) |
| `POST /uploadImg` | Bild-Upload via formidable nach `public/assets/img/uploads` |

## Datenmodell

**`pages.json`** — `{"pages": [...]}`; Baumstruktur über `parent`-Verweis (Root: `parent: false`):
`{ id, title, overview, crDate, chDate, author, parent, visible, moveMe, hasChildren }`.
IDs sind 10-stellige Zufallsstrings (base36, z. B. `123`, `sx5n8fpzuo`); Kinder stehen direkt
nach dem Eltern-Eintrag im Array. Es gibt genau einen Root: **Home** (`id: "123"`).

**`pages/<id>.json`** — `{"content": [ { type, crDate, chDate, text, ... } ]}`.

Content-Typen (über alle Seiten, 5.117 Blöcke):

| Typ | Anzahl | Beschreibung |
|---|---|---|
| paragraph | 2.222 | Fließtext (HTML-Tags wie `<b>`/`<code>` erlaubt, Zeilenumbrüche als `\n`) |
| code | 1.401 | Code-Block mit Kopier-Button (`<` als `&lt;` gespeichert) |
| subheader | 1.108 | Zwischenüberschrift (h3) |
| links | 118 | Linkliste |
| terminal | 110 | Terminal-/Konsolenbefehle |
| image | 93 | Bild |
| hint | 46 | Hinweis-Box |
| header | 12 | Hauptüberschrift (h2) |
| funfact | 6 | Fun-Fact-Box |
| cards | 1 | Karten-Ansicht |

**Escaping-Regel** (Blöcke werden per innerHTML gerendert): In `code`/`terminal` muss `<` als
`&lt;` gespeichert sein (der Kopier-Button wandelt zurück); in `paragraph`/`hint` sind HTML-Tags
erlaubt, literale `<`/`>` müssen `&lt;`/`&gt;` sein, vorhandene Entities nicht doppelt escapen.

## Frontend (`public/`)

- **Navigation:** rekursiver Seitenbaum als einklappbare Sidebar (250 px, fixed),
  aktiver Link hervorgehoben (Erd-Ton `#c2410c`), Eltern aufgeklappt.
- **Routing:** clientseitig per `history.pushState` mit `?id=<pageID>`; Startseite ist `123` (Home).
- **Suche:** Volltextsuche über alle Seiteninhalte (lädt alle Page-JSONs beim Start).
- **Subnav:** Sprungmarken zu allen Headern/Subheadern der aktuellen Seite.
- **Komponenten** (`components.js`): Rendern je Content-Typ; Code-Blöcke mit Kopier-Button,
  Zeitstempel (Created / Last Changed) pro Block.
- **Farbschema:** Erd-Töne — Akzent Orange-Rot `#c2410c`, h2-Balken `#7c2d12`, Beige-Flächen
  (`#faf6ef` body, `#f3ede3` Container, `#eed7b7` funfact, `#f2ddc0` hint, `#f5efe4` subnav).

## Backend-Editor (`public/be/`)

Rich-Client zum Pflegen der Referenz („PHP-Ref Backend"), erreichbar unter `/be`
(eigenes, nicht umgestelltes CSS-Schema):

- **Seitenbaum bearbeiten:** Seite anlegen (oberhalb/unterhalb/verschachtelt), löschen, verschieben
  (cut & paste), Titel ändern, Sichtbarkeit umschalten.
- **Inhalte bearbeiten:** Blöcke hinzufügen/bearbeiten/speichern (alle Content-Typen inkl. Bild-Upload).
- **Persistenz:** über die POST-Endpunkte des Servers; zuletzt geöffnete Seite in `localStorage`.

## Inhaltsübersicht (662 Seiten)

Der Baum hat einen Root (**Home [123]**) mit sechs obersten Gruppen — HTML und CSS
sind unsichtbar (übernommen aus der jsref-Vorgeschichte), der Fokus liegt auf PHP:

```
Home [123]
├── HTML [unsichtbar]      (Legacy-Abschnitt der JS-Referenz)
├── CSS [unsichtbar]       (Legacy-Abschnitt der JS-Referenz)
├── JS                     ECMA-Script, Geschichte, Alternativen, Stärken/Schwächen, Einbindung,
│                          Ein-/Ausgabe, Datenstrukturen, Programmablauf, DOM, strukturierte Daten,
│                          Lokal speichern, Canvas, SVG, Ajax (HTTP), NodeJS, Bibliotheken,
│                          React, Vue, Design Patterns, Typescript, JSDoc, AI, Automation u. a.
├── PHP                    Grundlagen, Variablen & Konstanten, Kontrollstrukturen, Datenübertragung,
│                          Sessions, Dateien importieren, Datenbanken, Composer, Laravel, Dateisystem,
│                          Redis, Microservices, Fehlerbehandlung, Testing, Sicherheit [unsichtbar],
│                          Struktur, Cheat-Sheet
├── Anhang                 Dateitypen, GIT, Browsersteuerung, Glossar, Editoren,
│                          KI im beruflichen Umfeld, Projektplanung & -umsetzung, Docker, .htaccess
└── Legal                  Impressum, Datenschutz
```

Der PHP-Teil deckt den Lehrplan `PHP Developer.pdf` (8 Wochen) ab — u. a. Grundlagen,
Kontrollstrukturen, Datenbanken (SQL/PDO), Composer, Laravel, Fehlerbehandlung,
Testing und Sicherheit.

## Besonderheiten / Regeln (siehe auch MEMORY.md)

- Reines dateibasiertes JSON-„CMS“, kein Datenbank-Server; Backup als `public/data - Kopie/`.
- **Glossar-Abgleich:** Neue Begriffe in neuen Artikeln immer prüfen, ob sie im Glossar
  (Anhang → Glossar) stehen — ggf. nachtragen.
- **Stil:** beschreibende Texte ausführlich, mit `\n`-Zeilen (kurze Zeilen), Aufzählungen, Querverweisen.
- **Farbschema:** Erd-Töne (Orange/Beige/Rot) in `public/assets/css/`; Editor `public/be/` bewusst nicht umgestellt.
- `public/data_js` (JS-Original) und das React-Experiment `public/react/` wurden entfernt.
- `.gitignore` schließt `node_modules` und `.idea` aus.
