'use strict';

import dom from './dom.js';
import settings from './settings.js';
import ajax from './ajax.js';
import helpers from './helpers.js';
import {marked} from './libraries/marked.esm.js';

const els = settings.elements;
const parent = dom.$('main');

const components = {
    setActiveLink() {
        dom.$$('.link').forEach(link => {
            link.classList.remove('current')
            link.classList.remove('open')
        });
        const currentLink = dom.$('.id_' + settings.currentID);
        currentLink.classList.add('current');

        // Alle Elternelemente ggf öffen
        const openLink = el => {

            // öffnen, falls es ein link-Element ist
            if (el.classList.contains('link')) el.classList.add('open');

            // Eltern-Element prüfen
            if (el.parentElement) openLink(el.parentElement);
        }
        openLink(currentLink);
    },

    setTitle() {
        let page = helpers.deepSearch(settings.pages, 'id', settings.currentID);
        settings.currentPageName = page.title;
        dom.$('title').innerHTML = page.title;
    },

    // NAVIGATION
    navLink(page, parent, callback) {
        // console.log(parent);
        const container = dom.create({
            classes: ['link', 'id_' + page.id],
            parent,
        })
        // console.log(settings.currentID, page.id);

        container.dataset.page_id = page.id;

        const elLink = dom.create({
            type: 'a',
            content: page.title,
            parent: container,
            listeners: {
                click(evt) {
                    evt.stopPropagation();
                    settings.currentID = page.id;
                    // settings.currentPageName = page.title;

                    // Links öffnen
                    components.setTitle();
                    components.setActiveLink();

                    // Adressleiste anpassen
                    window.history.pushState(null, null, `?id=${page.id}`);

                    callback(page.id, page.showContentOf);
                }
            }
        })

        dom.create({
            classes: ['inPageLinks'],
            parent: container
        })

        const containerChildren = dom.create({
            classes: ['children'],
            parent: container
        })

        return {container, elLink, containerChildren};
    },

    linkExtender(parent) {
        const container = dom.create({
            classes: ['extender'],
            parent
        })
        dom.create({
            // content: '+',
            classes: ['iconPlus'],
            parent: container
        })
        dom.create({
            // content: '-',
            classes: ['iconMinus'],
            parent: container
        })
        // Die Klasse wird in der index.js umgeschaltet
        return container;
    },

    // CONTENT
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

    paragraph(content) {
        // Erst literales \n in echte Zeilenumbrüche umwandeln, dann parsen:
        // So bleiben Zeilenanfänge für Markdown (Überschriften, Listen) erhalten.
        // breaks:true wandelt einfache Zeilenumbrüche im Fließtext wieder in <br> um.
        let text = content.text.replaceAll('\\n', '\n');

        const container = dom.create({
            classes: ['container', 'paragraph'],
            parent
        })

        dom.create({
            type: 'div',
            parent: container,
            content: marked.parse(text, { breaks: true })
        })

        components.timestamps(content, container);

    },

    code(content) {
        // let text = content.text;
        let text = content.text.replaceAll('\t', '');
        text = text.replaceAll(' ', '&nbsp;');
        text = text.replaceAll('\n', '<br />');
        const container = dom.create({
            classes: ['container', 'code'],
            parent
        })

        // console.log(text);

        const elText = dom.create({
            type: 'p',
            parent: container,
            content: text,
            dataset: {
                content: text
            }
            // textContent: text,
        })

        // Kopier-Button für den Code-Block
        const copyButton = dom.create({
            type: 'button',
            parent: container,
            content: '📋 Kopieren',
            classes: ['copyButton'],
            listeners: {
                click() {
                    // Text aus dem data-content Attribut verwenden (ohne HTML-Formatierung)
                    const textToCopy = elText.dataset.content
                        .replaceAll('&nbsp;', ' ')
                        .replaceAll('&lt;', '<')
                        .replaceAll('<br />', '\n');
                    navigator.clipboard.writeText(textToCopy).then(
                        () => {
                            // Visuelles Feedback
                            copyButton.textContent = '✅ Kopiert!';
                            copyButton.classList.add('copied');

                            // Nach 2 Sekunden zurücksetzen
                            setTimeout(() => {
                                copyButton.textContent = '📋 Kopieren';
                                copyButton.classList.remove('copied');
                            }, 2000);
                        }
                    )
                }
            }
        })


// settings.observerTextWriting.observe(elText);

        components.timestamps(content, container);

    },

    terminal(content) {
        // let text = content.text;
        let text = content.text.replaceAll('\t', '');
        text = text.replaceAll(' ', '&nbsp;');
        text = text.replaceAll('\n', '<br />');
        const container = dom.create({
            classes: ['container', 'terminal'],
            parent
        })

        // console.log(text);

        dom.create({
            type: 'p',
            parent: container,
            content: text,
            // textContent: text,
        })

        components.timestamps(content, container);

    }
    ,

    header(content) {
        // console.log('header', content);

        const container = dom.create({
            type: 'h2',
            content: content.text,
            parent
        })

        dom.create({
            type: 'p',
            content: content.text.length + ' Zeichen',
            // parent: container
        })

        return container;
    }
    ,

    subheader(content) {
        // console.log('subheader', content);

        const container = dom.create({
            type: 'h3',
            content: content.text,
            parent
        })

        dom.create({
            type: 'p',
            content: content.text.length + ' Zeichen',
            // parent: container
        })

        return container;
    }
    ,

    image(content) {
        const container = dom.create({
            parent,
            classes: ['container', 'image']
        })
        
        // Modal-Button hinzufügen
        const modalButton = dom.create({
            type: 'button',
            parent: container,
            content: '🔍 Bild vergrößern',
            classes: ['modalButton'],
            listeners: {
                click() {
                    // Neue imageModal-Komponente verwenden
                    components.imageModal(
                        `/assets/img/uploads/${content.filename}`,
                        content.subtext || ''
                    );
                }
            }
        });

        const elImage = dom.create({
            type: 'img',
            parent: container,
            attr: {
                src: `/assets/img/uploads/${content.filename}`
            },
            classes: ['contentImage']
        })

        // Bildbreite eintragen
        // console.log(content.width);
        if (content.width) elImage.setAttribute('width', String(content.width));

        if (content.subtext) {
            dom.create({
                parent: container,
                type: 'p',
                content: content.subtext
            })
        }

        components.timestamps(content, container);
    }
    ,

    imageModal(imageSrc, caption = '') {
        // Modal-Dialog erstellen
        const modal = dom.create({
            type: 'dialog',
            parent: document.body,
            classes: ['imageModal']
        });

        // Modal-Inhalt
        const modalContent = dom.create({
            parent: modal,
            classes: ['modalContent']
        });

        // Schließen-Button
        const closeButton = dom.create({
            type: 'button',
            parent: modalContent,
            content: '✕',
            classes: ['modalCloseButton'],
            listeners: {
                click() {
                    modal.close();
                    modal.remove();
                }
            }
        });

        // Bild im Modal
        const modalImage = dom.create({
            type: 'img',
            parent: modalContent,
            attr: {
                src: imageSrc,
                alt: caption || 'Vergrößerte Bildansicht'
            },
            classes: ['modalImage']
        });

        // Bildtext im Modal
        if (caption) {
            dom.create({
                parent: modalContent,
                type: 'p',
                content: caption,
                classes: ['modalImageCaption']
            });
        }

        // Modal öffnen
        modal.showModal();

        // Modal schließen beim Klick auf den Hintergrund
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.close();
                modal.remove();
            }
        });

        // Modal schließen mit Escape-Taste
        modal.addEventListener('close', () => {
            modal.remove();
        });

        return modal;
    }
    ,

// Elemente für Linksammlungen im Content
    links(content) {
        const container = dom.create({
            parent,
            classes: ['container', 'links']
        })
        // console.log(content);
        content.links.forEach(link => {
            dom.create({
                type: 'a',
                parent: container,
                content: `${link.title} (<b>${link.url}</b>)`,
                attr: {
                    href: link.url,
                    target: '_blank'
                }
            })
        })

        components.timestamps(content, container);
    }
    ,

    hint(content) {
        // Wie paragraph: erst literales \n in echte Zeilenumbrüche umwandeln, dann Markdown parsen
        let text = content.text.replaceAll('\\n', '\n');

        const container = dom.create({
            classes: ['container', 'hint'],
            parent
        })

        dom.create({
            type: 'div',
            parent: container,
            content: marked.parse(text, { breaks: true })
        })

        dom.create({
            classes: ['icon', 'hint'],
            parent: container,
            content: '!'
        })
        // components.timestamps(content, container);

    }
    ,

    funfact(content) {
        // Wie paragraph: erst literales \n in echte Zeilenumbrüche umwandeln, dann Markdown parsen
        let text = content.text.replaceAll('\\n', '\n');

        const container = dom.create({
            classes: ['container', 'funfact'],
            parent
        })

        dom.create({
            type: 'div',
            parent: container,
            content: marked.parse(text, { breaks: true })
        })

        dom.create({
            classes: ['icon', 'funfact'],
            parent: container
        })
        // components.timestamps(content, container);

    }
    ,

    // CARDS — Container mit Card-Elementen; pro Karte nur vorhandene Inhalte rendern
    cards(content) {

        const container = dom.create({
            parent,
            classes: ['container', 'cards']
        })

        const grid = dom.create({
            parent: container,
            classes: ['cardsGrid']
        })

        ;(content.cards || []).forEach(card => {

            const elCard = dom.create({
                parent: grid,
                classes: ['card']
            })

            // Bild oben, falls vorhanden
            if (card.filename) {
                dom.create({
                    type: 'img',
                    parent: elCard,
                    attr: { src: `/assets/img/uploads/${card.filename}` },
                    classes: ['cardImage']
                })
            }

            if (card.title) {
                dom.create({
                    type: 'h3',
                    parent: elCard,
                    content: card.title,
                    classes: ['cardTitle']
                })
            }

            if (card.text) {
                let text = card.text.replaceAll('\\n', '\n');
                dom.create({
                    type: 'div',
                    parent: elCard,
                    content: marked.parse(text, { breaks: true }),
                    classes: ['cardText']
                })
            }

            if (card.code) {
                let text = card.code.replaceAll('\t', '');
                text = text.replaceAll(' ', '&nbsp;');
                text = text.replaceAll('\n', '<br />');
                const codeContainer = dom.create({
                    parent: elCard,
                    classes: ['container', 'code', 'cardCode']
                })
                const elText = dom.create({
                    type: 'p',
                    parent: codeContainer,
                    content: text,
                    dataset: { content: text }
                })
                const copyButton = dom.create({
                    type: 'button',
                    parent: codeContainer,
                    content: '📋 Kopieren',
                    classes: ['copyButton'],
                    listeners: {
                        click() {
                            const textToCopy = elText.dataset.content
                                .replaceAll('&nbsp;', ' ')
                                .replaceAll('&lt;', '<')
                                .replaceAll('<br />', '\n');
                            navigator.clipboard.writeText(textToCopy).then(() => {
                                copyButton.textContent = '✅ Kopiert!';
                                copyButton.classList.add('copied');
                                setTimeout(() => {
                                    copyButton.textContent = '📋 Kopieren';
                                    copyButton.classList.remove('copied');
                                }, 2000);
                            })
                        }
                    }
                })
            }

            if (card.terminal) {
                let text = card.terminal.replaceAll('\t', '');
                text = text.replaceAll(' ', '&nbsp;');
                text = text.replaceAll('\n', '<br />');
                const termContainer = dom.create({
                    parent: elCard,
                    classes: ['container', 'terminal', 'cardTerminal']
                })
                dom.create({
                    type: 'p',
                    parent: termContainer,
                    content: text
                })
            }
        })

        components.timestamps(content, container);
    }
    ,

// Element, das die letzten Änderungen anzeigen soll
    lastChanges(callback) {

        dom.create({
            type: 'h3',
            content: `Änderungen der letzten ${settings.daysToBeNew} Tage`,
            parent
        })
        const container = dom.create({
            parent,
            classes: ['container', 'image']
        })

        settings.lastChanges.forEach(page => {
            // console.log(page);
            let containerLink = dom.create({
                type: 'p',
                parent: container,
                content: `${page.title} (${page.lastChange} Tag${page.lastChange == 1 ? '' : 'e'})`,
                classes: ['innerLink', 'transit'],
                listeners: {
                    click(evt) {
                        // ajax.loadContents(page.id)
                        evt.stopPropagation();
                        settings.currentID = page.id;
                        // settings.currentPageName = page.title;

                        // Links öffnen
                        components.setTitle();
                        components.setActiveLink();

                        // Adressleiste anpassen
                        window.history.pushState(null, null, `?id=${page.id}`);

                        callback(page.id);
                    }
                }
            })

        })

    }
    ,

    suche(callback) {
        // suche
        const inputSearch = dom.create({
            type: 'input',
            parent: els.containerSearch,
            attr: {
                placeholder: 'Suchstring'
            },
            listeners: {
                input: () => callback(inputSearch.value)
            }
        })

        // SendButton
        dom.create({
            type: 'button',
            parent: els.containerSearch,
            content: 'send',
            listeners: {
                click: () => callback(inputSearch.value)
            }
        })
    }
    ,

// Ergebnisse der Suche
    searchResults(found, searchVal, callback) {

        found.forEach(page => {
            let count = JSON.stringify(page);
            count = count.toLowerCase()
            count = count.split(searchVal.toLowerCase()).length - 1
            page.count = count;
        })

        found.sort((a, b) => b.count - a.count)

        // console.log(found, searchVal);

        found.forEach(page => {
            const containerLink = dom.create({
                parent: els.containerSearchResults,
                classes: ['link'],
                /*
                attr: {
                    href: `/?id=${page.id}`
                }
                */
                listeners: {
                    click() {
                        callback(page.id)
                    }
                }
            })
            dom.create({
                type: 'h4',
                content: page.title,
                parent: containerLink
            })
            dom.create({
                content: `Fundstellen: ${page.count}`,
                parent: containerLink
            })


        })
    }
    ,

    // ===== PAGE SEARCH (Volltextsuche auf der geöffneten Seite) =====
    pageSearch() {
        // Alten Container entfernen, falls vorhanden
        const old = dom.$('.pageSearchContainer');
        if (old) old.remove();

        const subnavInner = els.subnav;

        const container = dom.create({
            parent: subnavInner,
            classes: ['pageSearchContainer']
        });

        const input = dom.create({
            type: 'input',
            parent: container,
            attr: {
                placeholder: 'Auf dieser Seite suchen…',
                type: 'text'
            },
            classes: ['pageSearchInput'],
            listeners: {
                input: () => components.performPageSearch(input.value)
            }
        });

        // Clear-Button: Eingabefeld leeren
        dom.create({
            type: 'button',
            parent: container,
            content: '✕',
            classes: ['pageSearchClear'],
            attr: { title: 'Suche leeren' },
            listeners: {
                click() {
                    input.value = '';
                    components.performPageSearch('');
                    input.focus();
                }
            }
        });

        dom.create({
            parent: container,
            classes: ['pageSearchCount'],
            content: ''
        });

        dom.create({
            parent: container,
            classes: ['pageSearchResults']
        });
    }
    ,

    clearHighlights() {
        dom.$$('main mark.searchHit').forEach(mark => {
            const parent = mark.parentNode;
            parent.replaceChild(document.createTextNode(mark.textContent), mark);
            parent.normalize();
        });
    }
    ,

    highlightInDOM(term) {
        components.clearHighlights();
        if (!term || term.length < 2) return 0;

        const main = dom.$('main');
        if (!main) return 0;

        const walker = document.createTreeWalker(main, NodeFilter.SHOW_TEXT, {
            acceptNode(node) {
                const p = node.parentElement;
                if (!p) return NodeFilter.FILTER_REJECT;
                if (p.closest('script, style, .timestamps, .copyButton, .modalButton')) return NodeFilter.FILTER_REJECT;
                return node.textContent.toLowerCase().includes(term.toLowerCase())
                    ? NodeFilter.FILTER_ACCEPT
                    : NodeFilter.FILTER_REJECT;
            }
        });

        const nodes = [];
        while (walker.nextNode()) nodes.push(walker.currentNode);

        let count = 0;
        const lowerTerm = term.toLowerCase();

        nodes.forEach(node => {
            const text = node.textContent;
            const lowerText = text.toLowerCase();
            let idx = lowerText.indexOf(lowerTerm);
            if (idx === -1) return;

            const frag = document.createDocumentFragment();
            let lastIdx = 0;
            while (idx !== -1) {
                if (idx > lastIdx) {
                    frag.appendChild(document.createTextNode(text.substring(lastIdx, idx)));
                }
                const mark = document.createElement('mark');
                mark.className = 'searchHit';
                mark.dataset.hitIndex = count;
                mark.textContent = text.substring(idx, idx + term.length);
                frag.appendChild(mark);
                count++;
                lastIdx = idx + term.length;
                idx = lowerText.indexOf(lowerTerm, lastIdx);
            }
            if (lastIdx < text.length) {
                frag.appendChild(document.createTextNode(text.substring(lastIdx)));
            }
            node.parentNode.replaceChild(frag, node);
        });

        return count;
    }
    ,

    performPageSearch(term) {
        // Vorherige Ergebnisse löschen
        const resultsEl = dom.$('.pageSearchResults');
        const countEl = dom.$('.pageSearchCount');
        if (resultsEl) resultsEl.innerHTML = '';
        if (countEl) countEl.textContent = '';

        if (!term || term.length < 2) {
            components.clearHighlights();
            return;
        }

        // Treffer im Roh-Text der Seite sammeln (für Kontextanzeige)
        const lowerTerm = term.toLowerCase();
        const hits = [];
        settings.page.content.forEach((block, blockIdx) => {
            if (!block.text) return;
            const text = block.text;
            const lowerText = text.toLowerCase();
            let idx = lowerText.indexOf(lowerTerm);
            while (idx !== -1) {
                hits.push({
                    blockIdx,
                    blockType: block.type,
                    before: text.substring(Math.max(0, idx - 20), idx),
                    match: text.substring(idx, idx + term.length),
                    after: text.substring(idx + term.length, idx + term.length + 20)
                });
                idx = lowerText.indexOf(lowerTerm, idx + term.length);
            }
        });

        // DOM markieren und Anzahl ermitteln
        const domCount = components.highlightInDOM(term);

        // Anzahl anzeigen
        if (countEl) {
            countEl.textContent = domCount > 0 ? `${domCount} Treffer` : 'keine Treffer';
        }

        // Ergebnisliste: nur wenn weniger als 10 Hits
        if (resultsEl && hits.length > 0 && hits.length < 10) {
            hits.forEach((hit, i) => {
                const item = dom.create({
                    parent: resultsEl,
                    classes: ['pageSearchResultItem'],
                    listeners: {
                        click() {
                            const mark = dom.$(`main mark.searchHit[data-hit-index="${i}"]`);
                            if (mark) {
                                mark.scrollIntoView({ behavior: 'smooth', block: 'center' });
                                mark.classList.add('searchHitActive');
                                setTimeout(() => mark.classList.remove('searchHitActive'), 1500);
                            }
                        }
                    }
                });
                dom.create({
                    parent: item,
                    type: 'span',
                    classes: ['pageSearchContext'],
                    content: `…${hit.before}`
                });
                dom.create({
                    parent: item,
                    type: 'span',
                    classes: ['pageSearchMatch'],
                    content: hit.match
                });
                dom.create({
                    parent: item,
                    type: 'span',
                    classes: ['pageSearchContext'],
                    content: `${hit.after}…`
                });
            });
        } else if (resultsEl && hits.length >= 10) {
            dom.create({
                parent: resultsEl,
                classes: ['pageSearchResultItem', 'pageSearchHint'],
                content: `${hits.length} Treffer – bitte Suche einschränken`
            });
        }
    }
    ,

    contents() {
        parent.innerHTML = '';

        // Im Menü den richtigen Link auf 'current' setzen
        components.setActiveLink();
        components.setTitle();

        let inPageLinks = dom.$('.current>.inPageLinks');
        inPageLinks.innerHTML = '';
        els.subnav.innerHTML = '';

        dom.create({
            type: 'h1',
            content: settings.currentPageName,
            parent: parent
        })

        settings.page.content.forEach(
            content => {
                // Versteckte Elemente nicht rendern (Default: sichtbar, wenn "hidden" fehlt)
                if (content.hidden === true) return;
                // console.log(content.type);
                const contentEl = components[content.type](content);

                // Links zu den Überschriften ins Submenü einfügen
                if (content.type == 'header' || content.type == 'subheader') {
                    // Submenü füllen
                    const containerLink = dom.create({
                        parent: els.subnav,
                        classes: ['inPageLink']
                    })

                    // Content füllen
                    dom.create({
                        parent: containerLink,
                        content:
                        // Nur die ersten Zeichen sollen sichtbar sein
                            (content.text.length < settings.maxLengthInPageHeader)
                                ? content.text
                                : content.text.substr(0, settings.maxLengthInPageHeader - 2) + '...',
                        type: 'a',
                        listeners: {
                            click(evt) {
                                // console.log(contentEl);
                                contentEl.scrollIntoView();
                                document.documentElement.scrollTop -= 50;
                            }
                        }
                    })
                }
            }
        )

        // Page-Suche (Volltext auf dieser Seite) einbauen
        components.pageSearch();
    }
}

export default components;