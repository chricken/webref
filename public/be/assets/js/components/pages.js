'use strict';

import dom from '/assets/js/dom.js';
import ajax from '../ajax.js';
import settings from '../settings.js';

class Page {
    constructor({
                    parent = ''
                }) {
        let id = (Math.random() * 1e17).toString(36);
        while (settings.pages.find(val => val.id == id)) {
            id = (Math.random() * 1e17).toString(36);
        }

        this.id = id;
        this.author = '';
        this.crDate = Date.now();
        this.chDate = Date.now();
        this.overview = '';
        this.parent = parent;
        this.title = '';
        this.visible = false;
    }
}

const pages = {
    createNewPage(newIndex, parentID, callback) {
        // Neue Seite erzeugen
        let newPage = new Page({
            parent: parentID
        });
        localStorage.setItem('activePageID', newPage.id);
        // Neue Seitendatei anlegen
        ajax.createPageFile(newPage.id);

        // Neue Seite in Liste eintragen
        settings.pages.splice(newIndex, 0, newPage);

        // Pages sichern, dann neu rendern
        ajax.savePages().then(
            result => {
                callback(result)
            }
        ).then(
            () => {
                let el = settings.pagesStructured[newPage.id].container;
                el.classList.add('open');
                el.querySelector('.inputHeader').focus();
            }
        )
    },

    pageDetails({
                    parent = false,
                    page = {},
                } = {}) {

        // Container für Details, die ausgeblendet werden können
        const details = dom.create({
            parent,
            classes: ['details']
        })

        // Opener
        dom.create({
            type: 'span',
            parent: details,
            content: '⯈',
            classes: ['opener', 'transit'],
            listeners: {
                click(evt) {
                    evt.stopPropagation();
                    pages.setOpened(page.id, parent);
                }
            }
        })

        // Title
        dom.create({
            parent: details,
            type: 'input',
            value: page.title,
            classes: ['inputHeader'],
            attr: {
                type: 'text'
            },
            listeners: {
                input(evt) {
                    page.title = evt.target.value;
                    page.chDate = Date.now();
                },
                change() {
                    ajax.savePages();
                }
            }
        })

        // ID
        dom.create({
            classes: ['info'],
            content: `ID: ${page.id}`,
            parent: details
        })

        // Zeige Inhalt von anderer Seite
        dom.create({
            type: 'span',
            parent: details,
            content: 'Zeige Inhalt von: '
        })

        // Das Select-Feld braucht zu lange, weil sich die Anzahl der zu rendernden Optionsfelder quadratisch vergrößert
        /*let elSelectShowContentOf = dom.create({
            type: 'select',
            parent: details,
            listeners: {
                change() {
                    console.log(elSelectShowContentOf.value);
                    page.showContentOf = elSelectShowContentOf.value;
                }
            }
        })*/
        let elInputShowContentOf = dom.create({
            type: 'input',
            parent: details,
            listeners: {
                change() {
                    console.log(elInputShowContentOf.value);
                    page.showContentOf = elInputShowContentOf.value || null;
                }
            }
        })

        // Filter für "Zeige Inhalt von Seite"
        dom.create({
            type: 'input',
            classes: ['showActive'],
            attr: {
                type: 'text',
                placeholder: 'Filter',
            },
            parent: details,
            listeners: {
                input(evt) {
                    let val = evt.target.value;
                    let pages = settings.pages.filter(page => {
                        if (page.id.includes(val))
                            return true;
                        if (page.title.toLowerCase().includes(val.toLowerCase()))
                            return true;
                        return false;
                    });
                    // console.log(pages);
                    fillPages(pages);
                }
            }
        })

        // Option für "keine Seite gewählt"
/*        dom.create({
            type: 'option',
            parent: elSelectShowContentOf,
            content: 'keine',
            attr: {
                value: ''
            },
        })*/


        // fillPages([...settings.pages])

        if (page.showContentOf && page.showContentOf != '') {
            elInputShowContentOf.value = page.showContentOf;
        }


        // CreationDate
        dom.create({
            classes: ['info'],
            content: `Creation Date: ${new Date(page.crDate).toLocaleString()}`,
            parent: details
        })

        // Change Date
        dom.create({
            classes: ['info'],
            content: `Last Change: ${new Date(page.chDate).toLocaleString()}`,
            parent: details
        })

        // Checkbox Visible
        const containerCB = dom.create({
            class: ['cb'],
            parent: details
        })

        dom.create({
            type: 'span',
            parent: containerCB,
            content: 'Is Visible?'
        })

        let cbVisible = dom.create({
            type: 'input',
            parent: containerCB,
            attr: {
                type: 'checkbox',
            },
            listeners: {
                change(evt) {
                    page.visible = evt.target.checked;
                    page.chDate = Date.now();
                    ajax.savePages();
                }
            }
        })
        if (page.visible) cbVisible.checked = true;
        return details
    },

    // Drag & Drop: Seite verschieben (Shift = Kopie)
    // Offen-Status (aufgeklappt) umschalten und persistent merken
    setOpened(pageId, container) {
        const opened = container.classList.toggle('opened');
        if (opened) {
            if (!settings.openedPages.includes(pageId)) settings.openedPages.push(pageId);
        } else {
            settings.openedPages = settings.openedPages.filter(id => id !== pageId);
        }
        localStorage.setItem('openedPages', JSON.stringify(settings.openedPages));
        return opened;
    },

    isDescendantOf(id, ancestorId) {
        let guard = 0;
        let cur = settings.pages.find(p => p.id === id);
        while (cur && cur.parent && guard++ < 1000) {
            if (cur.parent === ancestorId) return true;
            cur = settings.pages.find(p => p.id === cur.parent);
        }
        return false;
    },

    pageDragStart(evt, page, container) {
        // nur der innerste Container ist die Drag-Quelle (dragstart bubbelt!)
        if (evt.target.closest('.containerPage') !== container) return;
        evt.stopPropagation();
        // Klick in Felder/Buttons darf keinen Drag starten
        const t = evt.target;
        if (t.closest('input, textarea, select, button, a, [contenteditable="true"]')) {
            evt.preventDefault();
            return;
        }
        settings.dragPageID = page.id;
        evt.dataTransfer.setData('text/plain', JSON.stringify({ kind: 'page', id: page.id }));
        evt.dataTransfer.effectAllowed = 'copyMove'; // sonst blockiert der Browser Strg-Drop (🚫) und drop feuert nicht
        container.classList.add('dragging');
    },

    pageDragOver(evt, page, container) {
        // nur der innerste Container reagiert (Verschachtelung)
        if (evt.target.closest('.containerPage') !== container) return;
        const draggedId = settings.dragPageID;
        if (!draggedId) return;
        // Nicht auf sich selbst oder in eigene Kinder ablegen
        if (draggedId === page.id || pages.isDescendantOf(page.id, draggedId)) {
            evt.dataTransfer.dropEffect = 'none';
            return;
        }
        evt.preventDefault();
        evt.dataTransfer.dropEffect = evt.ctrlKey ? 'copy' : 'move';
        document.body.classList.toggle('copyDrag', evt.ctrlKey);
        const rect = container.getBoundingClientRect();
        const EDGE = 8; // px: so viel Rand oben/unten = dazwischen einfuegen
        const above = evt.clientY - rect.top < EDGE;
        const below = rect.bottom - evt.clientY < EDGE;
        container.classList.toggle('dropAbove', above);
        container.classList.toggle('dropBelow', below);
        container.classList.toggle('dropInto', !above && !below);
    },

    pageDrop(evt, targetPage, targetIndex, container, renderPages) {
        evt.preventDefault();
        evt.stopPropagation();
        document.body.classList.remove('copyDrag');
        container.classList.remove('dropAbove', 'dropBelow', 'dropInto');
        const draggedId = settings.dragPageID || JSON.parse(evt.dataTransfer.getData('text/plain') || '{}').id;
        if (!draggedId) return;
        const rect = container.getBoundingClientRect();
        const EDGE = 8;
        const zone = (evt.clientY - rect.top < EDGE) ? 'above' : (rect.bottom - evt.clientY < EDGE ? 'below' : 'into');
        if (evt.ctrlKey) {
            pages.copyPage(draggedId, targetPage, zone, renderPages);
        } else {
            pages.movePage(draggedId, targetPage, zone, renderPages);
        }
    },

    // Einfuege-Index + neue Parent-ID fuer eine Drop-Zone bestimmen
    dropTarget(dragged, targetPage, zone) {
        if (zone === 'into') {
            // als ERSTES Kind der Zielseite einhaengen (direkt nach dem Eltern-Eintrag)
            return { newIndex: settings.pages.indexOf(targetPage) + 1, newParent: targetPage.id };
        }
        return {
            newIndex: settings.pages.indexOf(targetPage) + (zone === 'below' ? 1 : 0),
            newParent: targetPage.parent
        };
    },

    movePage(draggedId, targetPage, zone, renderPages) {
        const dragged = settings.pages.find(p => p.id === draggedId);
        if (!dragged) return;
        settings.pages = settings.pages.filter(p => p !== dragged);
        const { newIndex, newParent } = pages.dropTarget(dragged, targetPage, zone);
        dragged.parent = newParent;
        delete dragged.moveMe;
        settings.pages.splice(newIndex, 0, dragged);
        ajax.savePages().then(renderPages);
    },

    copyPage(draggedId, targetPage, zone, renderPages) {
        const src = settings.pages.find(p => p.id === draggedId);
        if (!src) return;
        const newPage = new Page({ parent: false });
        newPage.title = (src.title || 'Seite') + ' (Kopie)';
        newPage.overview = src.overview || '';
        newPage.visible = src.visible === true;
        newPage.author = src.author || '';
        ajax.getSinglePageById(draggedId).then(res => {
            const payload = res.payload || { content: [] };
            ajax.createPageFile(newPage.id)
                .then(() => ajax.savePageFileById(newPage.id, payload))
                .then(() => {
                    const { newIndex, newParent } = pages.dropTarget(newPage, targetPage, zone);
                    newPage.parent = newParent;
                    settings.pages.splice(newIndex, 0, newPage);
                    ajax.savePages().then(renderPages);
                });
        });
    },

    pageContainer({
                      parent = false,
                      page = {},
                      index = false,
                      renderPages = () => {
                      },
                  } = {}) {


        // Container für einen Menüeintrag
        const container = dom.create({
            parent,
            classes: ['container', 'containerPage'],
            listeners: {
                click(evt) {
                    evt.stopPropagation();
                    dom.$$('aside .containerPage').forEach(el => {
                        el.classList.remove('open')
                    })
                    container.classList.add('open');
                    settings.activePageID = page.id;
                    localStorage.setItem('activePageID', page.id);
                    ajax.openSinglePage();
                },
                mouseenter(evt) {
                    evt.stopPropagation();
                    container.classList.add('hover')
                },
                mouseleave(evt) {
                    dom.$('aside .containerPage')
                    evt.stopPropagation();
                    container.classList.remove('hover')
                },
                dragstart(evt) {
                    pages.pageDragStart(evt, page, container);
                },
                dragend(evt) {
                    document.body.classList.remove('copyDrag');
                    container.classList.remove('dragging', 'dropAbove', 'dropBelow', 'dropInto');
                    settings.dragPageID = false;
                },
                dragover(evt) {
                    pages.pageDragOver(evt, page, container);
                },
                dragleave(evt) {
                    container.classList.remove('dropAbove', 'dropBelow', 'dropInto');
                },
                drop(evt) {
                    pages.pageDrop(evt, page, index, container, renderPages);
                }
            },
            attr: {
                'data-pageid': page.id,
                draggable: 'true'
            }
        })

        // container.style.borderLeftColor = `hsl(${~~(Math.random()*360)},100%,40%)`;

        dom.create({
            parent: container,
            classes: ['kante']
        })

        page.visible || container.classList.add('hidden');

        // Title
        const header = dom.create({
            parent: container,
            classes: ['divHeader'],
        })

        // Opener
        dom.create({
            type: 'span',
            parent: header,
            content: '⯈',
            classes: ['opener', 'transit'],
            listeners: {
                click(evt) {
                    evt.stopPropagation();
                    pages.setOpened(page.id, container);
                }
            }
        })

        dom.create({
            type: 'span',
            parent: header,
            content: page.title,
            classes: ['headerContent']
        })

        let details = pages.pageDetails({
            parent: container,
            page
        })

        // Buttons
        let containerBtns = dom.create({
            parent: details
        })

        let btnSave = dom.create({
            type: 'button',
            parent: containerBtns,
            content: '🖫',
            classes: ['btnHighlight'],
            listeners: {
                click(evt) {
                    evt.stopPropagation();
                    ajax.savePages().then(
                        renderPages
                    )
                }
            }
        })

        // Andere Buttons
        containerBtns = dom.create({
            content: 'Erzeugen: ',
            classes: ['containerBtns', 'btnShy'],
            parent: container
        })

        // Neue Page ÜBER dieser
        dom.create({
            type: 'button',
            parent: containerBtns,
            content: '⇗',
            classes: ['btnShy'],
            listeners: {
                click(evt) {
                    evt.stopPropagation();
                    pages.createNewPage(index, page.parent, renderPages);
                }
            }
        })

        // Neue Seite UNTER dieser
        dom.create({
            type: 'button',
            parent: containerBtns,
            content: '⇘',
            classes: ['btnShy'],
            listeners: {
                click(evt) {
                    evt.stopPropagation();
                    pages.createNewPage(index + 1, page.parent, renderPages);
                }
            }
        })

        // Neue Seite IN dieser
        dom.create({
            type: 'button',
            parent: containerBtns,
            content: '⇒',
            classes: ['btnShy'],
            listeners: {
                click(evt) {
                    evt.stopPropagation();
                    pages.createNewPage(index + 1, page.id, renderPages);
                }
            }
        })

        // Diese Seite entfernen
        dom.create({
            type: 'button',
            parent: containerBtns,
            content: '✖',
            classes: ['btnShy'],
            listeners: {
                click(evt) {
                    evt.stopPropagation();
                    if (confirm(`Seite "${page.title}" wirklich löschen?\nACHTUNG: Diese Aktion kann nicht zurückgenommen werden!`)) {
                        settings.pages.splice(index, 1);
                        ajax.savePages().then(
                            renderPages
                        );
                    }
                }
            }
        })


        // Kinder-Elemente
        let elChildren = dom.create({
            parent: container,
            classes: ['childrenContainer']
        })

        return {container, elChildren};

    }
}

export default pages;