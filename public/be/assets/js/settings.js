'use strict';

const settings = {
    urlPages: '/data/pages.json',
    elements: {},
    pages: false,
    pagesStructured: {},
    activePageID: false,
    pageData: {},
    dragPageID: false,
    openedPages: [],
    contentClipboard: [],
    saveIntervalID: false,
    contentTypes: ['header', 'subheader', 'paragraph', 'code', 'terminal', 'hint', 'funfact', 'links', 'image', 'cards'],
}

export default settings;