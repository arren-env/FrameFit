(function() {
	// src/content/asks.ts
	function bufferAsks(win, isAsk) {
		const pending = /* @__PURE__ */ new Set();
		let tell = null;
		const onMessage = (e) => {
			if (!isAsk(e.data) || e.source === win || !e.source) return;
			if (tell) tell(e.source);
			else pending.add(e.source);
		};
		win.addEventListener("message", onMessage);
		return {
			answer(fn) {
				tell = fn;
				for (const source of pending) fn(source);
				pending.clear();
			},
			drop() {
				win.removeEventListener("message", onMessage);
				pending.clear();
			}
		};
	}
	// src/content/frameConfig.ts
	var MAX_PAGE_NAME = 65536;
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
		if (typeof o.ffPage === "string" && o.ffPage !== "") cfg.ffPage = o.ffPage.slice(0, MAX_PAGE_NAME);
		return cfg;
	}
	var INHERIT_KIND = "inherit";
	var TOUCH_ON_KIND = "touch-on";
	function encodeInherit(touch) {
		return {
			[BRIDGE_MARKER]: INHERIT_KIND,
			touch
		};
	}
	function parseInherit(data) {
		if (!data || typeof data !== "object") return null;
		const o = data;
		if (o["__framefit_bridge__"] !== "inherit" || typeof o.touch !== "boolean") return null;
		return { touch: o.touch };
	}
	function isAsk(data) {
		if (!data || typeof data !== "object") return false;
		return data[BRIDGE_MARKER] === "ask";
	}
	// src/content/gate.ts
	function frameRole(f) {
		if (f.isTop) return "off";
		if (f.parentIsTop) return parseFrameConfig(f.name) ? "sim" : "off";
		return "nested";
	}
	function parseAmISim(r) {
		const o = typeof r === "object" && r !== null ? r : {};
		return {
			sim: o.sim === true,
			touch: o.touch === true
		};
	}
	function touchWanted(role, name, reply) {
		if (!reply.sim) return false;
		if (role === "sim") return parseFrameConfig(name)?.ffTouch === true;
		if (role === "nested") return reply.touch;
		return false;
	}
	// src/content/scheme.ts
	var FEATURE = /(prefers-color-scheme\s*:\s*)(dark|light)\b/gi;
	function swapScheme(text) {
		return text.replace(FEATURE, (_m, head, value) => head + (value.toLowerCase() === "dark" ? "light" : "dark"));
	}
	function needsSwap(want, computerDark) {
		return want !== (computerDark ? "dark" : "light");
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
	// src/content/themeColor.ts
	function rgbaCss(c) {
		const r = Math.round(c.r);
		const g = Math.round(c.g);
		const b = Math.round(c.b);
		if (c.a >= 1) return `rgb(${r}, ${g}, ${b})`;
		return `rgba(${r}, ${g}, ${b}, ${Math.round(c.a * 1e3) / 1e3})`;
	}
	function pickThemeColor(metas, mediaMatches, backgrounds, toRgba) {
		const visible = (css) => {
			const c = toRgba(css);
			return c && c.a > 0 ? rgbaCss(c) : null;
		};
		for (const m of metas) {
			let ok;
			try {
				ok = m.media.trim() === "" || mediaMatches(m.media);
			} catch {
				ok = false;
			}
			if (!ok) continue;
			const c = visible(m.content);
			if (c) return {
				color: c,
				source: "meta"
			};
		}
		for (const bg of backgrounds) {
			const c = visible(bg);
			if (c) return {
				color: c,
				source: "background"
			};
		}
		return {
			color: "rgb(255, 255, 255)",
			source: "background"
		};
	}
	var INITIAL_SCROLL = {
		collapsed: false,
		atTop: true,
		anchor: 0
	};
	function scrollStateAt(scrollTop) {
		const y = Math.max(0, scrollTop);
		return {
			collapsed: false,
			atTop: y <= 0,
			anchor: y
		};
	}
	function rebaseScroll(prev, scrollTop) {
		const y = Math.max(0, scrollTop);
		return {
			collapsed: prev.collapsed,
			atTop: y <= 0,
			anchor: y
		};
	}
	function isAtBottom(scrollTop, viewHeight, scrollHeight) {
		return scrollTop + viewHeight >= scrollHeight - 1;
	}
	function nextScrollState(prev, scrollTop, atBottom = false) {
		const y = Math.max(0, scrollTop);
		const atTop = y <= 0;
		let collapsed = prev.collapsed;
		let anchor = prev.anchor;
		if (atTop) {
			collapsed = false;
			anchor = 0;
		} else if (collapsed && atBottom) anchor = y;
		else if (collapsed) {
			anchor = Math.max(anchor, y);
			if (anchor - y > 12) {
				collapsed = false;
				anchor = y;
			}
		} else {
			anchor = Math.min(anchor, y);
			if (y - anchor > 12) {
				collapsed = true;
				anchor = y;
			}
		}
		const state = {
			collapsed,
			atTop,
			anchor
		};
		if (collapsed === prev.collapsed && atTop === prev.atTop) return { state };
		return {
			state,
			emit: {
				dir: collapsed ? "down" : "up",
				atTop
			}
		};
	}
	// src/content/title.ts
	function watchTitle(doc, onChange) {
		let last = doc.title;
		const obs = new ((doc.defaultView?.MutationObserver) ?? globalThis.MutationObserver)(() => {
			if (doc.title === last) return;
			last = doc.title;
			onChange(last);
		});
		const start = () => {
			if (doc.head) obs.observe(doc.head, {
				childList: true,
				subtree: true,
				characterData: true
			});
		};
		if (doc.head) start();
		else doc.addEventListener("DOMContentLoaded", start, { once: true });
		return () => obs.disconnect();
	}
	var MIN_WIDTH = 200;
	var MAX_WIDTH = 5e3;
	function clampLayoutWidth(n) {
		if (typeof n !== "number" || !Number.isFinite(n)) return null;
		return Math.min(MAX_WIDTH, Math.max(MIN_WIDTH, Math.round(n)));
	}
	function layoutWidthFor(content) {
		if (content === null) return 980;
		const props = /* @__PURE__ */ new Map();
		for (const part of content.split(/[,;]/)) {
			const [k, v] = part.split("=");
			if (k && v !== void 0) props.set(k.trim().toLowerCase(), v.trim().toLowerCase());
		}
		const width = props.get("width");
		if (width === "device-width") return null;
		if (width !== void 0 && /^\d+(\.\d+)?$/.test(width)) return clampLayoutWidth(Number(width));
		if (props.has("initial-scale")) return null;
		return 980;
	}
	function viewportContent(doc) {
		const metas = doc.querySelectorAll("meta[name=\"viewport\" i]");
		const last = metas[metas.length - 1];
		return last ? last.getAttribute("content") ?? "" : null;
	}
	// src/content/touch.ts
	var EDITABLE = "input,textarea,select,[contenteditable]:not([contenteditable=\"false\" i])";
	var MOUSE_POINTER_EVENTS = [
		"pointerdown",
		"pointermove",
		"pointerup",
		"pointercancel",
		"pointerover",
		"pointerout",
		"pointerenter",
		"pointerleave"
	];
	var isEditable = (el) => {
		if (!el || !el.closest) return false;
		return el.closest(EDITABLE) !== null || el.isContentEditable === true;
	};
	var DRAG_THRESHOLD = 5;
	function blockMousePointers(win, active = () => true) {
		const onMousePointer = (ev) => {
			const p = ev;
			if (!p.isTrusted || p.pointerType !== "mouse" || !active()) return;
			if (isEditable(p.target)) return;
			p.stopImmediatePropagation();
		};
		for (const type of MOUSE_POINTER_EVENTS) win.addEventListener(type, onMousePointer, true);
		return () => {
			for (const type of MOUSE_POINTER_EVENTS) win.removeEventListener(type, onMousePointer, true);
		};
	}
	function attachTouch(win, opts = {}) {
		const friction = opts.friction ?? .95;
		const doc = win.document;
		const ctors = win;
		let down = null;
		let startEl = null;
		let moved = false;
		let lastX = 0;
		let lastY = 0;
		let lastT = 0;
		let velX = 0;
		let velY = 0;
		let raf = 0;
		let targetY = null;
		let targetX = null;
		const scroller = (el, axis) => {
			for (let n = el; n && n !== doc.documentElement; n = n.parentElement) {
				const s = win.getComputedStyle(n);
				if (axis === "y" && /(auto|scroll)/.test(s.overflowY) && n.scrollHeight > n.clientHeight) return n;
				if (axis === "x" && /(auto|scroll)/.test(s.overflowX) && n.scrollWidth > n.clientWidth) return n;
			}
			return doc.scrollingElement ?? doc.documentElement;
		};
		const pointer = (type, ev) => {
			try {
				const el = startEl;
				const Ctor = win.PointerEvent;
				if (!el || typeof Ctor !== "function") return;
				el.dispatchEvent(new Ctor(type, {
					bubbles: true,
					cancelable: true,
					composed: true,
					pointerId: 1,
					pointerType: "touch",
					isPrimary: true,
					clientX: ev.clientX,
					clientY: ev.clientY,
					button: type === "pointermove" ? -1 : 0,
					buttons: type === "pointerup" ? 0 : 1
				}));
			} catch {}
		};
		const touch = (type, ev) => {
			try {
				const { Touch, TouchEvent } = ctors;
				const el = startEl;
				if (!Touch || !TouchEvent || !el) return;
				const t = new Touch({
					identifier: 1,
					target: el,
					clientX: ev.clientX,
					clientY: ev.clientY,
					pageX: ev.pageX,
					pageY: ev.pageY,
					screenX: ev.screenX,
					screenY: ev.screenY
				});
				const list = type === "touchend" ? [] : [t];
				el.dispatchEvent(new TouchEvent(type, {
					bubbles: true,
					cancelable: true,
					composed: true,
					touches: list,
					targetTouches: list,
					changedTouches: [t]
				}));
			} catch {}
		};
		const onDown = (ev) => {
			win.cancelAnimationFrame(raf);
			if (ev.button !== 0) return;
			const el = ev.target;
			if (isEditable(el)) return;
			down = ev;
			startEl = el;
			moved = false;
			lastX = ev.clientX;
			lastY = ev.clientY;
			lastT = win.performance.now();
			velX = 0;
			velY = 0;
			targetY = scroller(el, "y");
			targetX = scroller(el, "x");
			pointer("pointerdown", ev);
			touch("touchstart", ev);
		};
		const onUp = (ev) => {
			if (!down) return;
			pointer("pointerup", ev);
			touch("touchend", ev);
			down = null;
			startEl = null;
			if (!moved) return;
			const glide = () => {
				velX *= friction;
				velY *= friction;
				if (Math.abs(velX) < .5 && Math.abs(velY) < .5) return;
				if (targetY) targetY.scrollTop -= velY;
				if (targetX) targetX.scrollLeft -= velX;
				raf = win.requestAnimationFrame(glide);
			};
			raf = win.requestAnimationFrame(glide);
		};
		const onMove = (ev) => {
			if (!down) return;
			if (ev.buttons === 0) {
				onUp(ev);
				return;
			}
			const now = win.performance.now();
			const dx = ev.clientX - lastX;
			const dy = ev.clientY - lastY;
			if (!moved && Math.hypot(ev.clientX - down.clientX, ev.clientY - down.clientY) > DRAG_THRESHOLD) moved = true;
			if (moved) {
				if (targetY) targetY.scrollTop -= dy;
				if (targetX) targetX.scrollLeft -= dx;
				const dt = Math.max(1, now - lastT);
				velX = dx / dt * 16;
				velY = dy / dt * 16;
				ev.preventDefault();
				win.getSelection()?.removeAllRanges();
			}
			lastX = ev.clientX;
			lastY = ev.clientY;
			lastT = now;
			pointer("pointermove", ev);
			touch("touchmove", ev);
		};
		const onClick = (ev) => {
			if (!moved) return;
			ev.preventDefault();
			ev.stopPropagation();
			moved = false;
		};
		const onDragStart = (ev) => ev.preventDefault();
		win.addEventListener("mousedown", onDown, true);
		win.addEventListener("mousemove", onMove, true);
		win.addEventListener("mouseup", onUp, true);
		win.addEventListener("click", onClick, true);
		win.addEventListener("dragstart", onDragStart, true);
		const unblock = blockMousePointers(win);
		return () => {
			win.cancelAnimationFrame(raf);
			win.removeEventListener("mousedown", onDown, true);
			win.removeEventListener("mousemove", onMove, true);
			win.removeEventListener("mouseup", onUp, true);
			win.removeEventListener("click", onClick, true);
			win.removeEventListener("dragstart", onDragStart, true);
			unblock();
			down = null;
			startEl = null;
			moved = false;
		};
	}
	// src/content/frame.ts
	(() => {
		let role;
		try {
			role = frameRole({
				isTop: window === window.top,
				parentIsTop: window.parent === window.top,
				name: window.name
			});
		} catch {
			return;
		}
		if (role === "off") return;
		const isSimFrame = role === "sim";
		const name = window.name;
		const send = (msg) => {
			try {
				return Promise.resolve(chrome.runtime.sendMessage(msg)).catch(() => void 0);
			} catch {
				return Promise.resolve(void 0);
			}
		};
		const hideScrollbars = () => {
			const style = document.createElement("style");
			style.textContent = "::-webkit-scrollbar{display:none!important}html{scrollbar-width:none!important}";
			(document.head || document.documentElement).appendChild(style);
		};
		const armTouch = (wanted) => {
			try {
				if (wanted && window.matchMedia("(hover: hover)").matches) {
					attachTouch(window);
					window.postMessage({ [BRIDGE_MARKER]: TOUCH_ON_KIND }, "*");
				}
			} catch {}
		};
		if (!isSimFrame) {
			let touch = null;
			const waiting = /* @__PURE__ */ new Set();
			const tell = (source) => {
				if (touch === null) return;
				try {
					source.postMessage(encodeInherit(touch), "*");
				} catch {}
			};
			window.addEventListener("message", (e) => {
				if (e.source === window.parent) {
					const inherited = parseInherit(e.data);
					if (!inherited || touch !== null) return;
					touch = inherited.touch;
					armTouch(touch);
					hideScrollbars();
					for (const source of waiting) tell(source);
					waiting.clear();
					return;
				}
				if (!isAsk(e.data) || !e.source || e.source === window) return;
				const source = e.source;
				if (touch === null) waiting.add(source);
				else tell(source);
			});
			try {
				window.parent.postMessage({ [BRIDGE_MARKER]: "ask" }, "*");
			} catch {}
			return;
		}
		const replyP = send({ type: "frame/am-i-sim" }).then(parseAmISim);
		const scrollTop = () => document.scrollingElement?.scrollTop ?? window.scrollY;
		let scroll = INITIAL_SCROLL;
		let paint;
		const toRgba = (css) => {
			if (paint === void 0) try {
				const c = document.createElement("canvas");
				c.width = c.height = 1;
				paint = c.getContext("2d", { willReadFrequently: true });
			} catch {
				paint = null;
			}
			const ctx = paint;
			if (!ctx || !css) return null;
			ctx.fillStyle = "#000";
			ctx.fillStyle = css;
			const first = ctx.fillStyle;
			ctx.fillStyle = "#fff";
			ctx.fillStyle = css;
			if (ctx.fillStyle !== first) return null;
			ctx.clearRect(0, 0, 1, 1);
			ctx.fillRect(0, 0, 1, 1);
			const [r, g, b, a] = ctx.getImageData(0, 0, 1, 1).data;
			return {
				r,
				g,
				b,
				a: a / 255
			};
		};
		const cfg = parseFrameConfig(name);
		const swap = cfg ? needsSwap(cfg.ffScheme, window.matchMedia("(prefers-color-scheme: dark)").matches) : false;
		const mediaMatches = (q) => mediaOverride(q, cfg?.ffTouch === true) ?? window.matchMedia(swap ? swapScheme(q) : q).matches;
		const bgOf = (el) => el ? getComputedStyle(el).backgroundColor : "";
		const themeNow = () => {
			return pickThemeColor([...document.querySelectorAll("meta[name=\"theme-color\" i]")].map((m) => ({
				content: m.content,
				media: m.media
			})), mediaMatches, [bgOf(document.body), bgOf(document.documentElement)], toRgba);
		};
		let lastTheme = null;
		const reportTheme = () => {
			replyP.then((r) => {
				if (!r.sim) return;
				let t;
				try {
					t = themeNow();
				} catch {
					return;
				}
				const key = `${t.source} ${t.color}`;
				if (key === lastTheme) return;
				lastTheme = key;
				send({
					type: "frame/theme",
					color: t.color,
					source: t.source
				});
			});
		};
		let parsed = false;
		let lastLayout;
		const reportViewport = () => {
			if (!parsed || cfg?.ffTouch !== true) return;
			replyP.then((r) => {
				if (!r.sim) return;
				const width = layoutWidthFor(viewportContent(document));
				if (width === lastLayout) return;
				lastLayout = width;
				send({
					type: "frame/viewport",
					width
				});
			});
		};
		let themeQueued = false;
		const queueTheme = () => {
			if (themeQueued) return;
			themeQueued = true;
			setTimeout(() => {
				themeQueued = false;
				reportTheme();
				reportViewport();
			}, 50);
		};
		const isThemeMeta = (n) => n.nodeName === "META";
		try {
			new MutationObserver((records) => {
				if (!parsed && document.body) {
					parsed = true;
					reportViewport();
				}
				for (const m of records) {
					const t = m.target;
					if (m.type === "attributes" ? isThemeMeta(t) || t === document.body || t === document.documentElement : [...m.addedNodes, ...m.removedNodes].some(isThemeMeta)) {
						queueTheme();
						return;
					}
				}
			}).observe(document.documentElement, {
				subtree: true,
				childList: true,
				attributes: true,
				attributeFilter: [
					"content",
					"media",
					"name",
					"class",
					"style"
				]
			});
		} catch {}
		document.addEventListener("DOMContentLoaded", () => {
			parsed = true;
			reportTheme();
			reportViewport();
		}, { once: true });
		window.addEventListener("load", reportTheme, { once: true });
		const report = () => {
			reportTheme();
			scroll = scrollStateAt(scrollTop());
			replyP.then((r) => {
				if (!r.sim) return;
				send({
					type: "frame/navigated",
					url: location.href,
					title: document.title,
					top: true
				});
			});
		};
		window.addEventListener("message", (e) => {
			if (e.source !== window || !e.data || typeof e.data !== "object") return;
			const kind = e.data[BRIDGE_MARKER];
			if (kind === "ready" || kind === "nav") report();
		});
		replyP.then((r) => {
			if (!r.sim) return;
			watchTitle(document, (title) => void send({
				type: "frame/navigated",
				url: location.href,
				title,
				top: true
			}));
		});
		window.addEventListener("scroll", () => {
			const el = document.scrollingElement;
			const y = scrollTop();
			const r = nextScrollState(scroll, y, el ? isAtBottom(y, window.innerHeight, el.scrollHeight) : false);
			scroll = r.state;
			const emit = r.emit;
			if (!emit) return;
			replyP.then((a) => {
				if (a.sim) send({
					type: "frame/scrolled",
					dir: emit.dir,
					atTop: emit.atTop
				});
			});
		}, {
			passive: true,
			capture: true
		});
		window.addEventListener("resize", () => {
			scroll = rebaseScroll(scroll, scrollTop());
		});
		window.addEventListener("pageshow", report);
		window.addEventListener("popstate", report);
		window.addEventListener("hashchange", report);
		const asks = bufferAsks(window, isAsk);
		replyP.then((r) => {
			if (!r.sim) {
				asks.drop();
				return;
			}
			asks.answer((source) => {
				try {
					source.postMessage(encodeInherit(r.touch), "*");
				} catch {}
			});
			armTouch(touchWanted(role, name, r));
			hideScrollbars();
			try {
				chrome.runtime.onMessage.addListener((msg) => {
					if (!msg || msg.type !== "sim/go") return;
					if (msg.action === "back") history.back();
					else if (msg.action === "forward") history.forward();
					else if (msg.action === "reload") location.reload();
				});
			} catch {}
		});
	})();
})();
