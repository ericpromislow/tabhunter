// -*- Mode: js-mode; indent-tabs-mode: nil; js-indent-level: 4 -*-
// model/tabdata.js -- See LICENSE.txt for copyright and license details.

// Manage current windows and tabs in a datamanager object

console.log(`QQQ: -loading tabdata.js...`);

var thTabDataFunc = (function() {

var windows;
var tabItems;
var tabsInGroup;
var activeTab;
var listeners;
var t1, t2;
var pendingTimeout;
var pendingWindowRebuild;
var pendingTabsRebuild;
var windowCounter; // shared with main module

const GET_ALL_PROPERTIES = {populate: true, windowTypes: ['normal']};
    const TAB_INTERVAL = 5; // msec

var utils; // module

function init() {
    t1 = 0
    windows = [];
    tabItems = [];
    listeners = [];
    pendingTimeout = 0;
    pendingWindowRebuild = pendingTabsRebuild = false;
    const events = [
        "onActivated",
        "onAttached",
        "onCreated",
        "onDetached",
        "onMoved",
        "onRemoved",
        "onReplaced"
    ];
    console.log(`QQ:Q browser.tabs ...`);
//    console.table(browser.tabs);
    events.forEach(eventName => {
        browser.tabs[eventName].addListener((event) => handleUpdateTabs(eventName, event));
    });
    browser.tabs.onUpdated.addListener(handleOnUpdatedTab);
    browser.windows.onCreated.addListener(() => handleUpdateWindows("onCreated"));
    browser.windows.onRemoved.addListener(() => handleUpdateWindows("onRemoved"));
}

async function processPendingTasks() {
    console.log(`QQQ: >> processPendingTasks: pendingWindowRebuild:${pendingWindowRebuild}, pendingTabsRebuild:${pendingTabsRebuild}`);
    if (t1 !== 0) {
        t2 = (new Date()).valueOf();
        console.log("tabhunter: processPendingTasks fired: time since last event: " + ((t2 - t1)/1000) + " msec");
        t1 = 0
    }
    pendingTimeout = 0;
    let notify = false;
    if (pendingWindowRebuild) {
        pendingWindowRebuild = false;
        notify = true;
        await updateWindows();
    }
    if (pendingTabsRebuild) {
        pendingTabsRebuild = false;
        notify = true;
        await updateTabs();
    }
    if (notify) {
        listeners.forEach(listener => {
            console.log(`QQQ: Notifying listener ${listener}...`);
            listener("updated tabs");
        })
    }
}

//TODO: Use a setTimeout to schedule updates and then notifications so no one gets bombarded when a window with a lot of tabs is deleted, and then rebuilt with history.   Wait 20 msec for now.
// Add times so we can see how much time we probably need.
// Probably want to wait 2 x the avg interval so we end up waiting (n + 1) intervals for n events
// Which happens first? create window with tab: window,then tab
// And on clearing a window: tab or window-delete event?

function handleUpdateTabs(eventName, event) {
    if (window.tabhunter.debug) {
        console.log(`tabhunter: updating tabs on event ${eventName}`);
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

function handleOnUpdatedTab(tabId, changeInfo, tab) {
    console.log(`QQQ: >> handleOnUpdatedTab on... ${tabId}, changeInfo:`);
    console.table(changeInfo);
    console.log(`, tab:`);
    console.table(tab);
    if (t1 !== 0) {
        t2 = (new Date()).valueOf();
        console.log("tabhunter: Time since last event: " + ((t2 - t1)/1000) + " msec");
        t1 = (new Date()).valueOf();
    }
    clearTimeout(pendingTimeout);
    pendingTabsRebuild = true;
    pendingTimeout = setTimeout(processPendingTasks, TAB_INTERVAL * 1000);
}

function handleUpdateWindows(evt) {
    if (window.tabhunter.debug) {
        console.log(`tabhunter: updating windows on event ${evt}`);
    }
    if (t1 !== 0) {
        t2 = (new Date()).valueOf();
        console.log("tabhunter: Time since last event: " + ((t2 - t1)/1000) + " msec");
        t1 = (new Date()).valueOf();
    }
    clearTimeout(pendingTimeout);
    pendingWindowRebuild = true;
    pendingTimeout = setTimeout(processPendingTasks, TAB_INTERVAL);
    console.log(`tabhunter: done pendingTimeout for windows: ${pendingTimeout}`);
}

// Tabs: save [title, url, window#id, tab#id, tab#index, tab#favIconUrl, tab#audible]
function makeTabItem(windowId, tab) {
    windowCounter.intern(windowId);
    let searchableUrl = tab.url;
    if (tab.url) {
        try {
            let urlObject = new URL(tab.url);
            if (urlObject.hostname.includes('xn--')) {
                searchableUrl = tab.url.replace(urlObject.hostname, punycode.toUnicode(urlObject.hostname));
            }
        } catch (e) {
            // ignore, probably not a punycode url or invalid url
        }
    }
    if (!tab.lastAccessed) {
        console.log(`QQQ: No tab.lastAccessed set for: ${tab.title} ${tab.url}`);
    }
    return {
      title: tab.title,
      url: tab.url,
      searchableUrl: searchableUrl,
      windowId: windowId,
      tabId: tab.id,
      groupId: tab.groupId,
      isGroupItem: false,
      tabIndex: tab.index,
      favIconUrl: tab.favIconUrl,
      lastAccessed: tab.lastAccessed,
      discarded: tab.discarded,
      audible: tab.audible
    };
}

function endTime(cmd) {
    if (window.tabhunter.debug) {
        t2 = (new Date()).valueOf();
        console.log("tabhunter: Elapsed time to " + cmd + ": " + ((t2 - t1)/1000) + " msec");
        t1 = (new Date()).valueOf();
    }
}

async function updateWindows() {
    try {
        windows = await browser.windows.getAll(GET_ALL_PROPERTIES);
    } catch(ex) {
        endTime("error getting windows");
        console.log(`tabhunter: errGetAllWindows: ex: ${ex}`);
    }
}

async function updateTabs() {
    await getWindows();
    tabItems.splice(0);
    tabsInGroup = {};
    if (window.tabhunter.debug) {
        endTime("tabhunter: getting tabs for " + (windows.length) + " windows");
    }
    activeTab = null;
    for (var windowInfo of windows) {
        var id = windowInfo.id;
        var tabs = windowInfo.tabs;
        for (var tab of tabs) {
            if (tab.active && windowInfo.focused) {
                activeTab = tab.id;
            }
            // Tabs: save [title, url, window#id, tab#id, tab#index, tab#favIconUrl
            tabItems.push(makeTabItem(id, tab));
            tabsInGroup[tab.groupId] ||= [];
            tabsInGroup[tab.groupId].push(tab.id);
        }
    }
    if (window.tabhunter.debug) {
        endTime("got ${tabItems.length} tabs");
    }
}

async function getWindows() {
    if (windows.length == 0) {
        await updateWindows();
    }
    return windows;
}

async function getTabs() {
    if (tabItems.length == 0) {
        await updateTabs();
    }
    return [tabItems, tabsInGroup];
}

function subscribe(listener) {
    console.log(`QQQ: tabdata.js: got a subscriber: ${listener}`);
    listeners.push(listener)
}

function setWindowCounter(_wc) {
    windowCounter = _wc;
}

    return {
        init,
        subscribe,
        activeTab: () => activeTab,
        // getWindows: function() { return windows },
        getWindows,
        getTabs,
        setWindowCounter,
        __END__: null
    }
    
});

var thTabData = null;
$(document).ready(async function() {
    thTabData = thTabDataFunc();
    thTabData.init();
    await waitForDefined(() => window.tabhunter.modules !== undefined, 50);
    window.tabhunter.modules.tabdata = thTabData;
//    console.log(`QQQ: window.tabhunter.modules.tabdata=`);
//    console.table(thTabData);
});


console.log(`QQQ: +loading tabdata.js...`);
