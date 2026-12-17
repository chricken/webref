'use strict';

import settings from '../settings.js';
import dom from '/assets/js/dom.js';
import ajax from '/be/assets/js/ajax.js';

import clipboard from './clipboard.js';

const content = {
    data: {},
    addContentGedoens(parent) {

    },
    plusParagraph(index, parent) {
        // Header erzeugen
        dom.create({
            type: 'button',
            content: '+ Header',
            classes: ['green'],
            parent,
            listeners: {
                click() {
                    settings.pageData.content.splice(index, 0, {
                        type: 'header',
                        crDate: Date.now(),
                        chDate: Date.now(),
                        text: ''
                    });
                    content.renderPageContent(content.data);
                }
            }
        })
        // Subheader erzeugen
        dom.create({
            type: 'button',
            content: '+ Subheader',
            classes: ['green'],
            parent,
            listeners: {
                click() {
                    settings.pageData.content.splice(index, 0, {
                        type: 'subheader',
                        crDate: Date.now(),
                        chDate: Date.now(),
                        text: ''
                    });
                    content.renderPageContent(content.data);
                }
            }
        })
        // Paragraph erzeugen
        dom.create({
            type: 'button',
            content: '+ Text',
            classes: ['green'],
            parent,
            listeners: {
                click() {
                    settings.pageData.content.splice(index, 0, {
                        type: 'paragraph',
                        crDate: Date.now(),
                        chDate: Date.now(),
                        text: ''
                    });
                    content.renderPageContent(content.data);
                }
            }
        })

        // Code erzeugen
        dom.create({
            type: 'button',
            content: '+ Code',
            classes: ['green'],
            parent,
            listeners: {
                click() {
                    settings.pageData.content.splice(index, 0, {
                        type: 'code',
                        crDate: Date.now(),
                        chDate: Date.now(),
                        text: ''
                    });
                    content.renderPageContent(content.data);
                }
            }
        })

        // Terminalbefehl erzeugen
        dom.create({
            type: 'button',
            content: '+ Terminal',
            classes: ['green'],
            parent,
            listeners: {
                click() {
                    settings.pageData.content.splice(index, 0, {
                        type: 'terminal',
                        crDate: Date.now(),
                        chDate: Date.now(),
                        text: ''
                    });
                    content.renderPageContent(content.data);
                }
            }
        })

        // Links erzeugen
        dom.create({
            type: 'button',
            content: '+ Links',
            classes: ['green'],
            parent,
            listeners: {
                click() {
                    settings.pageData.content.splice(index, 0, {
                        type: 'links',
                        crDate: Date.now(),
                        chDate: Date.now(),
                        links: []
                    });
                    content.renderPageContent(content.data);
                }
            }
        })

        // Bild erzeugen
        dom.create({
            type: 'button',
            content: '+ Img',
            classes: ['green'],
            parent,
            listeners: {
                click() {
                    settings.pageData.content.splice(index, 0, {
                        type: 'image',
                        crDate: Date.now(),
                        chDate: Date.now(),
                    });
                    content.renderPageContent(content.data);
                }
            }
        })

        // Cards-Container erzeugen
        dom.create({
            type: 'button',
            content: '+ Cards',
            classes: ['green'],
            parent,
            listeners: {
                click() {
                    settings.pageData.content.splice(index, 0, {
                        type: 'cards',
                        crDate: Date.now(),
                        chDate: Date.now(),
                        cards: []
                    });
                    content.renderPageContent(content.data);
                }
            }
        })
    },

    // Button, um einen neuen Absatz zu erzeugen
    minusParagraph(index, parent) {
        dom.create({
            type: 'button',
            content: '- Paragraph',
            parent,
            classes: ['rot'],
            listeners: {
                click() {
                    if (confirm('Soll der Abschnitt wirklich gelöscht werden?\nDiese Aktion kann nicht rückgängig gemacht werden.')) {
                        settings.pageData.content.splice(index, 1);
                        content.renderPageContent(content.data);
                    }
                }
            }
        })
    },

    // Button, um den Inhalt zu speichern
    saveContent(parent) {
        return dom.create({
            type: 'button',
            content: 'Save Content',
            classes: ['yellow'],
            parent,
            listeners: {
                click() {
                    ajax.savePageFile(content.data)
                }
            }
        })
    },

    // Button, um den Inhalt zu speichern
    btnHTMLToSpecialChars(parent, el) {
        const btn = dom.create({
            type: 'button',
            content: '< to &amp;lt;',
            parent,
            listeners: {
                click() {
                    let ta = parent.querySelector('textarea');
                    let val = ta.value;
                    val = val.replaceAll('<', '&lt;');
                    ta.value = val;
                    el.text = ta.value;
                    el.chDate = Date.now();
                }
            }
        })
        return btn;
    },

    // Auswahl, welche Art von Element dies ist
    selectType(el, parent) {

        dom.create({
            type: 'span',
            content: 'Select type',
            parent
        })

        const select = dom.create({
            type: 'select',
            parent,
            listeners: {
                change() {
                    el.type = select.value;
                    console.log(el);
                    ajax.savePageFile(content.data).then(
                        () => content.renderPageContent()  
                    );
                }
            }
        })

        settings.contentTypes.forEach(type => {
            dom.create({
                type: 'option',
                parent: select,
                content: type
            })
        })
        select.value = el.type;

    },

    // Inhaltselement in die Zwischenablage legen (copy oder cut)
    copyContent(index) {
        clipboard.add(settings.activePageID, index, 'copy');
        content.applyClipboardMarks();
    },

    cutContent(index, btn) {
        clipboard.add(settings.activePageID, index, 'cut');
        content.applyClipboardMarks();
    },


    // Inhalt aus der Zwischenablage an Position index einfuegen
    // Inhalt aus der Zwischenablage an Position index einfuegen (Referenz per uid, nicht per Index)
    pasteFromClipboard(uid, index) {
        const item = clipboard.get(uid);
        if (!item) return;

        const insertCopy = (src, removeOriginal) => {
            if (!src) return;
            const copy = JSON.parse(JSON.stringify(src));
            delete copy.uid; // Kopie bekommt frische uid beim naechsten Markieren
            copy.crDate = Date.now();
            copy.chDate = Date.now();
            let targetIndex = index;
            if (removeOriginal) {
                const origIndex = settings.pageData.content.indexOf(src);
                if (origIndex !== -1) {
                    if (origIndex < index) targetIndex = index - 1;
                    settings.pageData.content.splice(origIndex, 1);
                }
            }
            settings.pageData.content.splice(targetIndex, 0, copy);
            clipboard.remove(uid);
            ajax.savePageFile(content.data);
            content.renderPageContent();
        };

        if (item.pageId === settings.activePageID) {
            const src = settings.pageData.content.find(el => el.uid === uid);
            insertCopy(src, item.mode === 'cut');
        } else {
            // Quellseite ist eine andere Seite: Inhalt von dort laden
            ajax.getSinglePageById(item.pageId).then(res => {
                const src = res.payload.content.find(el => el.uid === uid);
                insertCopy(src, false);
                // Cut: Original auf der Quellseite erst NACH erfolgreichem Einfuegen entfernen
                if (item.mode === 'cut' && src) {
                    const i = res.payload.content.indexOf(src);
                    if (i !== -1) {
                        res.payload.content.splice(i, 1);
                        ajax.savePageFileById(item.pageId, res.payload);
                    }
                }
            });
        }
    },

    // Drag & Drop: Block innerhalb der Seite verschieben
    moveContent(fromIndex, toIndex) {
        if (fromIndex === toIndex) return;
        const cutOut = settings.pageData.content.splice(fromIndex, 1)[0];
        if (fromIndex < toIndex) toIndex--;
        settings.pageData.content.splice(toIndex, 0, cutOut);
        ajax.savePageFile(content.data);
        content.renderPageContent();
    },

    // Move up and down
    moveUpDown(el, parent, index) {
        if (index > 0) {
            dom.create({
                type: 'button',
                content: '⇑',
                parent,
                listeners: {
                    click() {
                        let cutOut = settings.pageData.content.splice(index, 1)[0];
                        settings.pageData.content.splice(index - 1, 0, cutOut);
                        ajax.savePageFile(content.data);
                        content.renderPageContent();
                    }
                }
            })
        }

        if (index < settings.pageData.content.length - 1) {
            dom.create({
                type: 'button',
                content: '⇓',
                parent,
                listeners: {
                    click() {
                        let cutOut = settings.pageData.content.splice(index, 1)[0];
                        settings.pageData.content.splice(index + 1, 0, cutOut);
                        ajax.savePageFile(content.data)
                        content.renderPageContent();
                    }
                }
            })
        }

        // Copy / Cut / Paste für Inhaltselemente
        dom.create({
            type: 'button',
            content: '⧉',
            parent,
            attr: { title: 'Element kopieren' },
            listeners: {
                click() {
                    content.copyContent(index);
                }
            }
        })

        dom.create({
            type: 'button',
            content: '✂',
            parent,
            attr: { title: 'Element ausschneiden' },
            listeners: {
                click(evt) {
                    content.cutContent(index, evt.target);
                }
            }
        })
    },

    // Klickbares Icon an der linken Kante, um das Inhaltselement auf-/zuzuklappen.
    // Zugeklappt wird eine Vorschau (erste 100 Zeichen des Inhalts + "...") angezeigt.
    collapseToggle(container, el) {
        // Vorschautext aus dem Element ableiten
        let preview = '';
        if (el) {
            if (el.text) preview = el.text;
            else if (el.type === 'links' && el.links) preview = el.links.map(l => l.title || l.url).join(', ');
            else if (el.type === 'image') preview = el.filename || '';
            else if (el.type === 'cards' && el.cards) preview = el.cards.map(c => c.title || c.text || '').join(', ');
        }
        if (preview.length > 100) preview = preview.substring(0, 100) + '...';

        const icon = dom.create({
            parent: container,
            classes: ['collapseIcon'],
            content: '▾',
            attr: { title: 'Auf-/zuklappen' },
            listeners: {
                click(evt) {
                    evt.stopPropagation();
                    container.classList.toggle('collapsed');
                    icon.textContent = container.classList.contains('collapsed') ? '▸' : '▾';
                }
            }
        })

        if (preview) {
            dom.create({
                parent: container,
                classes: ['collapsePreview'],
                content: preview
            })
        }

        return icon;
    },

    // Checkbox für Sichtbarkeit eines Elements (Default: sichtbar, wenn "hidden" fehlt)
    visibilityToggle(el, parent) {
        const label = dom.create({
            parent,
            classes: ['visibilityToggle']
        })
        dom.create({
            type: 'span',
            content: 'sichtbar',
            parent: label
        })
        dom.create({
            type: 'input',
            parent: label,
            attr: {
                type: 'checkbox',
                checked: el.hidden === true ? null : 'checked'
            },
            listeners: {
                change(evt) {
                    if (evt.target.checked) {
                        delete el.hidden;
                    } else {
                        el.hidden = true;
                    }
                    el.chDate = Date.now();
                }
            }
        })
    },

    // Timestamps, um die Aktualität einzuschätzen
    timestamps(el, parent) {

        const elTimestamp = dom.create({
            parent,
            classes: ['timestamps']
        })

        if (el.crDate) {
            dom.create({
                parent: elTimestamp,
                type: 'span',
                content: `Created: ${new Date(el.crDate).toLocaleDateString()}`
            })
        }
        if (el.crDate) {
            dom.create({
                parent: elTimestamp,
                type: 'span',
                content: `Last Changed: ${new Date(el.chDate).toLocaleDateString()}`
            })
        }
    },

    // ABSATZ
    paragraph(el, index) {
        const container = dom.create({
            classes: ['container', 'containerParagraph'],
            parent: settings.elements.containerContent
        })
        content.collapseToggle(container, el);

        dom.create({
            type: 'textarea',
            value: el.text,
            parent: container,
            listeners: {
                input(evt) {
                    el.text = evt.target.value;
                    el.chDate = Date.now();
                    // c    onsole.log(el);
                }
            }
        })

        dom.create({
            type: 'p',
            classes: ['platzhalter', 'umbruch', 'containerBtns'],
            parent: container
        })
        content.minusParagraph(index, container)
        content.plusParagraph(index + 1, container)

        // content.btnHTMLToSpecialChars(container, el);
        content.saveContent(container);

        content.timestamps(el, container);

        // Elemente, um den Typ und die Position zu steuern
        const containerControl = dom.create({
            classes: ['container', 'control'],
            parent: container
        })
        content.selectType(el, containerControl);
        content.moveUpDown(el, containerControl, index);
        content.visibilityToggle(el, containerControl);

    },

    // CODE
    code(el, index) {
        const container = dom.create({
            classes: ['container', 'containerCode'],
            parent: settings.elements.containerContent
        })
        content.collapseToggle(container, el);

        let ta = dom.create({
            type: 'textarea',
            value: el.text,
            parent: container,
            listeners: {
                input(evt) {
                    el.text = evt.target.value;
                    el.chDate = Date.now();
                }
            }
        })

        dom.create({
            type: 'p',
            classes: ['platzhalter', 'umbruch'],
            parent: container
        })
        content.minusParagraph(index, container)
        content.plusParagraph(index + 1, container)

        content.btnHTMLToSpecialChars(container, el);
        content.saveContent(container);

        content.timestamps(el, container);

        // Elemente, um den Typ und die Position zu steuern
        const containerControl = dom.create({
            classes: ['container', 'control'],
            parent: container
        })
        content.selectType(el, containerControl);
        content.moveUpDown(el, containerControl, index);
        content.visibilityToggle(el, containerControl);

    },

    // Terminal
    terminal(el, index) {
        const container = dom.create({
            classes: ['container', 'containerTerminal'],
            parent: settings.elements.containerContent
        })
        content.collapseToggle(container, el);

        dom.create({
            type: 'textarea',
            value: el.text,
            parent: container,
            listeners: {
                input(evt) {
                    el.text = evt.target.value;
                    el.chDate = Date.now();
                }
            }
        })

        dom.create({
            type: 'p',
            classes: ['platzhalter', 'umbruch'],
            parent: container
        })
        content.minusParagraph(index, container)
        content.plusParagraph(index + 1, container)
        content.saveContent(container);

        content.timestamps(el, container);

        // Elemente, um den Typ und die Position zu steuern
        const containerControl = dom.create({
            classes: ['container', 'control'],
            parent: container
        })
        content.selectType(el, containerControl);
        content.moveUpDown(el, containerControl, index);
        content.visibilityToggle(el, containerControl);

    },

    // HEADER
    header(el, index) {
        const container = dom.create({
            classes: ['container', 'containerHeader'],
            parent: settings.elements.containerContent
        })
        content.collapseToggle(container, el);

        dom.create({
            type: 'input',
            value: el.text,
            parent: container,
            attr: {
                type: 'text'
            },
            listeners: {
                input(evt) {
                    el.text = evt.target.value;
                    el.chDate = Date.now();
                }
            }
        })

        dom.create({
            type: 'p',
            classes: ['platzhalter', 'umbruch', 'containerBtns'],
            parent: container
        })
        content.minusParagraph(index, container)
        content.plusParagraph(index + 1, container)
        content.saveContent(container);

        content.timestamps(el, container);

        // Elemente, um den Typ und die Position zu steuern
        const containerControl = dom.create({
            classes: ['container', 'control'],
            parent: container
        })
        content.selectType(el, containerControl);
        content.moveUpDown(el, containerControl, index);
        content.visibilityToggle(el, containerControl);
    },

    // SUBHEADER
    subheader(el, index) {
        const container = dom.create({
            classes: ['container', 'containerSubheader'],
            parent: settings.elements.containerContent
        })
        content.collapseToggle(container, el);

        dom.create({
            type: 'input',
            value: el.text,
            parent: container,
            attr: {
                type: 'text'
            },
            listeners: {
                input(evt) {
                    el.text = evt.target.value;
                    el.chDate = Date.now();
                }
            }
        })

        dom.create({
            type: 'p',
            classes: ['platzhalter', 'umbruch', 'containerBtns'],
            parent: container
        })
        content.minusParagraph(index, container)
        content.plusParagraph(index + 1, container)
        content.saveContent(container);

        content.timestamps(el, container);

        // Elemente, um den Typ und die Position zu steuern
        const containerControl = dom.create({
            classes: ['container', 'control'],
            parent: container
        })
        content.selectType(el, containerControl);
        content.moveUpDown(el, containerControl, index);
        content.visibilityToggle(el, containerControl);
    },

    // LINK
    singleLink(link, parent, allLinks, index) {
        const container = dom.create({
            parent,
            classes: 'container'
        })
        // Link-Eingaben
        dom.create({
            type: 'input',
            value: link.title,
            parent: container,
            attr: {
                placeholder: 'Title'
            },
            listeners: {
                input(evt) {
                    link.title = evt.target.value;
                }
            }
        })
        dom.create({
            type: 'span',
            content: ' - ',
            parent: container,
        })
        dom.create({
            type: 'input',
            value: link.url,
            parent: container,
            attr: {
                placeholder: 'URL'
            },
            styles: {
                width: '300px'
            },
            listeners: {
                input(evt) {
                    link.url = evt.target.value;
                }
            }
        })

        // Button zum Entfernen        
        dom.create({
            type: 'span',
            content: ' - ',
            parent: container,
        })

        dom.create({
            type: 'button',
            content: 'delete',
            parent: container,
            listeners: {
                click() {
                    allLinks.splice(index, 1);
                    content.renderPageContent();
                }
            }
        })
    },

    // LINKS
    links(el, index) {
        const container = dom.create({
            classes: ['container', 'containerLinks'],
            parent: settings.elements.containerContent
        })
        content.collapseToggle(container, el);

        dom.create({
            content: 'Links',
            type: 'h5',
            parent: container
        })

        // Links iterieren
        const containerLinks = dom.create({
            parent: container
        })

        // Button für einen neuen Link
        dom.create({
            parent: container,
            type: 'button',
            content: 'New Link',
            listeners: {
                click() {
                    // ggf Links anlegen
                    if (!el.links) el.links = [];

                    // Neuen Link anlegen
                    el.links.push({
                        title: '',
                        url: ''
                    });

                    content.renderPageContent();
                }
            }
        })
        if (el.links) {
            el.links.forEach((link, index) => {
                content.singleLink(link, containerLinks, el.links, index);
            })
        }

        // Neues Element hierunter anlegen
        dom.create({
            type: 'p',
            classes: ['platzhalter', 'umbruch'],
            parent: container
        })
        content.minusParagraph(index, container)
        content.plusParagraph(index + 1, container)
        content.saveContent(container);

        content.timestamps(el, container);

        // Elemente, um den Typ und die Position zu steuern
        const containerControl = dom.create({
            classes: ['container', 'control'],
            parent: container
        })
        // Elemente, um den Typ und die Position zu steuern
        content.selectType(el, containerControl);
        content.moveUpDown(el, containerControl, index);
        content.visibilityToggle(el, containerControl);

    },

    // Image
    image(el, index) {
        const container = dom.create({
            classes: ['container', 'containerSubheader'],
            parent: settings.elements.containerContent
        })
        content.collapseToggle(container, el);

        dom.create({
            type: 'h5',
            content: 'Image',
            parent: container
        })

        // Bild als Vorschau
        if (el.filename) {
            dom.create({
                type: 'img',
                attr: {
                    src: `/assets/img/uploads/${el.filename}`
                },
                parent: container,
                classes: 'contentImg'
            })
        }

        // Platzhalter
        dom.create({
            type: 'p',
            classes: ['platzhalter', 'umbruch', 'containerBtns'],
            parent: container
        })

        // Formular, um den Upload sauber und einfach zu erledigen
        const myForm = dom.create({
            parent: container,
            type: 'form',
            listeners: {
                submit(evt) {
                    evt.preventDefault();
                }
            }
        })
        dom.create({
            type: 'input',
            parent: myForm,
            attr: {
                type: 'file',
                name: 'upload',
            },
            listeners: {
                change(evt) {
                    // console.log(evt.target.files[0].name);
                    elSaveContent.disabled = true;
                    fetch('/uploadImg', {
                        method: 'post',
                        body: new FormData(myForm)
                    }).then(
                        res => res.json()
                    ).then(
                        res => {
                            if (res.status == 'ok') {
                                el.filename = res.filename;
                                elSaveContent.removeAttribute('disabled')
                                content.renderPageContent(content.data);
                            }
                        }
                    ).catch(
                        console.warn
                    )
                }
            }
        })

        // Platzhalter
        dom.create({
            type: 'p',
            classes: ['platzhalter', 'umbruch', 'containerBtns'],
            parent: container
        })

        dom.create({
            type: 'input',
            parent: container,
            value: el.subtext,
            listeners: {
                input(evt) {
                    el.subtext = evt.target.value
                }
            },
            attr: {
                placeholder: 'Subtext'
            },
            styles: {
                width: '400px'
            }
        })

        // Platzhalter
        dom.create({
            type: 'p',
            classes: ['platzhalter', 'umbruch', 'containerBtns'],
            parent: container
        })

        dom.create({
            type: 'input',
            parent: container,
            value: el.width,
            listeners: {
                input(evt) {
                    el.width = evt.target.value
                }
            },
            attr: {
                placeholder: 'width'
            }
        })

        // Platzhalter
        dom.create({
            type: 'p',
            classes: ['platzhalter', 'umbruch', 'containerBtns'],
            parent: container
        })


        content.minusParagraph(index, container)
        content.plusParagraph(index + 1, container)
        const elSaveContent = content.saveContent(container);

        content.timestamps(el, container);

        // Elemente, um den Typ und die Position zu steuern
        const containerControl = dom.create({
            classes: ['container'],
            parent: container
        })
        // Ein Image nachträglich zu ändern macht keinen Sinn, da die Daten nicht sinnvoll übertragen werden können
        // content.selectType(el, containerControl);
        content.moveUpDown(el, containerControl, index);
        content.visibilityToggle(el, containerControl);
    },

    // Fun Fact
    funfact(el, index) {
        const container = dom.create({
            classes: ['container', 'containerFunFact'],
            parent: settings.elements.containerContent
        })
        content.collapseToggle(container, el);

        dom.create({
            type:'h3',
            content: 'Fun Fact:',
            parent: container
        })
        dom.create({
            type: 'textarea',
            value: el.text,
            parent: container,
            listeners: {
                input(evt) {
                    el.text = evt.target.value;
                    el.chDate = Date.now();
                }
            }
        })

        dom.create({
            type: 'p',
            classes: ['platzhalter', 'umbruch'],
            parent: container
        })
        content.minusParagraph(index, container)
        content.plusParagraph(index + 1, container)
        content.saveContent(container);

        content.timestamps(el, container);

        // Elemente, um den Typ und die Position zu steuern
        const containerControl = dom.create({
            classes: ['container', 'control'],
            parent: container
        })
        content.selectType(el, containerControl);
        content.moveUpDown(el, containerControl, index);
        content.visibilityToggle(el, containerControl);

    },
    
    // Hinweis / Hint
    hint(el, index) {
        const container = dom.create({
            classes: ['container', 'containerHint'],
            parent: settings.elements.containerContent
        })
        content.collapseToggle(container, el);
        dom.create({
            type:'h3',
            content: 'Hint:',
            parent: container
        })
        dom.create({
            type: 'textarea',
            value: el.text,
            parent: container,
            listeners: {
                input(evt) {
                    el.text = evt.target.value;
                    el.chDate = Date.now();
                }
            }
        })

        dom.create({
            type: 'p',
            classes: ['platzhalter', 'umbruch'],
            parent: container
        })
        content.minusParagraph(index, container)
        content.plusParagraph(index + 1, container)
        content.saveContent(container);

        content.timestamps(el, container);

        // Elemente, um den Typ und die Position zu steuern
        const containerControl = dom.create({
            classes: ['container', 'control'],
            parent: container
        })
        content.selectType(el, containerControl);
        content.moveUpDown(el, containerControl, index);
        content.visibilityToggle(el, containerControl);

    },

    // CARDS — Container mit beliebig vielen Karten
    cards(el, index) {
        const container = dom.create({
            classes: ['container', 'containerCards'],
            parent: settings.elements.containerContent
        })
        content.collapseToggle(container, el);

        dom.create({
            type: 'h5',
            content: 'Cards',
            parent: container
        })

        if (!el.cards) el.cards = [];

        // Karten einzeln bearbeiten (über dem Add-Button)
        el.cards.forEach((card, cardIndex) => {

            const cardContainer = dom.create({
                classes: ['container', 'cardEditor'],
                parent: container
            })

            dom.create({
                type: 'span',
                content: `Karte ${cardIndex + 1}`,
                parent: cardContainer,
                classes: ['cardLabel']
            })

            // Überschrift
            dom.create({
                type: 'input',
                value: card.title,
                parent: cardContainer,
                attr: { placeholder: 'Überschrift', type: 'text' },
                listeners: {
                    input(evt) {
                        card.title = evt.target.value;
                        el.chDate = Date.now();
                    }
                }
            })

            // Text
            dom.create({
                type: 'textarea',
                value: card.text,
                parent: cardContainer,
                attr: { placeholder: 'Text' },
                listeners: {
                    input(evt) {
                        card.text = evt.target.value;
                        el.chDate = Date.now();
                    }
                }
            })

            // Code
            dom.create({
                type: 'textarea',
                value: card.code,
                parent: cardContainer,
                attr: { placeholder: 'Code' },
                listeners: {
                    input(evt) {
                        card.code = evt.target.value;
                        el.chDate = Date.now();
                    }
                }
            })

            // Terminal
            dom.create({
                type: 'textarea',
                value: card.terminal,
                parent: cardContainer,
                attr: { placeholder: 'Terminal' },
                listeners: {
                    input(evt) {
                        card.terminal = evt.target.value;
                        el.chDate = Date.now();
                    }
                }
            })

            // Bild-Upload mit Vorschau
            if (card.filename) {
                dom.create({
                    type: 'img',
                    attr: { src: `/assets/img/uploads/${card.filename}` },
                    parent: cardContainer,
                    classes: 'contentImg'
                })
            }

            const myForm = dom.create({
                parent: cardContainer,
                type: 'form',
                listeners: {
                    submit(evt) { evt.preventDefault(); }
                }
            })
            dom.create({
                type: 'input',
                parent: myForm,
                attr: { type: 'file', name: 'upload' },
                listeners: {
                    change(evt) {
                        fetch('/uploadImg', {
                            method: 'post',
                            body: new FormData(myForm)
                        }).then(res => res.json()).then(res => {
                            if (res.status == 'ok') {
                                card.filename = res.filename;
                                el.chDate = Date.now();
                                content.renderPageContent(content.data);
                            }
                        }).catch(console.warn)
                    }
                }
            })

            // Karte löschen
            dom.create({
                type: 'button',
                content: 'Karte löschen',
                classes: ['rot'],
                parent: cardContainer,
                listeners: {
                    click() {
                        if (confirm('Karte wirklich löschen?')) {
                            el.cards.splice(cardIndex, 1);
                            el.chDate = Date.now();
                            content.renderPageContent(content.data);
                        }
                    }
                }
            })
        })

        // Button für eine neue Karte (unter den Karten)
        dom.create({
            type: 'button',
            content: '+ Neue Karte',
            classes: ['green'],
            parent: container,
            listeners: {
                click() {
                    el.cards.push({
                        title: '',
                        text: '',
                        code: '',
                        terminal: '',
                        filename: ''
                    });
                    el.chDate = Date.now();
                    content.renderPageContent(content.data);
                }
            }
        })

        dom.create({
            type: 'p',
            classes: ['platzhalter', 'umbruch'],
            parent: container
        })
        content.minusParagraph(index, container)
        content.plusParagraph(index + 1, container)
        content.saveContent(container);

        content.timestamps(el, container);

        // Elemente, um den Typ und die Position zu steuern
        const containerControl = dom.create({
            classes: ['container', 'control'],
            parent: container
        })
        content.selectType(el, containerControl);
        content.moveUpDown(el, containerControl, index);
        content.visibilityToggle(el, containerControl);
    },

    renderPageContent() {
        settings.elements.containerContent.innerHTML = '';

        const container = dom.create({
            classes: ['container', 'containerBtns'],
            parent: settings.elements.containerContent
        })

        content.plusParagraph(0, container);
        content.saveContent(container);
        // content.btnHTMLToSpecialChars(container);

        // Interval zum Speichern der Pagedaten
        if (settings.saveIntervalID !== false) {
            clearInterval(settings.saveIntervalID)
        }
        settings.saveIntervalID = setInterval(
            ajax.savePageFile,
            1000 * 60,
            content.data
        )

        settings.pageData.content.forEach((el, index) => {
            content[el.type](el, index);
        })

        content.setupDragAndDrop();
        content.applyClipboardMarks();
        if (!settings._clipListenerBound) {
            settings._clipListenerBound = true;
            window.addEventListener('clipboard:changed', () => content.applyClipboardMarks());
        }

    },

    // Markierungen (cut/copy) anhand des Clipboard-Status auf die Bloecke setzen
    applyClipboardMarks() {
        const blocks = [...settings.elements.containerContent.querySelectorAll(':scope > .container:not(.containerBtns)')];
        blocks.forEach((block, index) => {
            block.classList.remove('cut', 'copy');
            const el = settings.pageData.content[index];
            const item = el && settings.contentClipboard.find(i => i.pageId === settings.activePageID && i.uid === el.uid);
            if (item) block.classList.add(item.mode);
        });
    },

    // Drag & Drop aufsetzen: Bloecke verschiebbar + Drop-Zonen (oberhalb/unterhalb)
    setupDragAndDrop() {
        const blocks = [...settings.elements.containerContent.querySelectorAll(':scope > .container:not(.containerBtns)')];

        blocks.forEach((block, index) => {
            block.draggable = true;

            // Interaktive Elemente (Textfelder etc.) duerfen den Block nicht draggen:
            // bei mousedown draggable abschalten, bei mouseup wieder aktivieren
            block.addEventListener('mousedown', (evt) => {
                if (evt.target.closest('textarea, input, select, button, a, [contenteditable="true"]')) {
                    block.draggable = false;
                }
            });
            block.addEventListener('mouseup', () => {
                block.draggable = true;
            });

            block.addEventListener('dragstart', (evt) => {
                // Klick in Textfelder/Buttons darf keinen Drag starten
                const t = evt.target;
                if (t.closest('textarea, input, select, button, a, [contenteditable="true"]')) {
                    evt.preventDefault();
                    return;
                }
                evt.dataTransfer.setData('text/plain', JSON.stringify({ kind: 'move', index }));
                evt.dataTransfer.effectAllowed = 'move';
                block.classList.add('dragging');
            });
            block.addEventListener('dragend', () => {
                block.classList.remove('dragging');
                blocks.forEach(b => b.classList.remove('dropAbove', 'dropBelow'));
            });

            block.addEventListener('dragover', (evt) => {
                evt.preventDefault();
                const rect = block.getBoundingClientRect();
                const above = evt.clientY < rect.top + rect.height / 2;
                block.classList.toggle('dropAbove', above);
                block.classList.toggle('dropBelow', !above);
            });
            block.addEventListener('dragleave', () => {
                block.classList.remove('dropAbove', 'dropBelow');
            });

            block.addEventListener('drop', (evt) => {
                evt.preventDefault();
                block.classList.remove('dropAbove', 'dropBelow');
                const rect = block.getBoundingClientRect();
                const above = evt.clientY < rect.top + rect.height / 2;
                let target = above ? index : index + 1;
                const data = JSON.parse(evt.dataTransfer.getData('text/plain') || '{}');
                if (data.kind === 'move') {
                    content.moveContent(data.index, target);
                } else if (data.kind === 'clip') {
                    content.pasteFromClipboard(data.uid, target);
                }
            });
        });

        // Drop-Zone am Seitenende
        const endZone = dom.create({
            classes: ['dropEndZone'],
            parent: settings.elements.containerContent,
            content: 'Hier ablegen, um ans Seitenende einzufuegen',
            listeners: {
                dragover(evt) { evt.preventDefault(); endZone.classList.add('dropActive'); },
                dragleave() { endZone.classList.remove('dropActive'); },
                drop(evt) {
                    evt.preventDefault();
                    endZone.classList.remove('dropActive');
                    const data = JSON.parse(evt.dataTransfer.getData('text/plain') || '{}');
                    const target = settings.pageData.content.length;
                    if (data.kind === 'move') {
                        content.moveContent(data.index, target);
                    } else if (data.kind === 'clip') {
                        content.pasteFromClipboard(data.uid, target);
                    }
                }
            }
        });
    }

}

export default content;