# phpref — Projektbeschreibung

Eine persönliche **PHP-Referenz-Website**, entstanden im Zuge eines PHP-Kurses
(„PHP Developer“, Lehrplan siehe `PHP Developer.pdf`). Sie dient als Nachschlagewerk
und stellt den gesamten Kursinhalt als navigierbaren Seitenbaum dar. Inhalte werden
nicht in einer Datenbank, sondern in **JSON-Dateien auf dem Dateisystem** gespeichert
und über einen kleinen Node-Server gepflegt.

Vorgänger war die JavaScript-Referenz **jsref** (online: http://jsreferenz.de) —
der JS-Datenbestand (`public/data_js`) wurde inzwischen entfernt; das JS-Original
ist online und in der Git-Historie erreichbar.

## Technologie-Stack

| Ebene | Technologie |
|---|---|
| Server | Node.js + Express 4 (`server.js`, Port **8910**) |
| Frontend | Vanilla JS (ES-Module), kein Build-Step |
| Editor (Backend) | Vanilla JS (ES-Module) unter `public/be/` |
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
├── PHP Developer.pdf          Lehrplan des Kurses (8 Wochen), alle Themen in der Referenz abgedeckt
├── description.md             Diese Datei
├── MEMORY.md                  Projekt-Erkenntnisse & Regeln (Escaping, Glossar-Abgleich, Stil, Farben)
├── public/
│   ├── index.html             Frontend-Einstieg (nav / subnav / main / footer)
│   ├── assets/
│   │   ├── css/               styles.css, main.css, nav.css — Farbschema: Erd-Töne (Orange/Beige/Rot)
│   │   ├── js/                index.js, components.js, dom.js, ajax.js, helpers.js, settings.js
│   │   ├── fonts/             Acre, Hack (Webfonts + Lizenzen)
│   │   └── img/               Bilder + uploads/
│   ├── be/                    Backend-Editor ("JS-Ref Backend", eigenes CSS-Schema)
│   │   ├── index.html
│   │   └── assets/{css,js}/   be.js, ajax.js, settings.js, components/{pages.js, content.js}
│   ├── data/                  PHP-Referenz (Datenspeicher)
│   │   ├── pages.json         Seitenbaum-Metadaten (84 Seiten)
│   │   └── pages/<id>.json    Inhalt pro Seite (84 Dateien, 344 Content-Blöcke)
│   └── data.zip               Backup des Datenbestands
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
nach dem Eltern-Eintrag im Array.

**`pages/<id>.json`** — `{"content": [ { type, crDate, chDate, text, ... } ]}`.

Content-Typen (über alle 84 Seiten, 344 Blöcke):

| Typ | Anzahl | Beschreibung |
|---|---|---|
| paragraph | 131 | Fließtext (HTML-Tags wie `<b>`/`<code>` erlaubt, Zeilenumbrüche als `\n`) |
| hint | 42 | Hinweis-Box |
| subheader | 57 | Zwischenüberschrift (h3) |
| code | 90 | Code-Block mit Kopier-Button (`<` als `&lt;` gespeichert) |
| terminal | 10 | Terminal-/Konsolenbefehle |
| links | 10 | Linkliste |
| header | 2 | Hauptüberschrift (h2) |
| funfact | 2 | Fun-Fact-Box |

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

Rich-Client zum Pflegen der Referenz, erreichbar unter `/be` (eigenes, nicht umgestelltes CSS-Schema):

- **Seitenbaum bearbeiten:** Seite anlegen (oberhalb/unterhalb/verschachtelt), löschen, verschieben
  (cut & paste), Titel ändern, Sichtbarkeit umschalten.
- **Inhalte bearbeiten:** Blöcke hinzufügen/bearbeiten/speichern (alle Content-Typen inkl. Bild-Upload).
- **Persistenz:** über die POST-Endpunkte des Servers; zuletzt geöffnete Seite in `localStorage`.

## Inhaltsübersicht (84 Seiten)

Abgleich mit dem Lehrplan `PHP Developer.pdf` (8 Wochen) — alle Themen abgedeckt:

```
Home [123]
├── Grundlagen            Quick Start (Installation, php -S, sauberes Projekt), Variablen & Konstanten, Ein- & Ausgabe
├── Datentypen & Operatoren   Skalare Typen & Typ-Juggling, Strikte Typisierung (strict_types)
├── Kontrollstrukturen    Schleifen (for/foreach/while/do-while), break/continue/return
├── Funktionen            Parameter & Rückgabewerte, Arrow Functions & Closures
├── Arrays & Strings      Neue Funktionen in PHP 8.x, Array-Funktionen, String-Funktionen & Heredoc
├── Objektorientierung    Design Patterns (Factory/Strategy), SOLID & DI, Sichtbarkeit & Kapselung,
│                         Vererbung/static/final/Polymorphie, Interfaces/Traits/Namespaces
├── Formulare & Superglobals  HTTP-Grundlagen, AJAX & fetch, Validierung & Filter (Sanitize), Datei-Uploads
├── Sessions & Cookies
├── Datenbanken (PDO)     SQL & MySQL (CRUD, JOINs, Normalisierung), Redis & NoSQL,
│                         Prepared Statements, Fetch-Modi & Transaktionen
├── Dateisystem & JSON
├── Fehlerbehandlung      Exceptions (try/catch)
├── Sicherheit            XSS & SQL-Injection, Passwörter & Session-Sicherheit, CSRF & Input-Filter
├── PHP 8.x Neuerungen    Attributes, Match & Named Arguments, Constructor Promotion & Enums,
│                         Nullsafe/Union Types/Readonly
├── Composer & PSR-4      Installation & require, PSR-4 Autoloading
├── Frameworks            Laravel (5 Unterseiten: Routing/Blade, Eloquent/Migrationen/REST-APIs,
│                         Artisan/Events/Broadcasting, Caching/Queues/Mail, API-Auth & Rate Limiting),
│                         Symfony, Slim & Co.
├── Werkzeuge & Umgebung  Testing mit PHPUnit, IDEs (PhpStorm/VS Code), Docker & PHP, CI/CD-Pipelines,
│                         XAMPP/WAMP/Laragon, PHP CLI & eingebauter Server, php.ini & Debugging (Xdebug)
Struktur                  Monolith vs. Microservices
Webanwendungen & APIs     Externe APIs (Guzzle/curl), Frontend mit PHP (Vue/React), Responsive Design (Tailwind/Bootstrap)
Anhang                    KI im beruflichen Umfeld, Projektplanung, Installation, Webserver-Integration
                          (mod_php vs. php-fpm), Document-Root/htdocs/VirtualHosts, .htaccess,
                          Geschichte von PHP, Alternativen zu PHP (Vergleichstabelle), Dateitypen
                          (JSON/XML/CSV/INI nativ, YAML/Markdown/.env per Paket), Glossar, Ressourcen
```

## Besonderheiten / Regeln (siehe auch MEMORY.md)

- Reines Datei-basiertes JSON-„CMS“, kein Datenbank-Server; Backups als `public/data.zip`.
- **Glossar-Abgleich:** Neue Begriffe in neuen Artikeln immer prüfen, ob sie im Glossar
  (Anhang → Glossar) stehen — ggf. nachtragen.
- **Stil:** beschreibende Texte ausführlich, mit `\n`-Zeilen (kurze Zeilen), Aufzählungen, Querverweisen.
- **Farbschema:** Erd-Töne (Orange/Beige/Rot) in `public/assets/css/`; Editor `public/be/` bewusst nicht umgestellt.
- `public/data_js` (JS-Original, 623 Dateien) und das React-Experiment `public/react/` wurden entfernt.
- `.gitignore` schließt `node_modules` aus.
