// -*- Mode: js-mode; indent-tabs-mode: nil; js-indent-level: 4 -*-
// model/groupdata.js -- See LICENSE.txt for copyright and license details.

// Manage current windows and tabs in a datamanager object

console.log(`QQQ: -loading groupdata.js...`);

var thGroupDataFunc = (function() {

var tabGroups;
var listeners;
var t1, t2;
var pendingTimeout;
var used

const GET_ALL_PROPERTIES = {populate: true, windowTypes: ['normal']};
const GROUP_INTERVAL = 5; // msec

function init() {
    t1 = 0
    used = false;
    groups = [];
    listeners = [];
    pendingTimeout = 0;
    browser.windows.onCreated.addListener(() => handleUpdateWindows("onCreated"));
    browser.windows.onRemoved.addListener(() => handleUpdateWindows("onRemoved"));
}

function setupEvents() {
    const events = [
        "onCreated",
        "onMoved",
        "onRemoved",
        "onUpdated"
    ];
    console.log(`QQ:Q browser.tabGroups ...`);
//    console.table(browser.tabGroups);
    events.forEach(event => {
        browser.tabGroups[event].addListener(() => handleUpdateGroups(event));
    });
}

async function processPendingTasks() {
    console.log(`QQQ: >> processPendingTasks: pendingWindowRebuild:${pendingWindowRebuild}, pendingTabsRebuild:${pendingTabsRebuild}`);
    if (t1 !== 0) {
        t2 = (new Date()).valueOf();
        console.log("tabhunter: processPendingTasks fired: time since last event: " + ((t2 - t1)/1000) + " msec");
        t1 = 0
    }
    pendingTimeout = 0;
    listeners.forEach(listener => {
        console.log(`QQQ: Notifying listener ${listener}...`);
        listener("updated groups");
    })
}

function handleUpdateGroups(evt) {
    if (window.tabhunter.debug) {
        console.log(`tabhunter: updating groups on event ${evt}`);
    }
    if (t1 !== 0) {
        t2 = (new Date()).valueOf();
        console.log("tabhunter: Time since last event: " + ((t2 - t1)/1000) + " msec");
        t1 = (new Date()).valueOf();
    }
    clearTimeout(pendingTimeout);
    pendingTabsRebuild = true;
    pendingTimeout = setTimeout(processPendingTasks, TAB_INTERVAL);
    console.log(`tabhunter: done pendingTimeout for tabs: ${pendingTimeout}`);
}

// Tabs: save [title, url, window#id, tab#id, tab#index, tab#favIconUrl, tab#audible]
function makeGroupItem(id, tabGroup) {
    let searchableUrl = tabGroup.url;
    if (tabGroup.url) {
        try {
            let urlObject = new URL(tabGroup.url);
            if (urlObject.hostname.includes('xn--')) {
                searchableUrl = tabGroup.url.replace(urlObject.hostname, punycode.toUnicode(urlObject.hostname));
            }
        } catch (e) {
            // ignore, probably not a punycode url or invalid url
        }
    }
    return {
        title: tabGroup.title,
        windowID: tabGroup.windowId,
        groupID: tabGroup.id,
        color: tabGroup.color,
        isCollapsed: tabGroup.collapsed
    };
}

function endTime(cmd) {
    if (window.tabhunter.debug) {
        t2 = (new Date()).valueOf();
        console.log("tabhunter: Elapsed time to " + cmd + ": " + ((t2 - t1)/1000) + " msec");
        t1 = (new Date()).valueOf();
    }
}

function apiTabGroupsToTHTabGroups(tabGroups) {
    let tgs = []
    tabGroups.forEach(tg => {
    tgs.push(
        {
        tgId: tg.id,
        title: tg.title,
        searchableUrl: '', // for matching
        windowID: tg.windowId,
        color: tg.color,
        isCollapsed: tg.collapsed
        });
    })
    return tgs;
}

async function updateGroups(throwException) {
    try {
        let items = await browser.windows.getAll(GET_ALL_PROPERTIES);
        tabGroups = apiTabGroupsToTHTabGroups(items);
    } catch(ex) {
        if (throwException) {
            throw ex;
        }
        endTime("error getting windows");
        console.log(`tabhunter: errGetAllWindows: ex: ${ex}`);
    }
}

async function getTabGroups(throwException) {
    if (!used) {
        setupEvents();
        await updateGroups(throwException);
    }
    return tabGroups;
}

function subscribe(listener) {
    console.log(`QQQ: groupdata.js: got a subscriber: ${listener}`);
    listeners.push(listener)
}

    return {
        init,
        subscribe,
        getTabGroups,
        __END__: null
    }
    
});

var thGroupData = null;
$(document).ready(async function() {
    thGroupData = thGroupDataFunc();
    thGroupData.init();
    await waitForDefined(() => window.tabhunter.modules !== undefined, 50);
    window.tabhunter.modules.groupdata = thGroupData;
//    console.log(`QQQ: window.tabhunter.modules.groupdata=`);
//    console.table(thGroupData);
});


console.log(`QQQ: +loading groupdata.js...`);
