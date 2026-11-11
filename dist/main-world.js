(function() {
	// src/content/frameConfig.ts
	var BRIDGE_MARKER = "__framefit_bridge__";
	var PLATFORMS = [
		"ios",
		"ipados",
		"android",
		"macos",
		"windows",
		"wearos",
		"watchos"
	];
	function firstConfig(names) {
		for (const name of names) {
			const cfg = parseFrameConfig(name);
			if (cfg) return cfg;
		}
		return null;
	}
	function parseFrameConfig(name) {
		if (typeof name !== "string" || name === "") return null;
		let v;
		try {
			v = JSON.parse(name);
		} catch {
			return null;
		}
		if (!v || typeof v !== "object" || Array.isArray(v)) return null;
		const o = v;
		if (typeof o.ffUA !== "string" || o.ffUA.length < 1 || o.ffUA.length > 512) return null;
		if (typeof o.ffPlatform !== "string" || !PLATFORMS.includes(o.ffPlatform)) return null;
		if (typeof o.ffTouch !== "boolean") return null;
		if (o.ffScheme !== "light" && o.ffScheme !== "dark") return null;
		const cfg = {
			ffUA: o.ffUA,
			ffPlatform: o.ffPlatform,
			ffTouch: o.ffTouch,
			ffScheme: o.ffScheme
		};
		const side = (n) => Number.isInteger(n) && n > 0 && n <= 1e4;
		if (Array.isArray(o.ffScreen) && o.ffScreen.length === 2 && o.ffScreen.every(side)) cfg.ffScreen = [o.ffScreen[0], o.ffScreen[1]];
		return cfg;
	}
	function navigatorPlatformFor(p) {
		switch (p) {
			case "ios":
			case "watchos": return "iPhone";
			case "ipados": return "iPad";
			case "android":
			case "wearos": return "Linux armv81";
			case "macos": return "MacIntel";
			case "windows": return "Win32";
		}
	}
	// src/content/links.ts
	var ESCAPES = /* @__PURE__ */ new Set(["_top", "_parent"]);
	function keepLinksInFrame(doc) {
		const escapes = (target) => {
			const t = target || doc.querySelector("base[target]")?.getAttribute("target") || "";
			return ESCAPES.has(t.trim().toLowerCase());
		};
		doc.addEventListener("click", (e) => {
			const link = e.target?.closest?.("a[href], area[href]");
			if (link && escapes(link.getAttribute("target"))) link.setAttribute("target", "_self");
		}, true);
		doc.addEventListener("submit", (e) => {
			const form = e.target;
			if (form?.getAttribute && escapes(form.getAttribute("target"))) form.setAttribute("target", "_self");
		}, true);
	}
	// src/content/scheme.ts
	var FEATURE = /(prefers-color-scheme\s*:\s*)(dark|light)\b/gi;
	var HAS_FEATURE = /prefers-color-scheme\s*:\s*(dark|light)\b/i;
	function swapScheme(text) {
		return text.replace(FEATURE, (_m, head, value) => head + (value.toLowerCase() === "dark" ? "light" : "dark"));
	}
	function needsSwap(want, computerDark) {
		return want !== (computerDark ? "dark" : "light");
	}
	function installSchemeSwap(doc) {
		const doneSheets = /* @__PURE__ */ new WeakSet();
		const doneElements = /* @__PURE__ */ new WeakSet();
		const swapMedia = (m) => {
			if (m && HAS_FEATURE.test(m.mediaText)) m.mediaText = swapScheme(m.mediaText);
		};
		const swapRules = (rules) => {
			for (const rule of Array.from(rules)) {
				const r = rule;
				if (r.styleSheet) {
					swapMedia(r.media);
					swapSheet(r.styleSheet);
					continue;
				}
				swapMedia(r.media);
				if (r.cssRules) swapRules(r.cssRules);
			}
		};
		function swapSheet(sheet) {
			if (doneSheets.has(sheet)) return;
			let rules;
			try {
				rules = sheet.cssRules;
			} catch {
				return;
			}
			doneSheets.add(sheet);
			swapRules(rules);
		}
		const swapElement = (el) => {
			if (doneElements.has(el)) return;
			doneElements.add(el);
			const media = el.getAttribute("media");
			if (media && HAS_FEATURE.test(media)) el.setAttribute("media", swapScheme(media));
		};
		const MEDIA_ELEMENTS = "link[media],style[media],source[media]";
		const swapElementsIn = (root) => {
			if (root.matches(MEDIA_ELEMENTS)) swapElement(root);
			for (const el of Array.from(root.querySelectorAll(MEDIA_ELEMENTS))) swapElement(el);
		};
		const swapSheets = () => {
			for (const s of Array.from(doc.styleSheets)) swapSheet(s);
			for (const s of doc.adoptedStyleSheets ?? []) swapSheet(s);
		};
		const sheetOf = (target) => target instanceof CSSStyleSheet ? target : target?.parentStyleSheet ?? null;
		const patchInsert = (proto) => {
			if (!proto || typeof proto.insertRule !== "function") return;
			const orig = proto.insertRule;
			proto.insertRule = function(rule, ...rest) {
				const sheet = sheetOf(this);
				const text = sheet && doneSheets.has(sheet) && typeof rule === "string" ? swapScheme(rule) : rule;
				return orig.call(this, text, ...rest);
			};
		};
		const win = doc.defaultView;
		try {
			patchInsert(win?.CSSStyleSheet?.prototype);
			patchInsert(win?.CSSGroupingRule?.prototype);
		} catch {}
		try {
			const proto = win?.CSSStyleSheet?.prototype;
			if (proto && typeof proto.replaceSync === "function") {
				const origSync = proto.replaceSync;
				proto.replaceSync = function(text) {
					origSync.call(this, text);
					doneSheets.delete(this);
					swapSheet(this);
				};
			}
			if (proto && typeof proto.replace === "function") {
				const origReplace = proto.replace;
				proto.replace = function(text) {
					return origReplace.call(this, text).then((sheet) => {
						doneSheets.delete(this);
						swapSheet(this);
						return sheet;
					});
				};
			}
		} catch {}
		new MutationObserver((records) => {
			for (const rec of records) for (const n of Array.from(rec.addedNodes)) if (n.nodeType === 1) swapElementsIn(n);
			swapSheets();
		}).observe(doc, {
			childList: true,
			subtree: true,
			characterData: true
		});
		doc.addEventListener("load", swapSheets, true);
		doc.addEventListener("DOMContentLoaded", swapSheets);
		if (doc.documentElement) swapElementsIn(doc.documentElement);
		swapSheets();
	}
	// src/content/media.ts
	function norm(query) {
		return query.trim().toLowerCase().replace(/\s+/g, "");
	}
	function mediaOverride(query, touch) {
		let q = norm(query);
		let negate = false;
		if (q.startsWith("not")) {
			negate = true;
			q = q.slice(3);
		}
		const table = {};
		if (touch) {
			table["(hover:none)"] = true;
			table["(hover:hover)"] = false;
			table["(any-hover:none)"] = true;
			table["(any-hover:hover)"] = false;
			table["(pointer:coarse)"] = true;
			table["(pointer:fine)"] = false;
			table["(any-pointer:coarse)"] = true;
			table["(any-pointer:fine)"] = false;
		}
		if (!Object.prototype.hasOwnProperty.call(table, q)) return void 0;
		const matches = table[q];
		return negate ? !matches : matches;
	}
	function installMediaOverride(win, touch, swap = false) {
		const orig = win.matchMedia.bind(win);
		win.matchMedia = (query) => {
			const forced = mediaOverride(query, touch);
			const asked = swap ? swapScheme(String(query)) : query;
			const list = orig(asked);
			const renamed = asked !== query;
			if ((forced === void 0 || list.matches === forced) && !renamed) return list;
			return new Proxy(list, { get(target, prop) {
				if (prop === "matches") return forced ?? target.matches;
				if (prop === "media" && renamed) return String(query);
				const value = Reflect.get(target, prop, target);
				return typeof value === "function" ? value.bind(target) : value;
			} });
		};
	}
	// src/content/screen.ts
	var PORTRAIT_ONLY = /* @__PURE__ */ new Set([
		"ios",
		"ipados",
		"watchos"
	]);
	function screenFor(platform, size, landscape) {
		const [w, h] = size;
		return landscape && !PORTRAIT_ONLY.has(platform) ? {
			width: h,
			height: w
		} : {
			width: w,
			height: h
		};
	}
	function installScreen(win, platform, size) {
		const proto = win.Screen?.prototype;
		if (!proto) return;
		const now = () => screenFor(platform, size, win.innerWidth > win.innerHeight);
		const props = [
			["width", () => now().width],
			["height", () => now().height],
			["availWidth", () => now().width],
			["availHeight", () => now().height]
		];
		for (const [prop, get] of props) try {
			Object.defineProperty(proto, prop, {
				get,
				configurable: true
			});
		} catch {}
	}
	// src/content/touch.ts
	function signalTouch(win) {
		try {
			if (!("ontouchstart" in win)) win.ontouchstart = null;
		} catch {}
	}
	// src/devices/userAgents.ts
	var CHROME_FULL = "140.0.0.0";
	var iphoneUa = (os, version) => `Mozilla/5.0 (iPhone; CPU iPhone OS ${os} like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/${version} Mobile/15E148 Safari/604.1`;
	iphoneUa("18_7", "27.2");
	iphoneUa("18_7", "18.7");
	iphoneUa("16_7", "16.7");
	// src/devices/clientHints.ts
	var CHROME_MAJOR = CHROME_FULL.split(".")[0];
	var GREASE = {
		brand: "Not)A;Brand",
		version: "24"
	};
	var APPLE = /* @__PURE__ */ new Set([
		"ios",
		"ipados",
		"macos",
		"watchos"
	]);
	function freezeBrands(brands) {
		return Object.freeze(brands.map((b) => Object.freeze({ ...b })));
	}
	function chromeBrands() {
		return freezeBrands([
			{
				brand: "Chromium",
				version: CHROME_MAJOR
			},
			{
				brand: "Google Chrome",
				version: CHROME_MAJOR
			},
			GREASE
		]);
	}
	function chromeFullVersionList() {
		return freezeBrands([
			{
				brand: "Chromium",
				version: CHROME_FULL
			},
			{
				brand: "Google Chrome",
				version: CHROME_FULL
			},
			{
				brand: GREASE.brand,
				version: `${GREASE.version}.0.0.0`
			}
		]);
	}
	function hintProfile(platform, category) {
		if (APPLE.has(platform)) return null;
		const mobile = category !== "desktop";
		if (platform === "windows") return {
			mobile: false,
			platform: "Windows",
			platformVersion: "15.0.0",
			model: "",
			brands: chromeBrands(),
			fullVersionList: chromeFullVersionList()
		};
		return {
			mobile,
			platform: "Android",
			platformVersion: "10.0.0",
			model: "",
			brands: chromeBrands(),
			fullVersionList: chromeFullVersionList()
		};
	}
	// src/content/uaData.ts
	function uaDataFor(platform, category = "phone") {
		const hint = hintProfile(platform, category);
		if (!hint) return void 0;
		const brands = hint.brands;
		const fullVersionList = hint.fullVersionList;
		const { mobile, platform: name, platformVersion, model } = hint;
		return Object.freeze({
			brands,
			mobile,
			platform: name,
			getHighEntropyValues(_hints) {
				return Promise.resolve({
					brands,
					fullVersionList,
					mobile,
					platform: name,
					platformVersion,
					model
				});
			}
		});
	}
	function installUaData(proto, data) {
		try {
			if (data === void 0) delete proto.userAgentData;
			else Object.defineProperty(proto, "userAgentData", {
				get: () => data,
				configurable: true
			});
		} catch {}
	}
	function appVersionFor(ua) {
		return ua.replace(/^Mozilla\//, "");
	}
	// src/content/viewport.ts
	function installViewportFallback(doc) {
		const named = "meta[name=\"viewport\" i]";
		if (doc.querySelector(named)) return;
		const meta = doc.createElement("meta");
		meta.setAttribute("name", "viewport");
		meta.setAttribute("content", "width=980");
		meta.setAttribute("data-framefit", "viewport");
		const parent = doc.head || doc.documentElement;
		if (!parent) {
			const wait = new ((doc.defaultView?.MutationObserver) ?? globalThis.MutationObserver)(() => {
				if (!doc.documentElement) return;
				wait.disconnect();
				installViewportFallback(doc);
			});
			wait.observe(doc, { childList: true });
			return;
		}
		parent.insertBefore(meta, parent.firstChild);
		const drop = () => {
			if ([...doc.querySelectorAll(named)].some((m) => m !== meta)) meta.remove();
		};
		const Obs = doc.defaultView?.MutationObserver;
		const obs = Obs ? new Obs(drop) : null;
		if (obs && doc.documentElement) obs.observe(doc.documentElement, {
			childList: true,
			subtree: true
		});
		doc.addEventListener("DOMContentLoaded", () => {
			drop();
			obs?.disconnect();
		}, { once: true });
	}
	// src/content/main-world.ts
	function ancestorNames(start) {
		const names = [];
		let current = start;
		for (let depth = 0; depth < 8; depth++) {
			try {
				names.push(current.name);
			} catch {
				break;
			}
			if (current === current.parent) break;
			try {
				current.parent.name;
				current = current.parent;
			} catch {
				break;
			}
		}
		return names;
	}
	(() => {
		try {
			if (window === window.top) return;
			const cfg = firstConfig(ancestorNames(window));
			if (!cfg) return;
			const ownsConfig = parseFrameConfig(window.name) !== null;
			const define = (prop, get) => {
				try {
					Object.defineProperty(Navigator.prototype, prop, {
						get,
						configurable: true
					});
				} catch {}
			};
			const vendor = cfg.ffPlatform === "ios" || cfg.ffPlatform === "ipados" || cfg.ffPlatform === "watchos" || cfg.ffPlatform === "macos" ? "Apple Computer, Inc." : "Google Inc.";
			const platform = navigatorPlatformFor(cfg.ffPlatform);
			const realTouchPoints = Object.getOwnPropertyDescriptor(Navigator.prototype, "maxTouchPoints")?.get;
			const uaData = uaDataFor(cfg.ffPlatform, cfg.ffTouch ? "phone" : "desktop");
			const appVersion = appVersionFor(cfg.ffUA);
			define("userAgent", () => cfg.ffUA);
			define("platform", () => platform);
			define("vendor", () => vendor);
			define("appVersion", () => appVersion);
			installUaData(Navigator.prototype, uaData);
			define("maxTouchPoints", function() {
				return cfg.ffTouch ? 5 : realTouchPoints ? realTouchPoints.call(this) : 0;
			});
			if (cfg.ffScreen) installScreen(window, cfg.ffPlatform, cfg.ffScreen);
			if (cfg.ffTouch) signalTouch(window);
			const computer = window.matchMedia("(prefers-color-scheme: dark)");
			const swap = needsSwap(cfg.ffScheme, computer.matches);
			installMediaOverride(window, cfg.ffTouch, swap);
			if (swap) installSchemeSwap(document);
			computer.addEventListener("change", () => location.reload());
			installViewportFallback(document);
			if (!ownsConfig) return;
			keepLinksInFrame(document);
			const post = (kind) => {
				try {
					window.postMessage({ [BRIDGE_MARKER]: kind }, "*");
				} catch {}
			};
			for (const name of ["pushState", "replaceState"]) try {
				const orig = history[name];
				history[name] = function(...args) {
					const result = orig.apply(this, args);
					post("nav");
					return result;
				};
			} catch {}
			document.addEventListener("DOMContentLoaded", () => post("ready"));
			window.addEventListener("load", () => post("ready"));
		} catch {}
	})();
})();
