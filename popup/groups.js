// groups.js -- See LICENSE.txt for copyright and license details.
// -*- Mode: javascript; indent-tab-mode: nil; js-indent-level: 4 -*-

// Try to keep the size of tabhunter.js down and put all the handlers and builders here

console.log(`QQQ: readsing groups.js`);

var thColorpickerFunc = (function() {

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

function init() {
    listeners = [];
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
    doNotifyListeners();
}

function doNotifyListeners() {
    listeners.forEach(listener => {
        listener("group state changed");
    })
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
}

function showingGroups() {
    console.log(`QQQ: showingGroups => ${toggleGroupViewButton.checked}`);
    return toggleGroupViewButton.checked;
}

function subscribe(listener) {
    listeners.push(listener)
}

function updateButtons(showingTheGroups) {
    if (showingTheGroups) {
    } else {
    }
    console.log(`QQQ: groups:updateButtons(showingGroups:${showingTheGroups})`);
}

    return {
	init: function () {
	    return init();
	},
        subscribe,
        setShowGroups,
	showingGroups,
	updateButtons,
	
    __BOSCO__ : null
};
});

var thColorpicker = null;
$(document).ready(function() {
    console.log(`QQQ: - thColorpickerFunc`);
  thColorpicker = thColorpickerFunc();
    thColorpicker.init();
    console.log(`QQQ: + thColorpickerFunc`);
});


console.log(`QQQ: done reading groups.js`);
