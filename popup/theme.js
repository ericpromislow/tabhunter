if (false) {
(function () {
    const root = document.documentElement;
    const browserApi = globalThis.browser;
    if (!browserApi || !browserApi.theme || typeof browserApi.theme.getCurrent !== "function") {
	return;
    }

    function parseColor(color) {
	if (Array.isArray(color) && color.length >= 3) {
	    const channels = color.slice(0, 3).map(Number);
	    
	    console.log(`QQQ: parseColor: early return`);
	    return channels.every((channel) => Number.isFinite(channel) && channel >= 0 && channel <= 255)
		? channels
		: null;
	}
	if (typeof color !== "string") {
	    console.log(`QQQ: parseColor: color not a string`);
	    return null;
	}

	const value = color.trim();
	console.log(`QQQ: parseColor: value:${value}`);
	let match = /^#([\da-f]{3,8})$/i.exec(value);
	if (match) {
	    let hex = match[1];
	    if (hex.length === 3 || hex.length === 4) {
		hex = hex.slice(0, 3).split("").map((digit) => digit + digit).join("");
	    } else if (hex.length === 8) {
		if (parseInt(hex.slice(6, 8), 16) === 0) {
		    return null;
		}
		hex = hex.slice(0, 6);
	    }
	    if (hex.length !== 6) {
		return null;
	    }
	    return [0, 2, 4].map((offset) => parseInt(hex.slice(offset, offset + 2), 16));
	}

	match = /^rgba?\((.*)\)$/i.exec(value);
	if (!match) {
	    return null;
	}
	const components = match[1].trim().split(/\s*[,]\s*|\s*\/\s*|\s+/).filter(Boolean);
	if (components.length < 3) {
	    return null;
	}
	const channels = components.slice(0, 3).map((component) => {
	    const percent = component.endsWith("%");
	    const parsed = Number.parseFloat(component);
	    return percent ? parsed * 2.55 : parsed;
	});
	if (!channels.every((channel) => Number.isFinite(channel) && channel >= 0 && channel <= 255)) {
	    return null;
	}
	if (components.length > 3) {
	    const alpha = components[3].endsWith("%")
		? Number.parseFloat(components[3]) / 100
		: Number.parseFloat(components[3]);
	    if (!Number.isFinite(alpha) || alpha <= 0) {
		return null;
	    }
	}
	return channels;
    }

    function classifyTheme(theme) {
	const colorScheme = theme && theme.properties && theme.properties.color_scheme;
	if (colorScheme === "dark" || colorScheme === "light") {
	    return colorScheme;
	}

	const colors = theme && theme.colors;
	if (!colors) {
	    return null;
	}
	const color = [colors.popup, colors.toolbar, colors.frame]
	    .map(parseColor)
	    .find((parsed) => parsed !== null);
	if (!color) {
	    console.log(`QQQ: classifyTheme: no color!`);
	    return null;
	}
	const luminance = (0.2126 * color[0] + 0.7152 * color[1] + 0.0722 * color[2]) / 255;
	console.log(`QQQ: classifyTheme: luminance=${luminance}`);
	return luminance < 0.5 ? "dark" : "light";
    }

    function applyTheme(theme) {
	const colorScheme = classifyTheme(theme);
	if (colorScheme) {
	    console.log(`QQQ: applyTheme: theme=${theme}`);
	    root.setAttribute("data-browser-theme", colorScheme);
	} else {
	    console.log(`QQQ: applyTheme: no color-scheme for theme ${theme} !!!`);
	    root.removeAttribute("data-browser-theme");
	}
    }

    
    console.log(`QQQ: loading theme.js...`);
    browser.theme.getCurrent().then((theme) => {
	if (theme && theme.colors) {
            const colors = [
		`--color-background: ${theme.colors.popup}`,
		`--color-primary: ${theme.colors.popup_text}`,
            ];
	    console.log(`QQQ: theme.colors; `, colors);
	    applyTheme(theme);
            // document.body.setAttribute('style', colors.join(';'));
	} else if (theme) {
	    console.log("theme...:");
	    console.table(theme);
	} else {
	    console.log(`QQQ: theme.colors: none`);
	}
    });
    console.log(`QQQ: try browserApi.theme.getCurrent`);
    browserApi.theme.getCurrent().then((theme) => {
	if (theme && theme.colors) {
            const colors = [
		`--color-background: ${theme.colors.popup}`,
		`--color-primary: ${theme.colors.popup_text}`,
            ];
	    console.log(`QQQ: theme.colors; `, colors);
	    applyTheme(theme);
            // document.body.setAttribute('style', colors.join(';'));
	} else if (theme) {
	    console.log("theme...:");
	    console.table(theme);
	} else {
	    console.log(`QQQ: theme.colors: none`);
	}
    });
    console.log("browserApi.theme...:");
    console.table(browserApi.theme);
    /*
    browserApi.windows.getCurrent().then((currentWindow) => {
	console.log(`QQQ: browserApi.windows.getCurrent then`);
	const windowId = currentWindow.id;
	let updateRevision = 0;
	if (browserApi.theme.onUpdated && browserApi.theme.onUpdated.addListener) {
	    browserApi.theme.onUpdated.addListener((update) => {
		if (update.windowId !== undefined && update.windowId !== windowId) {
		    return;
		}
		updateRevision += 1;
		applyTheme(update.theme);
	    });
	}
	const initialRevision = updateRevision;
	return Promise.resolve().then(() => browserApi.theme.getCurrent(windowId)).then((theme) => {
	    if (updateRevision === initialRevision) {
		applyTheme(theme);
	    }
	}, () => {
	    if (updateRevision === initialRevision) {
		root.removeAttribute("data-browser-theme");
	    }
	});
    }).catch(() => {
	root.removeAttribute("data-browser-theme");
	});
	*/
})();
}
