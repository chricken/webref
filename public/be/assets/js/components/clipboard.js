'use strict';

import dom from '/assets/js/dom.js';

import settings from '../settings.js';
import ajax from '/be/assets/js/ajax.js';

// Floating-Panel fuer kopierte/ausgeschnittene Inhaltselemente.
// Eintraege: { uid, pageId, index, preview, mode }
const clipboard = {

    panel: null,
    list: null,

    init() {
        this.panel = dom.create({
            classes: ['clipboardPanel'],
            parent: document.body,
            attr: { draggable: 'false' }
        })
        dom.create({
            parent: this.panel,
            classes: ['clipboardTitle'],
            content: 'Zwischenablage'
        })
        this.list = dom.create({
            parent: this.panel,
            classes: ['clipboardList']
        })
        this.render()
    },

    // Vorschau-Text aus einem Content-Element ableiten
    previewOf(el) {
        let text = ''
        if (!el) return '(leer)'
        if (el.text) text = el.text
        else if (el.type === 'links' && el.links) text = el.links.map(l => l.title || l.url).join(', ')
        else if (el.type === 'image') text = el.filename || ''
        else if (el.type === 'cards' && el.cards) text = el.cards.map(c => c.title || c.text || '').join(', ')
        else text = el.type || ''
        text = text.replace(/\s+/g, ' ').trim()
        if (text.length > 60) text = text.substring(0, 60) + '…'
        return text || '(leer)'
    },

    add(pageId, index, mode) {
        const el = settings.pageData.content[index]
        if (!el) return
        // Persistente uid am Inhaltselement vergeben, damit die Referenz index-unabhaengig bleibt
        if (!el.uid) {
            el.uid = (Math.random() * 1e17).toString(36);
            ajax.savePageFile();
        }
        settings.contentClipboard.push({
            uid: el.uid,
            pageId,
            preview: this.previewOf(el),
            mode
        })
        this.render()
    },

    remove(uid) {
        settings.contentClipboard = settings.contentClipboard.filter(item => item.uid !== uid)
        this.render()
    },

    get(uid) {
        return settings.contentClipboard.find(item => item.uid === uid)
    },

    render() {
        if (!this.panel) return
        this.list.innerHTML = ''
        settings.contentClipboard.forEach(item => {
            const row = dom.create({
                classes: ['clipboardItem', 'clipboardItem_' + item.mode],
                parent: this.list,
                attr: {
                    draggable: 'true',
                    title: `${item.mode === 'cut' ? '✂ Ausschneiden' : '⧉ Kopiert'} – per Drag & Drop auf eine Seite ziehen (${item.uid})`
                },
                dataset: { uid: item.uid },
                listeners: {
                    dragstart(evt) {
                        evt.dataTransfer.setData('text/plain', JSON.stringify({ kind: 'clip', uid: item.uid }))
                        evt.dataTransfer.effectAllowed = 'copy'
                    }
                }
            })
            dom.create({
                parent: row,
                classes: ['clipboardItemIcon'],
                content: item.mode === 'cut' ? '✂' : '⧉'
            })
            dom.create({
                parent: row,
                classes: ['clipboardItemText'],
                content: item.preview
            })
            dom.create({
                parent: row,
                classes: ['clipboardItemUid'],
                content: item.uid
            })
            dom.create({
                type: 'button',
                parent: row,
                classes: ['clipboardRemove'],
                content: '✕',
                attr: { title: 'Aus Zwischenablage entfernen' },
                listeners: {
                    click(evt) {
                        evt.stopPropagation();
                        clipboard.remove(item.uid);
                    }
                }
            })
        })
        this.panel.classList.toggle('empty', settings.contentClipboard.length === 0)
        // Content-Seite benachrichtigen, damit Markierungen (cut/copy) aktualisiert werden
        window.dispatchEvent(new CustomEvent('clipboard:changed'))
    }

}

export default clipboard;
