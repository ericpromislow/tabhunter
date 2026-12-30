// groups.js -- See LICENSE.txt for copyright and license details.
// -*- Mode: javascript; indent-tab-mode: nil; js-indent-level: 4 -*-

// Try to keep the size of tabhunter.js down and put all the handlers and builders here

console.log(`QQQ: readsing groups.js`);

var thColorpickerFunc = (function() {

var matchedGroups;
var groupNameTextField;
var groupColorDiv
var groupColorLabel;
var colorPickerDropdownWrapper;
var colorDropdownButton;
var colorDropdownMenu;
var createTabGroupButton;
var ungroupTabsButton;
var closeGroupButton;
var toggleGroupViewButton;
var currentGroupColorName;
var currentGroupColorRGB;

var listeners;

// List position for this groups
//var items;
var lastClickedIndex, selectedIndex;
var tablist;
//var tabsInGroup;

async function init() {
    listeners = [];
    selectedIndex = 0;
    lastClickedIndex = -1;
    tablist = [];

    groupNameTextField = document.getElementById("newGroupName");
    groupColorDiv = document.getElementById("newGroupColor");
    groupColorLabel = document.getElementById("newGroupColorLabel");
    colorPickerDropdownWrapper = document.getElementById("colorPicker");
    colorDropdownButton = document.getElementById("colorDropdownButton");
    colorDropdownMenu = document.getElementById("groupColorOptions");
    createTabGroupButton = document.getElementById("createTabGroup");
    ungroupTabsButton = document.getElementById("ungroupTabs");
    closeGroupTabsButton = document.getElementById("closeGroupTabs");
    toggleGroupViewButton = document.getElementById("toggleGroupView");
    groupColors = [
	{ name: 'blue', hex: '#0053cb' },
	{ name: 'cyan', hex: '#007792' },
	{ name: 'grey', hex: '#5e6a77' },
	{ name: 'green', hex: '#007700' },
	{ name: 'orange', hex: '#ae2000' },
	{ name: 'pink', hex: '#ad0059' },
	{ name: 'purple', hex: '#8627a8' },
	{ name: 'red', hex: '#820037' },
	{ name: 'yellow', hex: '#985500' },
    ];
    currentGroupColorName = groupColors[0].name;
    currentGroupColorRGB = groupColors[0].hex;

    createTabGroupButton.addEventListener("mouseup", doCreateTabGroup, false);
    ungroupTabsButton.addEventListener("mouseup", doUngroupTabs, false);
    closeGroupTabsButton.addEventListener("mouseup", doCloseGroupTabs, false);
    toggleGroupViewButton.addEventListener("click", doToggleGroupView, false);

    groupColors.forEach(color => {
	const li = document.createElement("li");
	const button = document.createElement("button");
	const swatch = document.createElement("span");
	const name = document.createElement("span");

	button.type = "button";
	button.className = "color-option";
	button.dataset.color = color.name;
	button.setAttribute("aria-pressed", "false");

	swatch.className = "color-swatch";
	swatch.style.backgroundColor = color.hex;


	name.textContent = color.name;

	button.append(swatch, document.createTextNode(' '), name);
	button.addEventListener("click", () => setColor(event, color));

	li.appendChild(button);
	colorDropdownMenu.appendChild(li);
    });
    
    // Open and close the dropdown.
    colorDropdownButton.addEventListener("click", () => toggleDropdown());

    // Close when clicking outside.
    document.addEventListener("click", event => {
	if (!groupColorDiv.contains(event.target)) {
	    toggleDropdown(false);
	}
    });

    // Close with Escape.
    colorPickerDropdownWrapper.addEventListener("keydown", event => {
	if (event.key === "Escape") {
	    toggleDropdown(false);
	    colorDropdownButton.focus();
	}
    });
    const setting = await browser.storage.local.get("showGroups");
    if ("showGroups" in setting) {
        setShowGroups(setting.showGroups);
    } else {
        // default is true for this setting
        setShowGroups(true);
    }
}
    
function doCreateTabGroup(evt) {
    let selectedItems = getSelectedItemsJQ();
    let tabIDs = selectedItems.map(elt => elt.id);
    console.log(`This would put tabs ${tabIDs} into a new group`);
}

function doUngroupTabs(event) {
    console.log(`XXX: Implement doUngroupTabs`);
}

function doCloseGroupTabs(event) {
    console.log(`XXX: Implement doCloseGroupTabs`);
}

function doToggleGroupView(event) {
    browser.storage.local.set({"showGroups": event.target.checked});
    updateButtons(event.target.checked);
    doNotifyListeners();
}

function doNotifyListeners() {
    listeners.forEach(listener => {
        listener("group state changed");
    })
}

async function rebuildGroupList(list, groupList, windowCounter, fn, winFnParts) {
    let items, tabsInGroup;

    tablist = list;
    [items, tabsInGroup] = await thTabData.getTabs();
    //TODO: sort by other criteria
    groupList.sort((a, b) => a.title.localeCompare(b.title))
    matchedGroups = [];
    for (var i = 0; i < groupList.length; i++) {
        let item = groupList[i];
        if (!winFnParts.every((f) => f(item))) {
            continue;
        }
        if (fn(item)) {
            matchedGroups.push(i);
        }
    }
    while (tablist.firstChild) {
        tablist.removeChild(tablist.firstChild);
    }
    const lim = matchedGroups.length;
    for (var i = 0; i < lim; i++) {
        const idx = matchedGroups[i];
        const item = groupList[idx];
        let el = document.createElement("li");
        let textContent = '';
        let title = item.title;
        if (!title) {
            title = "<untitled group>"
        }
        if (item.isCollapsed) {
            textContent = "▼ ";
        }
        textContent += `[${windowCounter.index(item.windowId)}] ${title} (${pluralizeArray(tabsInGroup[item.tabGroupID], 'tab', 's')})`;
        el.textContent = textContent;
        if (item.color) {
            el.classList.add(`groupColor${item.color}`);
        }
        el.visibleIndex = i;
        el.actualIndex = idx;
        el.tabGroupID = item.tabGroupID;
        el.windowId = item.windowId;
        el.firstTabId = tabsInGroup[el.tabGroupID][0];
        tablist.appendChild(el);
    }
    $("ul li").on("click", onGroupListItemClick);
    $("ul li").on("dblclick", onGroupListItemDoubleClick);
}

function setColor(_event, color) {
    let style = `color: ${color.hex};`;
    if (color.name == "yellow" || color.name == "cyan") {
	style += ` background-color: #303030;`;
    }
    groupColorLabel.setAttribute("style", style);

    colorDropdownButton.textContent = color.name;
    colorDropdownButton.style.color = color.hex;

    colorDropdownMenu.querySelectorAll("button").forEach(button => {
	button.classList.toggle(
	    "selected",
	    button.dataset.color === color.name
	);
	button.setAttribute(
	    "aria-pressed",
	    String(button.dataset.color === color.name)
	);
    });

    toggleDropdown(false);
    colorDropdownButton.focus();
}

function setShowGroups(status) {
    toggleGroupViewButton.checked = status;
    console.log(`QQQ: setShowGroups: toggleGroupViewButton.checked should be ${String(status)}`);
    updateButtons(status);
}

function showingGroups() {
    console.log(`QQQ: showingGroups => ${toggleGroupViewButton.checked}`);
    return toggleGroupViewButton.checked;
}

function subscribe(listener) {
    listeners.push(listener)
}

function toggleDropdown(show) {
  const menuIsOpen = show ?? colorDropdownMenu.hidden;

  colorDropdownMenu.hidden = !menuIsOpen;
  colorDropdownButton.setAttribute("aria-expanded", String(menuIsOpen));

  if (menuIsOpen) {
    const selected = colorDropdownMenu.querySelector(".selected");
    (selected || colorDropdownMenu.querySelector("button"))?.focus();
  }
}

function updateButtons(showingTheGroups) {
    console.log(`QQQ: groups:updateButtons(showingGroups:${showingTheGroups})`);
    const selectedItems = getSelectedItemsJQ();
    let modifyGroupsStatus = false;
    let createGroupsStatus = false;
    if (selectedItems.length > 0) {
        if (showingTheGroups) {
            modifyGroupsStatus = true;
        } else {
            createGroupsStatus = true;
        }
    }
    ungroupTabsButton.disabled = !modifyGroupsStatus;
    closeGroupTabsButton.disabled = !modifyGroupsStatus;
    createTabGroupButton.disabled = !createGroupsStatus;
}

// Duplicated functions etc.

const SHIFT_KEY = 1;
const CTRL_KEY = 2;
const ALT_KEY = 4;

async function finishVisitingSelectedURL(windowId, tabId) {
    try {
        var updateProperties = {active: true} ; // firefox doesn't do:, selected: true}
        await browser.tabs.update(tabId, updateProperties);
    } catch(ex) {
        console.log(`tabhunter: Error showing tab id ${tabId}: ${ex}`);
        return;
    }
    let windowInfo;
    try {
        windowInfo = await browser.windows.getCurrent();
    } catch(ex) {
        console.log(`tabhunter: error getting current window (??): ${ex}`);
        return;
    }
    if (windowInfo.id != windowId) {
        const updateInfo = { focused: true, drawAttention: true };
        if (windowInfo.state == "minimized") {
            updateInfo.state = "normal";
        }
        try {
            await browser.windows.update(windowId, updateInfo)
        } catch(ex) {
            console.log(`tabhunter: Error normalizing minimized window: ${ex}`);
            return;
        }
    } else {
        if (closeOnGo) {
            close();
        }
    }
}

function getModifierMask(event) {
    return (0 |
            (event.shiftKey ? SHIFT_KEY : 0 ) |
            (event.ctrlKey ? CTRL_KEY : 0 ) |
            (event.altKey ? ALT_KEY : 0 ) |
            (event.metaKey ?  CTRL_KEY: 0 ) |
            (event.commandKey ? CTRL_KEY : 0 ));
}

function getSelectedItemsJQ() {
    return $("ul#list li.selected").toArray();
}

function pluralize(amt, term) {
    var suffix = (amt == 1) ? "" : "s";
    return `${amt} ${term}${suffix}`;
}

function pluralizeArray(array, name, pluralizer) {
    if (!array) array = [];
    if (pluralizer == "s") {
        return pluralize(array.length, name);
    }
    if (array.length != 1) {
        name += pluralizer;
    }
    return `${array.length} ${name}`;
}

// Slight mod!
function selectRange(list, lastClickedIndex, currentIndex) {
    if (lastClickedIndex > currentIndex) {
        [lastClickedIndex, currentIndex] = [currentIndex, lastClickedIndex];
    }
    for (var i = lastClickedIndex; i <= currentIndex; i++) {
        tablist.childNodes[i].setAttribute("class", "selected");
    }
}



// Local functions

function onGroupListItemClick(event) {
    console.log(`QQQ: >>onGroupListItemClick`);
    var i = event.target.visibleIndex;
    if (i === undefined) {
        console.log(`QQQ: No visibleIndex for target ${event.target.nodeName}`);
        return;
    }
    var mask = getModifierMask(event);

    if (mask == SHIFT_KEY && lastClickedIndex > -1) {
        selectRange(tablist, lastClickedIndex, i);
    } else if (mask == CTRL_KEY) {
        $(this).toggleClass('selected');
    } else {
        $("ul li").removeClass('selected');
        $(this).addClass('selected');
    }
    selectedIndex = i;
    lastClickedIndex = (mask & (SHIFT_KEY|CTRL_KEY)) == 0 ? i : -1;
    // document.getElementById("url").value = items[matchedItems[i]].searchableUrl;
    // updateButtons();
    updateButtons(true);
}

async function onGroupListItemDoubleClick(event) {
    let target = event.target;
    if (target.nodeName == "LI") {
        return await doVisitSelectedGroup(target);
    }
    if (selectedIndex < 0 || selectedIndex >= matchedGroups.length) {
        return;
    }
    target = target.childNodes[selectedIndex];
    if (target?.nodeName == "LI") {
        return await doVisitSelectedGroup(target);
    }
    console.log(`QQQ: Can't figure out what to do with node ${target.nodeName} ${target.id}`);
}


async function doVisitSelectedGroup(target) {
    let windowId = target.windowId;
    let tabId = target.firstTabId;
    if (!tabId) {
        console.log(`QQQ: double-click group: no firstTabId for target ${target}`);
        return;
    }
    finishVisitingSelectedURL(windowId, tabId);
    event.preventDefault();
}


return {
    init: function () {
	return init();
    },
    rebuildGroupList,
    setShowGroups,
    showingGroups,
    subscribe,
    updateButtons,
	
    __BOSCO__ : null
};
});

var thColorpicker = null;
$(document).ready(async function() {
    console.log(`QQQ: - thColorpickerFunc`);
    thColorpicker = thColorpickerFunc();
    await thColorpicker.init();
    console.log(`QQQ: + thColorpickerFunc`);
});


console.log(`QQQ: done reading groups.js`);
