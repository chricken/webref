'use strict';

import settings from './settings.js';
import content from './components/content.js';

const ajax = {
    getJSON(url) {
        return fetch(url).then(
            res => res.json()
        )
    },

    savePages() {
        let timerID = (Math.random()*1e17).toString(36)
        console.time(timerID)
        return ajax.getJSON(settings.urlPages).then(
            res => {
                console.timeLog(timerID)
                res.pages = settings.pages
                return res
            }
        ).then(
            res => {
                console.timeLog(timerID)
                return fetch('/savePages', {
                    method: 'post',
                    headers: { 'content-type': 'application/json' },
                    body: JSON.stringify(res)
                })
            }
        ).then(
            res => {
                console.timeEnd(timerID)
                return res.json()
            }
        )
    },

    savePageFile() {
        // console.log(settings.activePageID);
        // console.log(settings.pageData);
        return fetch('/savePageFile', {
            method: 'post',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({
                id: settings.activePageID,
                payload: settings.pageData
            })
        }).then(
            res => res.json()
        ).then(
            //console.log
        ).catch(
           err =>  alert(`Seite konnte nicht gespeichert werden.\nFehler: ${err}`)
        )
    },

    createPageFile(id) {

        return fetch('/createPageFile', {
            method: 'post',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({
                id
            })
        }).then(
            res => res.json()
        )

    },

    savePageFileById(id, payload) {
        return fetch('/savePageFile', {
            method: 'post',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ id, payload })
        }).then(
            res => res.json()
        )
    },

    getSinglePageById(id) {
        return fetch('/getSinglePage', {
            method: 'post',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ id })
        }).then(
            res => res.json()
        )
    },

    openSinglePage() {
        let id = settings.activePageID;
        fetch('/getSinglePage', {
            method: 'post',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ id })
        }).then(
            res => res.json()
        ).then(
            res => {
                // console.log(res);
                settings.pageData = res.payload;
                content.renderPageContent()
            }
        )
    },
}

export default ajax;