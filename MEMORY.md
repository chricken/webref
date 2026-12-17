# MEMORY.md — Erkenntnisse zu phpref

## Projektüberblick (Bestandsaufnahme 2026-07-18)

**Was das Projekt ist:** Persönliche **PHP-Referenz-Website** — ein Nachschlagewerk, das den
kompletten Inhalt eines PHP-Kurses („PHP Developer“, Lehrplan siehe `PHP Developer.pdf`, 8 Wochen)
als navigierbaren Seitenbaum darstellt. Vorgänger war die JavaScript-Referenz **jsref**
(online: http://jsreferenz.de). Reines dateibasiertes JSON-„CMS" ohne Datenbank.

**Architektur:**

- `server.js` — Node.js + Express 4 auf **Port 8910**; liefert `public/` statisch aus
  (`extensions: ['html']`) und stellt 5 POST-Endpunkte bereit: `/savePages`, `/createPageFile`,
  `/getSinglePage`, `/savePageFile`, `/uploadImg` (formidable → `public/assets/img/uploads/`).
  Startet automatisch `/be` (Editor) und `/` (Frontend) im Browser (better-opn).
- Abhängigkeiten laut `package.json`: nur `express`, `formidable`, `better-opn`.
  `node_modules` ist via `.gitignore` ausgeschlossen.
- **Frontend `public/`** — Vanilla JS (ES-Module, kein Build-Step) in `public/assets/js/`
  (`index.js`, `components.js`, `dom.js`, `ajax.js`, `helpers.js`, `settings.js`).
  Clientseitiges Routing über `history.pushState` mit `?id=<pageID>` (Startseite: Home `123`),
  einklappbare Sidebar-Navigation (Baum aus `pages.json`), Volltextsuche über alle Page-Dateien,
  Subnav mit Sprungmarken zu allen Headern/Subheadern, Code-Blöcke mit Kopier-Button.
  Farbschema **Erd-Töne**: Akzent `#c2410c`, h2-Balken `#7c2d12`, Beige-Flächen (`#faf6ef`, `#f3ede3`, …).
- **Editor `public/be/`** — Rich-Client zum Pflegen von Seitenbaum und Inhalten
  (`be/assets/js/be.js`, `components/pages.js`, `components/content.js`); eigenes CSS-Schema,
  bewusst **nicht** auf Erd-Töne umgestellt. Zuletzt geöffnete Seite in `localStorage`.

**Datenbestand (`public/data/`, Stand 2026-07-18):**

- `pages.json`: **136 Seiten**; in `pages/` liegen **145 Dateien** — davon 9 ohne
  Eintrag in `pages.json` (verwaist: `1kxlep6pkom`, `5zxgj38h6yc`, `c6qhthicrsg`,
  `fd2ae4d4cv.9`, `gpnpos489wg`, `j6p4lq2cbo0`, `krwn5o785w0`, `mbutdvh4m2o`, `qy0bdkvvq0g`).
- **1.031 Content-Blöcke**: paragraph 431, code 289, subheader 214, hint 43, terminal 19,
  links 27, header 2, funfact 2, image 4.
- **3 Root-Seiten:** Home (`123`), Webanwendungen & APIs (`tkun5o5kl8`), Anhang (`sx5n8fpzuo`).
  „Struktur“ (`h83a6ydd50`) ist inzwischen Kind von Home. Max. Baumtiefe **6**.
  **122 Seiten sichtbar**, 14 auf `visible: false` (u. a. „Sicherheit“, „PHP 8.x Neuerungen“,
  „Werkzeuge & Umgebung“, „Webanwendungen & APIs“, „Arrays (array)“, „Objekte (object)“,
  „Redis & NoSQL“, „Prepared Statements“, „Dateisystem & JSON“ …).
- Backup: `public/data.zip`; **129 Bilder** in `public/assets/img/uploads/`.

**Veraltete/entfernte Teile:** `public/data_js` (JS-Original, 623 Dateien) und das
React-Experiment `public/react/` wurden inzwischen **entfernt** — die `data_js`-Abschnitte
unten sind daher historisch. `description.md` nennt noch 84 Seiten / 344 Blöcke (veraltet,
aktueller Stand siehe oben). `Readme.md` ist noch auf die JS-Referenz zugeschnitten
(erwähnt u. a. `public/react/` und ein fehlendes `start`-Script in `package.json`) — als
Bedienungsanleitung von Editor/Frontend aber weiterhin nützlich.

## Zwei Datenbestände unter `public/` (historisch — `data_js` entfernt)

| | `public/data` | `public/data_js` |
|---|---|---|
| Projekt | **phpref** — PHP-Referenz (aktuelles Projekt) | **jsref** — JavaScript-Referenz (Vorgänger) |
| Online | — | http://jsreferenz.de |
| `pages.json` | `{"pages": [...]}` — 49 Einträge | `{"pages": [...]}` — 526 Einträge (inkl. 1 `false`-Element) |
| Page-Dateien | 49 (`pages/`, 144 KB) | 623 (`pages/`, 3,0 MB, inkl. `123 copy.json` + leerer `TEMP.md`) |
| Content-Blöcke | 117 | 3.649 |

## Überschneidung

- Nur **eine gemeinsame Seiten-ID: `123`** (Home) — aber mit komplett anderem Inhalt
  (`data`: PHP-Einführung, 7 Blöcke; `data_js`: JS-Kurs-Einführung, 4 Blöcke).
- Alle übrigen 48 IDs aus `data` existieren nicht in `data_js` (und umgekehrt 524).
- Keine inhaltlich identischen Page-Dateien.

## Gleiches Schema

- `pages.json`: `{"pages": [{id, title, overview, crDate, chDate, author, parent, visible, moveMe, hasChildren, ...}]}`
- `pages/<id>.json`: `{"content": [{type, text, crDate, chDate, ...}]}`
- Content-Typen in `data` sind eine Teilmenge von `data_js`
  (`data` hat kein `image`; `data_js` additionally: image 85).

## Fazit

`public/data_js` ist das eingemottete JS-Original (vollständiger Kursinhalt,
~3.650 Blöcke), `public/data` der neue, noch kleine PHP-Bestand (49 Seiten).
Faktisch keine inhaltliche Überschneidung außer der ID `123`.

## Stand PHP-Referenz (`public/data`)

- 136 Seiten in `pages.json` (145 Dateien, 9 verwaiste), 1.031 Content-Blöcke (Stand 2026-07-18;
  earlier 96 Seiten / 543 Blöcke am 2026-11-05, früher 84 Seiten / 344 Blöcke). Root: **Home** (`123`),
  **Webanwendungen & APIs** (`tkun5o5kl8`) + **Anhang** (`sx5n8fpzuo`); **Struktur** (`h83a6ydd50`)
  ist inzwischen Unterseite von Home (Monolith vs. Microservices `ij5adszhdb`).
  Lehrplan-Abgleich (PHP Developer.pdf, 8 Wochen): alle Themen abgedeckt — u. a. neu: HTTP-Grundlagen
  (`41062dgwgb`), AJAX & fetch (`i41s7zcouj`), SQL & MySQL (`3k4ulofufw`), Redis & NoSQL (`xpehyh0cx1`),
  Neue Funktionen PHP 8.x (`5ouzmhpqsu`), Attributes (`y5dbg2jgj3`), Design Patterns (`au6894nocu`),
  SOLID & DI (`ahp19un1r5`), PHPUnit (`pgf9i37e81`), IDEs (`l54cmugf87`), Docker (`vblhfseut`),
  CI/CD (`cz6owxvvsb`), 5 Laravel-Unterseiten (`7qtul58dui`, `i9w60eu1t1`, `88n3iowpvy`, `6qr55mte8o`,
  `n9djjy31xx`), KI im Berufsalltag (`ag74gdtoq3`), Projektplanung (`onbvfdpwst`); Polymorphie in
  `7zi8rb0p16k` ergänzt, Sanitisierung in `1kxlep6pkom` ergänzt, Glossar `w0tsvzldc4` erweitert.
  Nicht aufgenommen (kursorganisatorisch): alfaview, Bewerberprofil, Zertifizierung.
- 59 Seiten, 179 Content-Blöcke. Root: **Home** (`123`) + **Anhang** (`sx5n8fpzuo`, 9 Unterseiten):
  Installation (`b0sbbjwk0o`), Webserver-Integration mod_php/php-fpm (`g8uj2rgs0j`),
  Document-Root/htdocs/VirtualHosts (`dbt30y1a15`), **.htaccess** (`5486jejafi`),
  Geschichte (`l5mxupiazb`), Alternativen-Vergleichstabelle (`pcrppw4jp0`), Dateitypen (`i92ksdmtvr`),
  Glossar (`w0tsvzldc4`), **Ressourcen** (`kisqj0xy5k0`, von Root in den Anhang verschoben).
  Inkl. Unterseite **Quick Start** (`hnyp4hex1r`, parent `8rrb0oraaoc` Grundlagen): PHP-Installation
  (winget / ZIP+PATH Windows, brew macOS, apt/dnf php-cli Linux, Prüfung `php -v`), schnellster Start per
  `php -S` + eine Datei vs. sauberer Weg (XAMPP/Laragon, Document-Root, strict_types, Composer, public/ als Doc-Root).
- Seiten, die zuvor nur Code-Blöcke hatten, wurden mit fachlich geprüften
  erklärenden `paragraph`-Texten ergänzt (29 neue Blöcke in 23 Dateien):
  Schleifen, break/continue/return, Parameter & Rückgabewerte, Arrow Functions/Closures,
  Arrays & Strings, Sichtbarkeit/Kapselung, Vererbung/static/final, Datei-Uploads,
  Prepared Statements, Fetch-Modi & Transaktionen, Dateisystem & JSON, Exceptions,
  Passwörter & Session-Sicherheit, Match & Named Arguments, Constructor Promotion & Enums,
  Nullsafe/Union Types/readonly, Laravel, Symfony/Slim, PHP CLI, php.ini & Debugging
  sowie Ergänzungen bei Datentypen/Operatoren und Sessions & Cookies.
- `public/data_js` bleibt vorläufig als Struktur-Referenz erhalten (Online: jsreferenz.de),
  mittelfristig Löschung geplant.
- **Stil der beschreibenden Texte:** ausführlich, mit Zeilenumbrüchen (`\n` rendert als `<br />`), kurze Zeilen,
  Aufzählungen mit `- ` pro Zeile, Querverweise auf Unterseiten. Alle 63 paragraph-Blöcke wurden entsprechend überarbeitet.
- **Farbschema (Erd-Töne, orange/beige/rot)** in `public/assets/css/`: Akzent `#c2410c` (Orange-Rot,
  Headings/Links/aktive Nav/inline-code), `#7c2d12` (h2-Balken), `#ea580c` (Hover), Beige-Flächen
  `#faf6ef` (body), `#f3ede3` (Container), `#eed7b7` (funfact), `#f2ddc0` (hint), `rgb(240,217,181)` (links),
  `#f5efe4` (subnav). Backend-Editor `public/be/` hat eigenes Schema (nicht umgestellt).
- **Escaping-Regel für `public/data`:** Blöcke werden per innerHTML gerendert.
  In `code`/`terminal` muss `<` als `&lt;` gespeichert sein (Kopier-Button wandelt zurück;
  `>` bleibt roh). In `paragraph`/`hint` etc. sind HTML-Tags (`<b>`, `<code>`, `<a>` …) erlaubt,
  literale `<`/`>` müssen `&lt;`/`&gt;` sein, vorhandene Entities nicht doppelt escapen.

## Regeln für neue Inhalte

- **Redaktioneller Maßstab (Nutzerüberarbeitung vom 03.11.2026):** Die Seiten „Variablen“
  (`9ojbt19oqlg`) und „Ausgabe“ (`c2v4ttt8bdk`) dienen als Stilvorlagen. Die folgenden
  Präzisierungen haben Vorrang vor älteren, allgemeinen Stilnotizen:
  - Zielgruppe sind Programmieranfänger; die Website ist eine Referenz, kein aufbauender Kurs.
    Jede Seite muss einzeln verständlich sein. Das Thema verständlich und ausreichend ausführlich
    behandeln, ohne es durch Nebenwissen oder vorsorglich erklärte Sonderfälle zu überladen.
  - Mit einer direkten Erklärung beginnen: Was ist das, was tut es, wie wird es geschrieben?
    Fachbegriffe und Syntax unmittelbar erklären, statt ihre Bedeutung vorauszusetzen.
    Beispiel: Die Zuweisung erfolgt mit einem Gleichzeichen; danach folgt die konkrete Schreibweise.
  - Kurze, sachliche Aussagen verwenden. Meist eine Aussage pro `\n`-Zeile;
    zusammengehörige Aussagen bilden einen Absatz, ein neuer Gedanke beginnt nach `\n\n`.
    Nicht nur die JSON-Datei formatieren: Die Zeilenumbrüche innerhalb von `text` bestimmen die Anzeige.
  - Mehrere eigenständige Teilthemen mit `subheader` gliedern, wie „Echo“, „print“ und
    „print_r() / var_dump()“ auf der Ausgabeseite. Jeweilige Erklärung und kleines passendes
    Codebeispiel zusammenhalten, statt unterschiedliche Verfahren in einem großen Block zu sammeln.
    Eng zusammengehörige Grundlagen dürfen wie auf der Variablenseite gemeinsame Absätze behalten.
  - Syntax, Werte, Variablen und Funktionsnamen mit `<code>` markieren; zentrale Begriffe und
    wichtige Aussagen gezielt mit `<b>` hervorheben. `<i>` kann eine ergänzende Benennung markieren.
    Hervorhebungen sparsam und zur Orientierung einsetzen, nicht jeden Satz auszeichnen.
  - Konkrete Beispiele erläutern die Aussage direkt. Keine langen Listen als Ersatz für Erklärungen;
    Aufzählungen nur verwenden, wenn sie das Nachschlagen tatsächlich erleichtern.
  - Am Seitenthema bleiben: Auf der Ausgabeseite wurden Einlesen von Formulardaten und
    HTML-Maskierung aus dem Erklärungstext entfernt. Wichtige Grenzen und Fallstricke bleiben
    knapp beim zugehörigen Verfahren oder in einem `hint`; keine unnötigen Exkurse.
  - Verständlichkeit nicht mit fachlicher Vereinfachung verwechseln: Ungenaue Aussagen,
    Tippfehler oder verallgemeinerte Sonderfälle aus Vorlagen nicht übernehmen.
- **Markdown-Rendering in `paragraph`:** `components.js` parst `paragraph`-Text mit
  `marked` v18 (`libraries/marked.esm.js`). Wichtig: zuerst das in den JSON-Daten literal
  gespeicherte `\n` in echte Zeilenumbrüche umwandeln (`replaceAll('\\n', '\n')`), **dann**
  `marked.parse(text, { breaks: true })` — `breaks: true` erzeugt das bisherige `<br>` je Zeile.
  Nie vor dem Parsen `\n` → `<br />` ersetzen: Dadurch wird der Text zu einer Zeile und
  Markdown-Zeilenanfänge (`## `, `- `) werden als literaler Text ausgegeben.
  Das Wrapper-Element ist ein `div` (marked liefert Block-HTML wie `<p>`/`<h2>`/`<ul>`).
  **Dasselbe gilt für `hint` und `funfact`** (seit 2026-11-05 ebenfalls mit marked + `breaks: true`;
  alle 55 bestehenden Blöcke parsen fehlerfrei, Inline-HTML wie `<b>`/`<code>` wird durchgereicht).
  `code`/`terminal` werden weiterhin ohne marked gerendert (`\n` → `<br />` direkt, `<` als `&lt;`).
- **Glossar-Abgleich:** Neue Begriffe in neuen Artikeln immer darauf prüfen, ob sie im
  **Glossar** (`w0tsvzldc4`) bereits stehen — falls nicht, dort nachtragen
  (Format: `<b>Begriff</b> — kurze Erklärung`, eine Zeile pro Begriff, gruppiert nach subheadern).
- Neue Seiten: Eintrag in `pages.json` (Key-Reihenfolge id, title, overview, crDate, chDate, author,
  parent, visible, moveMe, hasChildren) + Datei `pages/<id>.json` mit `{"content": [...]}`;
  Kinder stehen direkt nach dem Eltern-Eintrag im Array; IDs sind 10-stellige base36-Strings.
- **Content-Typ `cards` (seit 2026-07-18):** Container für Card-Elemente.
  Datenmodell: `{type: 'cards', crDate, chDate, cards: [{title, text, code, terminal, filename}]}`.
  Editor (`be/.../content.js` → `cards(el, index)`): „+ Neue Karte“-Button, pro Karte Eingabefelder
  für Überschrift/Text/Code/Terminal, Bild-Upload mit Vorschau und „Karte löschen“-Button;
  Block-Controls inkl. visibilityToggle wie üblich; in `be/settings.js` unter `contentTypes`
  registriert, „+ Cards“-Button in `plusParagraph`. Frontend (`components.js` → `cards(content)`):
  rendert ein Card-Grid; pro Karte werden nur vorhandene Felder angezeigt (Bild, h3-Titel,
  Markdown-Text, Code-Block mit Kopier-Button, Terminal). CSS: `.cardsGrid`/`.card` in
  `public/assets/css/main.css`, `.cardEditor` in `be/assets/css/main.css`.
- **Sichtbarkeit einzelner Inhaltselemente (seit 2026-07-18):** Jeder Content-Block kann die
  Eigenschaft `hidden: true` tragen. **Default ist sichtbar** — fehlt `hidden`, wird der Block
  gerendert (alle bestehenden Datensätze bleiben unverändert sichtbar). Ist `hidden === true`,
  rendert das Frontend (`components.js` → `contents()`) den Block nicht (auch kein Subnav-Eintrag
  bei header/subheader). Im Editor (`be/.../content.js` → `visibilityToggle`) hat jeder Block eine
  Checkbox „sichtbar“ im Control-Bereich; abgehakt = `hidden` wird entfernt, nicht abgehakt =
  `hidden: true` gesetzt (plus `chDate`-Update).

## Erkenntnisse zur Seite `php.ini` (`a862i1a6olc`)

- `php --ini` zeigt die Konfiguration der CLI; sie darf nicht mit der Konfiguration des
  Webservers gleichgesetzt werden. Konfigurationsdatei und geladene Zusatzdateien hängen von
  Installation und PHP-Anbindung ab.
- Die Hauptdatei wird beim Start der jeweiligen PHP-Umgebung eingelesen. Für Änderungen im
  Serverbetrieb kann ein Neustart oder Reload des Webservers/PHP-Dienstes nötig sein; die CLI
  liest die Datei beim nächsten Aufruf erneut.
- `.user.ini` gilt nur bei CGI/FastCGI und nur für dafür freigegebene Direktiven. Andere
  Server-Anbindungen haben eigene Konfigurationswege; Änderbarkeit und Hosting-Vorgaben nennen.
- Wichtige Direktiven in getrennten Beispielen erklären: `error_reporting`, `display_errors` und
  `log_errors`; `upload_max_filesize` zusammen mit einem größeren `post_max_size`; außerdem
  `max_execution_time` und `memory_limit`. Werte als Beispiele markieren, nicht als universelle
  Empfehlung.
- `display_errors` auf öffentlich erreichbaren Systemen ausschalten und Fehler protokollieren.
  `phpinfo()` kann die Webserver-Konfiguration sichtbar machen, darf aber nicht öffentlich
  erreichbar bleiben.
- `ini_set()` ist auf zur Laufzeit änderbare Direktiven beschränkt und gilt nur für die aktuelle
  Ausführung; die Funktion ersetzt keine Systemkonfiguration. Beim Artikel passende
  `subheader`, erklärende Absätze und kurze, getrennte Code-/Terminal-Blöcke verwenden.
- Glossar-Abgleich: `SAPI`, `CGI` und `FastCGI` sind bereits aufgeführt; `php.ini` und
  „Direktive“ fehlten und werden im Artikel direkt eingeführt und erklärt.

## Backend: Seiten per Drag & Drop verschieben (2026-12-17)

- Alte Cut&Paste-Mechanik (✂ + Einfüge-Buttons, `settings.cutPage`, `moveMe`) wurde entfernt.
- Seiten-Container in `public/be` sind draggable; Drop-Zonen: 8px Rand oben/unten = dazwischen einfuegen (Marker via box-shadow), Mitte = drauf = als ERSTES Kind einhaengen (`.dropInto`).
- Strg während des Drops = Kopie erstellen (Kopier-Cursor via dropEffect + body.copyDrag) (neue ID, neue Page-Datei via createPageFile + savePageFileById, Titel + „ (Kopie)“).
- Ablegen auf eigener Seite/eigenen Kindern ist blockiert (`isDescendantOf`); „into“ fügt direkt nach dem Eltern-Eintrag ein (erstes Kind).
- Drag startet nicht bei Klick in input/textarea/select/button (sonst landet der Caret am Textende).
