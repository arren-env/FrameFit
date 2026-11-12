(function() {
	// src/devices/families.ts
	var TABLE = {
		"iphone-pro": {
			style: "island",
			color: "#a7a29a"
		},
		iphone: {
			style: "island",
			color: "#2f3135"
		},
		"iphone-notch": {
			style: "notch",
			color: "#2f3337"
		},
		"iphone-duo-folded": {
			style: "island",
			color: "#c9c6c0"
		},
		"iphone-duo-open": {
			style: "no-cutout",
			color: "#c9c6c0"
		},
		"iphone-home": {
			style: "home-button",
			color: "#34373c"
		},
		pixel: {
			style: "punch-hole",
			color: "#3a3b3d"
		},
		"pixel-hole-left": {
			style: "punch-hole",
			color: "#2c2c2c"
		},
		"galaxy-ultra": {
			style: "punch-hole",
			color: "#8e9aa8"
		},
		"galaxy-s": {
			style: "punch-hole",
			color: "#2d2e30"
		},
		"galaxy-a": {
			style: "punch-hole",
			color: "#3a3b3f"
		},
		"galaxy-flip": {
			style: "punch-hole",
			color: "#2d3d5c"
		},
		"galaxy-fold-open": {
			style: "tablet",
			color: "#a7acb2"
		},
		"android-hole-left": {
			style: "punch-hole",
			color: "#2b2b2d"
		},
		"android-hole-centre": {
			style: "punch-hole",
			color: "#2b2c30"
		},
		"android-waterdrop": {
			style: "notch",
			color: "#2c2c30"
		},
		"android-notch": {
			style: "notch",
			color: "#2d3442"
		},
		"android-notch-wide": {
			style: "notch",
			color: "#c7c9cc"
		},
		"galaxy-fold-cover": {
			style: "punch-hole",
			color: "#3b3d42"
		},
		"galaxy-flip-cover": {
			style: "punch-hole",
			color: "#2d3d5c"
		},
		"android-no-cutout": {
			style: "no-cutout",
			color: "#2b2c2f"
		},
		"ipad-pro": {
			style: "tablet",
			color: "#2e2e30"
		},
		ipad: {
			style: "tablet",
			color: "#d9dadc"
		},
		"ipad-mini": {
			style: "tablet",
			color: "#ded6c8"
		},
		"macbook-notch": {
			style: "laptop",
			color: "#2f2f31"
		},
		macbook: {
			style: "laptop",
			color: "#8e8f92"
		},
		laptop: {
			style: "laptop",
			color: "#3a3b3e"
		},
		monitor: {
			style: "monitor",
			color: "#2a2a2c"
		},
		"studio-display": {
			style: "monitor",
			color: "#c9cacd"
		},
		"studio-display-xdr": {
			style: "monitor",
			color: "#c9cacd"
		},
		"apple-watch": {
			style: "watch",
			color: "#6b6c6e"
		},
		plain: {
			style: "plain",
			color: "#1b1b1b"
		}
	};
	var FAMILIES = Object.keys(TABLE);
	function styleForFamily(f) {
		return TABLE[f].style;
	}
	function defaultColor(f) {
		return TABLE[f].color;
	}
	var COLOR_RE = /^#[0-9a-f]{6}$/i;
	// src/devices/validate.ts
	var CATEGORIES$1 = [
		"phone",
		"tablet",
		"desktop",
		"watch"
	];
	var PLATFORMS$1 = [
		"ios",
		"ipados",
		"android",
		"macos",
		"windows",
		"wearos",
		"watchos"
	];
	var FRAME_STYLES = [
		"island",
		"notch",
		"punch-hole",
		"home-button",
		"tablet",
		"laptop",
		"monitor",
		"watch",
		"no-cutout",
		"plain"
	];
	var ID_RE = /^[a-z0-9]+(-[a-z0-9]+)*$/;
	var LEGACY_FAMILY = {
		island: "iphone",
		notch: "iphone-notch",
		"punch-hole": "android-hole-centre",
		"home-button": "iphone-home",
		tablet: "ipad",
		laptop: "laptop",
		monitor: "monitor",
		watch: "apple-watch",
		plain: "plain"
	};
	function isRecord$1(v) {
		return typeof v === "object" && v !== null && !Array.isArray(v);
	}
	function str(v, field, min, max, errors, trim = false) {
		if (typeof v !== "string") {
			errors.push(`${field} must be a string`);
			return "";
		}
		const s = trim ? v.trim() : v;
		if (s.length < min || s.length > max) errors.push(`${field} must be ${min}-${max} characters`);
		return s;
	}
	function num(v, field, min, max, integer, errors) {
		if (typeof v !== "number" || !Number.isFinite(v)) {
			errors.push(`${field} must be a number`);
			return 0;
		}
		if (integer && !Number.isInteger(v)) errors.push(`${field} must be an integer`);
		if (v < min || v > max) errors.push(`${field} must be between ${min} and ${max}`);
		return v;
	}
	function oneOf(v, field, allowed, errors) {
		if (typeof v !== "string" || !allowed.includes(v)) {
			errors.push(`${field} must be one of: ${allowed.join(", ")}`);
			return allowed[0];
		}
		return v;
	}
	function validateDevice(input) {
		if (!isRecord$1(input)) return {
			ok: false,
			errors: ["device must be an object"]
		};
		const errors = [];
		const id = str(input.id, "id", 1, 200, errors);
		if (typeof input.id === "string" && !ID_RE.test(input.id)) errors.push("id must be kebab-case (a-z, 0-9, hyphens)");
		const name = str(input.name, "name", 1, 60, errors, true);
		const brand = str(input.brand, "brand", 1, 40, errors, true);
		const category = oneOf(input.category, "category", CATEGORIES$1, errors);
		const platform = oneOf(input.platform, "platform", PLATFORMS$1, errors);
		const width = num(input.width, "width", 100, 4096, true, errors);
		const height = num(input.height, "height", 100, 4096, true, errors);
		const pixelRatio = num(input.pixelRatio, "pixelRatio", .5, 5, false, errors);
		const userAgent = str(input.userAgent, "userAgent", 1, 512, errors);
		const year = input.year === void 0 ? void 0 : num(input.year, "year", 2e3, 2100, true, errors);
		let frame = {
			family: "plain",
			style: "plain",
			radius: 0,
			bezel: 0,
			statusBar: 0
		};
		if (!isRecord$1(input.frame)) errors.push("frame must be an object");
		else {
			const f = input.frame;
			const family = f.family === void 0 && input.custom === true ? (typeof f.style === "string" ? LEGACY_FAMILY[f.style] : void 0) ?? "plain" : oneOf(f.family, "frame.family", FAMILIES, errors);
			const style = styleForFamily(family);
			if (f.style !== void 0) {
				if (oneOf(f.style, "frame.style", FRAME_STYLES, errors) !== style && FRAME_STYLES.includes(f.style)) errors.push(`frame.style must be "${style}" for family ${family}`);
			}
			frame = {
				family,
				style,
				radius: num(f.radius, "frame.radius", 0, 200, false, errors),
				bezel: num(f.bezel, "frame.bezel", 0, 100, false, errors),
				statusBar: num(f.statusBar, "frame.statusBar", 0, 120, false, errors)
			};
			if (f.color !== void 0) {
				if (typeof f.color === "string" && COLOR_RE.test(f.color)) frame.color = f.color.toLowerCase();
				else errors.push("frame.color must be a #rrggbb colour");
			}
		}
		let source = "";
		if (typeof input.source !== "string") errors.push("source must be a string");
		else if (input.source === "custom" || input.source.startsWith("https://")) source = input.source;
		else errors.push("source must be an https:// URL or 'custom'");
		if (errors.length > 0) return {
			ok: false,
			errors
		};
		const device = {
			id,
			name,
			brand,
			category,
			platform,
			width,
			height,
			pixelRatio,
			userAgent,
			frame,
			source
		};
		if (year !== void 0) device.year = year;
		if (input.custom === true) device.custom = true;
		return {
			ok: true,
			device
		};
	}
	function validateCatalogue(input) {
		if (!Array.isArray(input)) return {
			devices: [],
			errors: ["catalogue must be an array"]
		};
		const devices = [];
		const errors = [];
		const seen = /* @__PURE__ */ new Set();
		input.forEach((item, i) => {
			const r = validateDevice(item);
			if (!r.ok) {
				errors.push(`device #${i}: ${r.errors.join("; ")}`);
				return;
			}
			if (seen.has(r.device.id)) {
				errors.push(`device #${i}: duplicate id "${r.device.id}"`);
				return;
			}
			seen.add(r.device.id);
			devices.push(r.device);
		});
		return {
			devices,
			errors
		};
	}
	// src/devices/devices.json
	var devices_default = /*#__PURE__*/ JSON.parse("[{\"id\":\"iphone-15-pro\",\"name\":\"iPhone 15 Pro\",\"brand\":\"Apple\",\"category\":\"phone\",\"platform\":\"ios\",\"width\":393,\"height\":852,\"pixelRatio\":3,\"userAgent\":\"Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.2 Mobile/15E148 Safari/604.1\",\"frame\":{\"family\":\"iphone-pro\",\"color\":\"#a7a29a\",\"radius\":55,\"bezel\":7,\"statusBar\":54},\"year\":2023,\"source\":\"https://raw.githubusercontent.com/ChromeDevTools/devtools-frontend/main/front_end/models/emulation/EmulatedDevices.ts\"},{\"id\":\"pixel-7\",\"name\":\"Pixel 7\",\"brand\":\"Google\",\"category\":\"phone\",\"platform\":\"android\",\"width\":412,\"height\":915,\"pixelRatio\":2.625,\"userAgent\":\"Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36\",\"frame\":{\"family\":\"pixel\",\"color\":\"#3a3b3d\",\"radius\":40,\"bezel\":9,\"statusBar\":36},\"year\":2022,\"source\":\"https://raw.githubusercontent.com/ChromeDevTools/devtools-frontend/main/front_end/models/emulation/EmulatedDevices.ts\"},{\"id\":\"iphone-se\",\"name\":\"iPhone SE\",\"brand\":\"Apple\",\"category\":\"phone\",\"platform\":\"ios\",\"width\":375,\"height\":667,\"pixelRatio\":2,\"userAgent\":\"Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.2 Mobile/15E148 Safari/604.1\",\"frame\":{\"family\":\"iphone-home\",\"color\":\"#34373c\",\"radius\":0,\"bezel\":22,\"statusBar\":20},\"year\":2022,\"source\":\"https://raw.githubusercontent.com/ChromeDevTools/devtools-frontend/main/front_end/models/emulation/EmulatedDevices.ts\"},{\"id\":\"ipad-pro-13\",\"name\":\"iPad Pro 13-inch\",\"brand\":\"Apple\",\"category\":\"tablet\",\"platform\":\"ipados\",\"width\":1032,\"height\":1376,\"pixelRatio\":2,\"userAgent\":\"Mozilla/5.0 (iPad; CPU OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.2 Mobile/15E148 Safari/604.1\",\"frame\":{\"family\":\"ipad-pro\",\"color\":\"#2e2e30\",\"radius\":18,\"bezel\":16,\"statusBar\":24},\"year\":2024,\"source\":\"https://raw.githubusercontent.com/ChromeDevTools/devtools-frontend/main/front_end/models/emulation/EmulatedDevices.ts\"},{\"id\":\"laptop-hidpi\",\"name\":\"Laptop (HiDPI)\",\"brand\":\"Generic\",\"category\":\"desktop\",\"platform\":\"macos\",\"width\":1440,\"height\":900,\"pixelRatio\":2,\"userAgent\":\"Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.2 Safari/605.1.15\",\"frame\":{\"family\":\"laptop\",\"color\":\"#c9cacc\",\"radius\":6,\"bezel\":14,\"statusBar\":0},\"source\":\"https://raw.githubusercontent.com/ChromeDevTools/devtools-frontend/main/front_end/models/emulation/EmulatedDevices.ts\"},{\"id\":\"monitor-full-hd\",\"name\":\"Monitor (Full HD)\",\"brand\":\"Generic\",\"category\":\"desktop\",\"platform\":\"windows\",\"width\":1920,\"height\":1080,\"pixelRatio\":1,\"userAgent\":\"Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36\",\"frame\":{\"family\":\"monitor\",\"color\":\"#2a2a2c\",\"radius\":4,\"bezel\":10,\"statusBar\":0},\"source\":\"https://gs.statcounter.com/screen-resolution-stats/desktop/worldwide\"},{\"id\":\"iphone-duo-folded\",\"name\":\"iPhone Duo (folded)\",\"brand\":\"Apple\",\"category\":\"phone\",\"platform\":\"ios\",\"width\":466,\"height\":678,\"pixelRatio\":3,\"frame\":{\"family\":\"iphone-duo-folded\",\"color\":\"#c9c6c0\",\"radius\":55,\"bezel\":9,\"statusBar\":49},\"year\":2026,\"source\":\"https://www.apple.com/iphone-duo/specs/\",\"userAgent\":\"Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.2 Mobile/15E148 Safari/604.1\"},{\"id\":\"iphone-duo-unfolded\",\"name\":\"iPhone Duo (unfolded)\",\"brand\":\"Apple\",\"category\":\"phone\",\"platform\":\"ios\",\"width\":951,\"height\":669,\"pixelRatio\":3,\"frame\":{\"family\":\"iphone-duo-open\",\"color\":\"#c9c6c0\",\"radius\":40,\"bezel\":6,\"statusBar\":49},\"year\":2026,\"source\":\"https://www.apple.com/iphone-duo/specs/\",\"userAgent\":\"Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.2 Mobile/15E148 Safari/604.1\"},{\"id\":\"iphone-18-pro-max\",\"name\":\"iPhone 18 Pro Max\",\"brand\":\"Apple\",\"category\":\"phone\",\"platform\":\"ios\",\"width\":440,\"height\":956,\"pixelRatio\":3,\"frame\":{\"family\":\"iphone-pro\",\"color\":\"#5a2a33\",\"radius\":62,\"bezel\":6,\"statusBar\":54},\"year\":2026,\"source\":\"https://www.apple.com/iphone-18-pro/specs/\",\"userAgent\":\"Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.2 Mobile/15E148 Safari/604.1\"},{\"id\":\"iphone-18-pro\",\"name\":\"iPhone 18 Pro\",\"brand\":\"Apple\",\"category\":\"phone\",\"platform\":\"ios\",\"width\":402,\"height\":874,\"pixelRatio\":3,\"frame\":{\"family\":\"iphone-pro\",\"color\":\"#c8d6de\",\"radius\":62,\"bezel\":6,\"statusBar\":54},\"year\":2026,\"source\":\"https://www.apple.com/iphone-18-pro/specs/\",\"userAgent\":\"Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.2 Mobile/15E148 Safari/604.1\"},{\"id\":\"iphone-17-pro-max\",\"name\":\"iPhone 17 Pro Max\",\"brand\":\"Apple\",\"category\":\"phone\",\"platform\":\"ios\",\"width\":440,\"height\":956,\"pixelRatio\":3,\"userAgent\":\"Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.2 Mobile/15E148 Safari/604.1\",\"frame\":{\"family\":\"iphone-pro\",\"color\":\"#3a4a63\",\"radius\":62,\"bezel\":6,\"statusBar\":54},\"year\":2025,\"source\":\"https://www.ios-resolution.com/\"},{\"id\":\"iphone-17-pro\",\"name\":\"iPhone 17 Pro\",\"brand\":\"Apple\",\"category\":\"phone\",\"platform\":\"ios\",\"width\":402,\"height\":874,\"pixelRatio\":3,\"userAgent\":\"Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.2 Mobile/15E148 Safari/604.1\",\"frame\":{\"family\":\"iphone-pro\",\"color\":\"#d3d5d7\",\"radius\":62,\"bezel\":6,\"statusBar\":54},\"year\":2025,\"source\":\"https://www.ios-resolution.com/\"},{\"id\":\"iphone-air\",\"name\":\"iPhone Air\",\"brand\":\"Apple\",\"category\":\"phone\",\"platform\":\"ios\",\"width\":420,\"height\":912,\"pixelRatio\":3,\"userAgent\":\"Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.2 Mobile/15E148 Safari/604.1\",\"frame\":{\"family\":\"iphone\",\"color\":\"#c9d6e2\",\"radius\":62,\"bezel\":7,\"statusBar\":54},\"year\":2025,\"source\":\"https://www.ios-resolution.com/\"},{\"id\":\"iphone-17\",\"name\":\"iPhone 17\",\"brand\":\"Apple\",\"category\":\"phone\",\"platform\":\"ios\",\"width\":402,\"height\":874,\"pixelRatio\":3,\"userAgent\":\"Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.2 Mobile/15E148 Safari/604.1\",\"frame\":{\"family\":\"iphone\",\"color\":\"#bcaed3\",\"radius\":62,\"bezel\":7,\"statusBar\":54},\"year\":2025,\"source\":\"https://www.ios-resolution.com/\"},{\"id\":\"iphone-16-pro-max\",\"name\":\"iPhone 16 Pro Max\",\"brand\":\"Apple\",\"category\":\"phone\",\"platform\":\"ios\",\"width\":440,\"height\":956,\"pixelRatio\":3,\"userAgent\":\"Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.2 Mobile/15E148 Safari/604.1\",\"frame\":{\"family\":\"iphone-pro\",\"color\":\"#bfa892\",\"radius\":62,\"bezel\":6,\"statusBar\":54},\"year\":2024,\"source\":\"https://www.ios-resolution.com/\"},{\"id\":\"iphone-16-pro\",\"name\":\"iPhone 16 Pro\",\"brand\":\"Apple\",\"category\":\"phone\",\"platform\":\"ios\",\"width\":402,\"height\":874,\"pixelRatio\":3,\"userAgent\":\"Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.2 Mobile/15E148 Safari/604.1\",\"frame\":{\"family\":\"iphone-pro\",\"color\":\"#aca69e\",\"radius\":62,\"bezel\":6,\"statusBar\":54},\"year\":2024,\"source\":\"https://www.ios-resolution.com/\"},{\"id\":\"iphone-16-plus\",\"name\":\"iPhone 16 Plus\",\"brand\":\"Apple\",\"category\":\"phone\",\"platform\":\"ios\",\"width\":430,\"height\":932,\"pixelRatio\":3,\"userAgent\":\"Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.2 Mobile/15E148 Safari/604.1\",\"frame\":{\"family\":\"iphone\",\"color\":\"#6fa59f\",\"radius\":55,\"bezel\":8,\"statusBar\":54},\"year\":2024,\"source\":\"https://www.ios-resolution.com/\"},{\"id\":\"iphone-16\",\"name\":\"iPhone 16\",\"brand\":\"Apple\",\"category\":\"phone\",\"platform\":\"ios\",\"width\":393,\"height\":852,\"pixelRatio\":3,\"userAgent\":\"Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.2 Mobile/15E148 Safari/604.1\",\"frame\":{\"family\":\"iphone\",\"color\":\"#6f80d2\",\"radius\":55,\"bezel\":8,\"statusBar\":54},\"year\":2024,\"source\":\"https://www.ios-resolution.com/\"},{\"id\":\"iphone-16e\",\"name\":\"iPhone 16e\",\"brand\":\"Apple\",\"category\":\"phone\",\"platform\":\"ios\",\"width\":390,\"height\":844,\"pixelRatio\":3,\"userAgent\":\"Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.2 Mobile/15E148 Safari/604.1\",\"frame\":{\"family\":\"iphone-notch\",\"color\":\"#e9e7e3\",\"radius\":47,\"bezel\":9,\"statusBar\":44},\"year\":2025,\"source\":\"https://www.ios-resolution.com/\"},{\"id\":\"iphone-15-pro-max\",\"name\":\"iPhone 15 Pro Max\",\"brand\":\"Apple\",\"category\":\"phone\",\"platform\":\"ios\",\"width\":430,\"height\":932,\"pixelRatio\":3,\"userAgent\":\"Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.2 Mobile/15E148 Safari/604.1\",\"frame\":{\"family\":\"iphone-pro\",\"color\":\"#3f4756\",\"radius\":55,\"bezel\":7,\"statusBar\":54},\"year\":2023,\"source\":\"https://www.ios-resolution.com/\"},{\"id\":\"iphone-15-plus\",\"name\":\"iPhone 15 Plus\",\"brand\":\"Apple\",\"category\":\"phone\",\"platform\":\"ios\",\"width\":430,\"height\":932,\"pixelRatio\":3,\"userAgent\":\"Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.2 Mobile/15E148 Safari/604.1\",\"frame\":{\"family\":\"iphone\",\"color\":\"#36383b\",\"radius\":55,\"bezel\":8,\"statusBar\":54},\"year\":2023,\"source\":\"https://www.ios-resolution.com/\"},{\"id\":\"iphone-15\",\"name\":\"iPhone 15\",\"brand\":\"Apple\",\"category\":\"phone\",\"platform\":\"ios\",\"width\":393,\"height\":852,\"pixelRatio\":3,\"userAgent\":\"Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.2 Mobile/15E148 Safari/604.1\",\"frame\":{\"family\":\"iphone\",\"color\":\"#e6c9cc\",\"radius\":55,\"bezel\":8,\"statusBar\":54},\"year\":2023,\"source\":\"https://www.ios-resolution.com/\"},{\"id\":\"iphone-14-pro-max\",\"name\":\"iPhone 14 Pro Max\",\"brand\":\"Apple\",\"category\":\"phone\",\"platform\":\"ios\",\"width\":430,\"height\":932,\"pixelRatio\":3,\"userAgent\":\"Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.2 Mobile/15E148 Safari/604.1\",\"frame\":{\"family\":\"iphone-pro\",\"color\":\"#3b3a3c\",\"radius\":55,\"bezel\":8,\"statusBar\":54},\"year\":2022,\"source\":\"https://www.ios-resolution.com/\"},{\"id\":\"iphone-14-pro\",\"name\":\"iPhone 14 Pro\",\"brand\":\"Apple\",\"category\":\"phone\",\"platform\":\"ios\",\"width\":393,\"height\":852,\"pixelRatio\":3,\"userAgent\":\"Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.2 Mobile/15E148 Safari/604.1\",\"frame\":{\"family\":\"iphone-pro\",\"color\":\"#5a4f63\",\"radius\":55,\"bezel\":8,\"statusBar\":54},\"year\":2022,\"source\":\"https://www.ios-resolution.com/\"},{\"id\":\"iphone-14-plus\",\"name\":\"iPhone 14 Plus\",\"brand\":\"Apple\",\"category\":\"phone\",\"platform\":\"ios\",\"width\":428,\"height\":926,\"pixelRatio\":3,\"userAgent\":\"Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.2 Mobile/15E148 Safari/604.1\",\"frame\":{\"family\":\"iphone-notch\",\"color\":\"#c9bed8\",\"radius\":53,\"bezel\":9,\"statusBar\":44},\"year\":2022,\"source\":\"https://www.ios-resolution.com/\"},{\"id\":\"iphone-14\",\"name\":\"iPhone 14\",\"brand\":\"Apple\",\"category\":\"phone\",\"platform\":\"ios\",\"width\":390,\"height\":844,\"pixelRatio\":3,\"userAgent\":\"Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.2 Mobile/15E148 Safari/604.1\",\"frame\":{\"family\":\"iphone-notch\",\"color\":\"#2f3337\",\"radius\":47,\"bezel\":9,\"statusBar\":44},\"year\":2022,\"source\":\"https://www.ios-resolution.com/\"},{\"id\":\"iphone-13-pro-max\",\"name\":\"iPhone 13 Pro Max\",\"brand\":\"Apple\",\"category\":\"phone\",\"platform\":\"ios\",\"width\":428,\"height\":926,\"pixelRatio\":3,\"userAgent\":\"Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.2 Mobile/15E148 Safari/604.1\",\"frame\":{\"family\":\"iphone-notch\",\"color\":\"#9fb3c8\",\"radius\":53,\"bezel\":9,\"statusBar\":44},\"year\":2021,\"source\":\"https://www.ios-resolution.com/\"},{\"id\":\"iphone-13-pro\",\"name\":\"iPhone 13 Pro\",\"brand\":\"Apple\",\"category\":\"phone\",\"platform\":\"ios\",\"width\":390,\"height\":844,\"pixelRatio\":3,\"userAgent\":\"Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.2 Mobile/15E148 Safari/604.1\",\"frame\":{\"family\":\"iphone-notch\",\"color\":\"#4b4a48\",\"radius\":47,\"bezel\":9,\"statusBar\":44},\"year\":2021,\"source\":\"https://www.ios-resolution.com/\"},{\"id\":\"iphone-13\",\"name\":\"iPhone 13\",\"brand\":\"Apple\",\"category\":\"phone\",\"platform\":\"ios\",\"width\":390,\"height\":844,\"pixelRatio\":3,\"userAgent\":\"Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.2 Mobile/15E148 Safari/604.1\",\"frame\":{\"family\":\"iphone-notch\",\"color\":\"#2f3337\",\"radius\":47,\"bezel\":9,\"statusBar\":44},\"year\":2021,\"source\":\"https://www.ios-resolution.com/\"},{\"id\":\"iphone-12-pro-max\",\"name\":\"iPhone 12 Pro Max\",\"brand\":\"Apple\",\"category\":\"phone\",\"platform\":\"ios\",\"width\":428,\"height\":926,\"pixelRatio\":3,\"userAgent\":\"Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.2 Mobile/15E148 Safari/604.1\",\"frame\":{\"family\":\"iphone-notch\",\"color\":\"#2e4a5a\",\"radius\":53,\"bezel\":9,\"statusBar\":44},\"year\":2020,\"source\":\"https://www.ios-resolution.com/\"},{\"id\":\"iphone-12-pro\",\"name\":\"iPhone 12 Pro\",\"brand\":\"Apple\",\"category\":\"phone\",\"platform\":\"ios\",\"width\":390,\"height\":844,\"pixelRatio\":3,\"userAgent\":\"Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.2 Mobile/15E148 Safari/604.1\",\"frame\":{\"family\":\"iphone-notch\",\"color\":\"#e3cfae\",\"radius\":47,\"bezel\":9,\"statusBar\":44},\"year\":2020,\"source\":\"https://www.ios-resolution.com/\"},{\"id\":\"iphone-12\",\"name\":\"iPhone 12\",\"brand\":\"Apple\",\"category\":\"phone\",\"platform\":\"ios\",\"width\":390,\"height\":844,\"pixelRatio\":3,\"userAgent\":\"Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.2 Mobile/15E148 Safari/604.1\",\"frame\":{\"family\":\"iphone-notch\",\"color\":\"#2b4a6f\",\"radius\":47,\"bezel\":9,\"statusBar\":44},\"year\":2020,\"source\":\"https://www.ios-resolution.com/\"},{\"id\":\"iphone-11-pro-max\",\"name\":\"iPhone 11 Pro Max\",\"brand\":\"Apple\",\"category\":\"phone\",\"platform\":\"ios\",\"width\":414,\"height\":896,\"pixelRatio\":3,\"userAgent\":\"Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.2 Mobile/15E148 Safari/604.1\",\"frame\":{\"family\":\"iphone-notch\",\"color\":\"#4d5b53\",\"radius\":39,\"bezel\":9,\"statusBar\":44},\"year\":2019,\"source\":\"https://www.ios-resolution.com/\"},{\"id\":\"iphone-11\",\"name\":\"iPhone 11\",\"brand\":\"Apple\",\"category\":\"phone\",\"platform\":\"ios\",\"width\":414,\"height\":896,\"pixelRatio\":2,\"userAgent\":\"Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.2 Mobile/15E148 Safari/604.1\",\"frame\":{\"family\":\"iphone-notch\",\"color\":\"#2f3032\",\"radius\":41,\"bezel\":12,\"statusBar\":44},\"year\":2019,\"source\":\"https://www.ios-resolution.com/\"},{\"id\":\"iphone-xr\",\"name\":\"iPhone XR\",\"brand\":\"Apple\",\"category\":\"phone\",\"platform\":\"ios\",\"width\":414,\"height\":896,\"pixelRatio\":2,\"userAgent\":\"Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.7 Mobile/15E148 Safari/604.1\",\"frame\":{\"family\":\"iphone-notch\",\"color\":\"#a8232c\",\"radius\":41,\"bezel\":12,\"statusBar\":44},\"year\":2018,\"source\":\"https://www.ios-resolution.com/\"},{\"id\":\"iphone-x\",\"name\":\"iPhone X\",\"brand\":\"Apple\",\"category\":\"phone\",\"platform\":\"ios\",\"width\":375,\"height\":812,\"pixelRatio\":3,\"userAgent\":\"Mozilla/5.0 (iPhone; CPU iPhone OS 16_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.7 Mobile/15E148 Safari/604.1\",\"frame\":{\"family\":\"iphone-notch\",\"color\":\"#d4d4d2\",\"radius\":39,\"bezel\":9,\"statusBar\":44},\"year\":2017,\"source\":\"https://www.ios-resolution.com/\"},{\"id\":\"iphone-8-plus\",\"name\":\"iPhone 8 Plus\",\"brand\":\"Apple\",\"category\":\"phone\",\"platform\":\"ios\",\"width\":414,\"height\":736,\"pixelRatio\":3,\"userAgent\":\"Mozilla/5.0 (iPhone; CPU iPhone OS 16_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.7 Mobile/15E148 Safari/604.1\",\"frame\":{\"family\":\"iphone-home\",\"color\":\"#d8d9db\",\"radius\":0,\"bezel\":22,\"statusBar\":20},\"year\":2017,\"source\":\"https://www.ios-resolution.com/\"},{\"id\":\"iphone-8\",\"name\":\"iPhone 8\",\"brand\":\"Apple\",\"category\":\"phone\",\"platform\":\"ios\",\"width\":375,\"height\":667,\"pixelRatio\":2,\"userAgent\":\"Mozilla/5.0 (iPhone; CPU iPhone OS 16_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.7 Mobile/15E148 Safari/604.1\",\"frame\":{\"family\":\"iphone-home\",\"color\":\"#6d6e70\",\"radius\":0,\"bezel\":22,\"statusBar\":20},\"year\":2017,\"source\":\"https://www.ios-resolution.com/\"},{\"id\":\"galaxy-s25-ultra\",\"name\":\"Galaxy S25 Ultra\",\"brand\":\"Samsung\",\"category\":\"phone\",\"platform\":\"android\",\"width\":412,\"height\":891,\"pixelRatio\":3.5,\"userAgent\":\"Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36\",\"frame\":{\"family\":\"galaxy-ultra\",\"color\":\"#8e9aa8\",\"radius\":14,\"bezel\":6,\"statusBar\":36},\"year\":2025,\"source\":\"https://yesviz.com/devices.php\"},{\"id\":\"galaxy-s25-plus\",\"name\":\"Galaxy S25+\",\"brand\":\"Samsung\",\"category\":\"phone\",\"platform\":\"android\",\"width\":412,\"height\":891,\"pixelRatio\":3.5,\"userAgent\":\"Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36\",\"frame\":{\"family\":\"galaxy-s\",\"color\":\"#2f3a52\",\"radius\":40,\"bezel\":7,\"statusBar\":36},\"year\":2025,\"source\":\"https://yesviz.com/devices.php\"},{\"id\":\"galaxy-s25\",\"name\":\"Galaxy S25\",\"brand\":\"Samsung\",\"category\":\"phone\",\"platform\":\"android\",\"width\":360,\"height\":780,\"pixelRatio\":3,\"userAgent\":\"Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36\",\"frame\":{\"family\":\"galaxy-s\",\"color\":\"#b8c7d6\",\"radius\":40,\"bezel\":7,\"statusBar\":36},\"year\":2025,\"source\":\"https://yesviz.com/devices.php\"},{\"id\":\"galaxy-s24\",\"name\":\"Galaxy S24\",\"brand\":\"Samsung\",\"category\":\"phone\",\"platform\":\"android\",\"width\":360,\"height\":780,\"pixelRatio\":3,\"userAgent\":\"Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36\",\"frame\":{\"family\":\"galaxy-s\",\"color\":\"#2d2e30\",\"radius\":40,\"bezel\":7,\"statusBar\":36},\"year\":2024,\"source\":\"https://yesviz.com/devices.php\"},{\"id\":\"galaxy-s23\",\"name\":\"Galaxy S23\",\"brand\":\"Samsung\",\"category\":\"phone\",\"platform\":\"android\",\"width\":360,\"height\":780,\"pixelRatio\":3,\"userAgent\":\"Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36\",\"frame\":{\"family\":\"galaxy-s\",\"color\":\"#2b2b2d\",\"radius\":38,\"bezel\":7,\"statusBar\":36},\"year\":2023,\"source\":\"https://yesviz.com/devices.php\"},{\"id\":\"galaxy-a36\",\"name\":\"Galaxy A36\",\"brand\":\"Samsung\",\"category\":\"phone\",\"platform\":\"android\",\"width\":412,\"height\":918,\"pixelRatio\":2.625,\"userAgent\":\"Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36\",\"frame\":{\"family\":\"galaxy-a\",\"color\":\"#2d2d30\",\"radius\":34,\"bezel\":10,\"statusBar\":36},\"year\":2025,\"source\":\"https://yesviz.com/devices.php\"},{\"id\":\"galaxy-a54\",\"name\":\"Galaxy A54\",\"brand\":\"Samsung\",\"category\":\"phone\",\"platform\":\"android\",\"width\":412,\"height\":892,\"pixelRatio\":2.625,\"userAgent\":\"Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36\",\"frame\":{\"family\":\"galaxy-a\",\"color\":\"#3a3b3f\",\"radius\":34,\"bezel\":10,\"statusBar\":36},\"year\":2023,\"source\":\"https://yesviz.com/devices.php\"},{\"id\":\"galaxy-z-fold-8-ultra-folded\",\"name\":\"Galaxy Z Fold8 Ultra (folded)\",\"brand\":\"Samsung\",\"category\":\"phone\",\"platform\":\"android\",\"width\":411,\"height\":960,\"pixelRatio\":2.625,\"frame\":{\"family\":\"galaxy-fold-cover\",\"color\":\"#5e5a72\",\"radius\":26,\"bezel\":6,\"statusBar\":32},\"year\":2026,\"source\":\"https://news.samsung.com/uk/galaxy-unpacked-july-2026-a-first-look-at-galaxy-z-fold8-ultra-galaxy-z-fold8-and-galaxy-z-flip8\",\"userAgent\":\"Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36\"},{\"id\":\"galaxy-z-fold-8-ultra-unfolded\",\"name\":\"Galaxy Z Fold8 Ultra (unfolded)\",\"brand\":\"Samsung\",\"category\":\"phone\",\"platform\":\"android\",\"width\":859,\"height\":954,\"pixelRatio\":2.625,\"frame\":{\"family\":\"galaxy-fold-open\",\"color\":\"#5e5a72\",\"radius\":18,\"bezel\":8,\"statusBar\":24},\"year\":2026,\"source\":\"https://news.samsung.com/uk/galaxy-unpacked-july-2026-a-first-look-at-galaxy-z-fold8-ultra-galaxy-z-fold8-and-galaxy-z-flip8\",\"userAgent\":\"Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36\"},{\"id\":\"galaxy-z-fold-8-folded\",\"name\":\"Galaxy Z Fold8 (folded)\",\"brand\":\"Samsung\",\"category\":\"phone\",\"platform\":\"android\",\"width\":475,\"height\":751,\"pixelRatio\":2.625,\"frame\":{\"family\":\"galaxy-fold-cover\",\"color\":\"#3c3e44\",\"radius\":26,\"bezel\":6,\"statusBar\":32},\"year\":2026,\"source\":\"https://news.samsung.com/uk/galaxy-unpacked-july-2026-a-first-look-at-galaxy-z-fold8-ultra-galaxy-z-fold8-and-galaxy-z-flip8\",\"userAgent\":\"Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36\"},{\"id\":\"galaxy-z-fold-8-unfolded\",\"name\":\"Galaxy Z Fold8 (unfolded)\",\"brand\":\"Samsung\",\"category\":\"phone\",\"platform\":\"android\",\"width\":933,\"height\":704,\"pixelRatio\":2.625,\"frame\":{\"family\":\"galaxy-fold-open\",\"color\":\"#3c3e44\",\"radius\":18,\"bezel\":8,\"statusBar\":24},\"year\":2026,\"source\":\"https://news.samsung.com/uk/galaxy-unpacked-july-2026-a-first-look-at-galaxy-z-fold8-ultra-galaxy-z-fold8-and-galaxy-z-flip8\",\"userAgent\":\"Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36\"},{\"id\":\"galaxy-z-flip-8\",\"name\":\"Galaxy Z Flip8\",\"brand\":\"Samsung\",\"category\":\"phone\",\"platform\":\"android\",\"width\":411,\"height\":960,\"pixelRatio\":2.625,\"frame\":{\"family\":\"galaxy-flip\",\"color\":\"#e5bfc8\",\"radius\":30,\"bezel\":7,\"statusBar\":32},\"year\":2026,\"source\":\"https://news.samsung.com/uk/galaxy-unpacked-july-2026-a-first-look-at-galaxy-z-fold8-ultra-galaxy-z-fold8-and-galaxy-z-flip8\",\"userAgent\":\"Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36\"},{\"id\":\"galaxy-z-flip-8-cover\",\"name\":\"Galaxy Z Flip8 (cover)\",\"brand\":\"Samsung\",\"category\":\"phone\",\"platform\":\"android\",\"width\":361,\"height\":399,\"pixelRatio\":2.625,\"frame\":{\"family\":\"galaxy-flip-cover\",\"color\":\"#e5bfc8\",\"radius\":40,\"bezel\":5,\"statusBar\":28},\"year\":2026,\"source\":\"https://news.samsung.com/uk/galaxy-unpacked-july-2026-a-first-look-at-galaxy-z-fold8-ultra-galaxy-z-fold8-and-galaxy-z-flip8\",\"userAgent\":\"Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36\"},{\"id\":\"galaxy-z-fold-7-unfolded\",\"name\":\"Galaxy Z Fold 7 (unfolded)\",\"brand\":\"Samsung\",\"category\":\"phone\",\"platform\":\"android\",\"width\":984,\"height\":1092,\"pixelRatio\":2,\"userAgent\":\"Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36\",\"frame\":{\"family\":\"galaxy-fold-open\",\"color\":\"#a7acb2\",\"radius\":18,\"bezel\":8,\"statusBar\":24},\"year\":2025,\"source\":\"https://yesviz.com/devices.php\"},{\"id\":\"galaxy-z-flip-7\",\"name\":\"Galaxy Z Flip 7\",\"brand\":\"Samsung\",\"category\":\"phone\",\"platform\":\"android\",\"width\":360,\"height\":840,\"pixelRatio\":3,\"userAgent\":\"Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36\",\"frame\":{\"family\":\"galaxy-flip\",\"color\":\"#2d3d5c\",\"radius\":30,\"bezel\":7,\"statusBar\":36},\"year\":2025,\"source\":\"https://yesviz.com/devices.php\"},{\"id\":\"galaxy-z-fold-2-unfolded\",\"name\":\"Galaxy Z Fold2 (unfolded)\",\"brand\":\"Samsung\",\"category\":\"phone\",\"platform\":\"android\",\"width\":884,\"height\":1104,\"pixelRatio\":2,\"userAgent\":\"Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36\",\"frame\":{\"family\":\"galaxy-fold-open\",\"color\":\"#b79c83\",\"radius\":18,\"bezel\":8,\"statusBar\":24},\"year\":2020,\"source\":\"https://yesviz.com/devices.php\"},{\"id\":\"pixel-9-pro-xl\",\"name\":\"Pixel 9 Pro XL\",\"brand\":\"Google\",\"category\":\"phone\",\"platform\":\"android\",\"width\":448,\"height\":997,\"pixelRatio\":3,\"userAgent\":\"Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36\",\"frame\":{\"family\":\"pixel\",\"color\":\"#3a3b3d\",\"radius\":48,\"bezel\":7,\"statusBar\":36},\"year\":2024,\"source\":\"https://yesviz.com/devices.php\"},{\"id\":\"pixel-8-pro\",\"name\":\"Pixel 8 Pro\",\"brand\":\"Google\",\"category\":\"phone\",\"platform\":\"android\",\"width\":448,\"height\":997,\"pixelRatio\":3,\"userAgent\":\"Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36\",\"frame\":{\"family\":\"pixel\",\"color\":\"#a9c3d8\",\"radius\":44,\"bezel\":7,\"statusBar\":36},\"year\":2023,\"source\":\"https://yesviz.com/devices.php\"},{\"id\":\"pixel-8\",\"name\":\"Pixel 8\",\"brand\":\"Google\",\"category\":\"phone\",\"platform\":\"android\",\"width\":412,\"height\":915,\"pixelRatio\":2.625,\"userAgent\":\"Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36\",\"frame\":{\"family\":\"pixel\",\"color\":\"#2e2f31\",\"radius\":44,\"bezel\":9,\"statusBar\":36},\"year\":2023,\"source\":\"https://yesviz.com/devices.php\"},{\"id\":\"pixel-8a\",\"name\":\"Pixel 8a\",\"brand\":\"Google\",\"category\":\"phone\",\"platform\":\"android\",\"width\":412,\"height\":915,\"pixelRatio\":2.625,\"userAgent\":\"Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36\",\"frame\":{\"family\":\"pixel\",\"color\":\"#b7d1b2\",\"radius\":40,\"bezel\":12,\"statusBar\":36},\"year\":2024,\"source\":\"https://yesviz.com/devices.php\"},{\"id\":\"pixel-7-pro\",\"name\":\"Pixel 7 Pro\",\"brand\":\"Google\",\"category\":\"phone\",\"platform\":\"android\",\"width\":412,\"height\":892,\"pixelRatio\":3.5,\"userAgent\":\"Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36\",\"frame\":{\"family\":\"pixel\",\"color\":\"#8a8b7c\",\"radius\":40,\"bezel\":7,\"statusBar\":36},\"year\":2022,\"source\":\"https://yesviz.com/devices.php\"},{\"id\":\"pixel-7a\",\"name\":\"Pixel 7a\",\"brand\":\"Google\",\"category\":\"phone\",\"platform\":\"android\",\"width\":412,\"height\":915,\"pixelRatio\":2.625,\"userAgent\":\"Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36\",\"frame\":{\"family\":\"pixel\",\"color\":\"#3d3f42\",\"radius\":36,\"bezel\":12,\"statusBar\":36},\"year\":2023,\"source\":\"https://yesviz.com/devices.php\"},{\"id\":\"pixel-6\",\"name\":\"Pixel 6\",\"brand\":\"Google\",\"category\":\"phone\",\"platform\":\"android\",\"width\":412,\"height\":915,\"pixelRatio\":2.625,\"userAgent\":\"Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36\",\"frame\":{\"family\":\"pixel\",\"color\":\"#393a3c\",\"radius\":40,\"bezel\":9,\"statusBar\":36},\"year\":2021,\"source\":\"https://yesviz.com/devices.php\"},{\"id\":\"pixel-5\",\"name\":\"Pixel 5\",\"brand\":\"Google\",\"category\":\"phone\",\"platform\":\"android\",\"width\":393,\"height\":851,\"pixelRatio\":2.75,\"userAgent\":\"Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36\",\"frame\":{\"family\":\"pixel-hole-left\",\"color\":\"#2c2c2c\",\"radius\":30,\"bezel\":8,\"statusBar\":36},\"year\":2020,\"source\":\"https://yesviz.com/devices.php\"},{\"id\":\"oneplus-13\",\"name\":\"OnePlus 13\",\"brand\":\"OnePlus\",\"category\":\"phone\",\"platform\":\"android\",\"width\":412,\"height\":905,\"pixelRatio\":3.5,\"userAgent\":\"Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36\",\"frame\":{\"family\":\"android-hole-centre\",\"color\":\"#252628\",\"radius\":36,\"bezel\":7,\"statusBar\":36},\"year\":2025,\"source\":\"https://yesviz.com/devices.php\"},{\"id\":\"oneplus-12\",\"name\":\"OnePlus 12\",\"brand\":\"OnePlus\",\"category\":\"phone\",\"platform\":\"android\",\"width\":412,\"height\":905,\"pixelRatio\":3.5,\"userAgent\":\"Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36\",\"frame\":{\"family\":\"android-hole-centre\",\"color\":\"#2f4a44\",\"radius\":36,\"bezel\":7,\"statusBar\":36},\"year\":2024,\"source\":\"https://yesviz.com/devices.php\"},{\"id\":\"oneplus-nord-4\",\"name\":\"OnePlus Nord 4\",\"brand\":\"OnePlus\",\"category\":\"phone\",\"platform\":\"android\",\"width\":360,\"height\":924,\"pixelRatio\":3,\"userAgent\":\"Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36\",\"frame\":{\"family\":\"android-hole-centre\",\"color\":\"#2b2c30\",\"radius\":36,\"bezel\":8,\"statusBar\":36},\"year\":2024,\"source\":\"https://yesviz.com/devices.php\"},{\"id\":\"oneplus-10-pro\",\"name\":\"OnePlus 10 Pro\",\"brand\":\"OnePlus\",\"category\":\"phone\",\"platform\":\"android\",\"width\":412,\"height\":919,\"pixelRatio\":3.5,\"userAgent\":\"Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36\",\"frame\":{\"family\":\"android-hole-left\",\"color\":\"#2b2b2d\",\"radius\":34,\"bezel\":6,\"statusBar\":36},\"year\":2022,\"source\":\"https://yesviz.com/devices.php\"},{\"id\":\"oneplus-9\",\"name\":\"OnePlus 9\",\"brand\":\"OnePlus\",\"category\":\"phone\",\"platform\":\"android\",\"width\":412,\"height\":915,\"pixelRatio\":2.625,\"userAgent\":\"Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36\",\"frame\":{\"family\":\"android-hole-left\",\"color\":\"#b9d3dc\",\"radius\":34,\"bezel\":7,\"statusBar\":36},\"year\":2021,\"source\":\"https://yesviz.com/devices.php\"},{\"id\":\"xiaomi-mi-10\",\"name\":\"Xiaomi Mi 10\",\"brand\":\"Xiaomi\",\"category\":\"phone\",\"platform\":\"android\",\"width\":393,\"height\":851,\"pixelRatio\":2.75,\"userAgent\":\"Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36\",\"frame\":{\"family\":\"android-hole-left\",\"color\":\"#6b8a86\",\"radius\":34,\"bezel\":6,\"statusBar\":36},\"year\":2020,\"source\":\"https://yesviz.com/devices.php\"},{\"id\":\"xiaomi-mi-10t-pro\",\"name\":\"Xiaomi Mi 10T Pro\",\"brand\":\"Xiaomi\",\"category\":\"phone\",\"platform\":\"android\",\"width\":393,\"height\":873,\"pixelRatio\":2.75,\"userAgent\":\"Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36\",\"frame\":{\"family\":\"android-hole-left\",\"color\":\"#2a2b2e\",\"radius\":30,\"bezel\":8,\"statusBar\":36},\"year\":2020,\"source\":\"https://yesviz.com/devices.php\"},{\"id\":\"xiaomi-redmi-note-9-pro\",\"name\":\"Redmi Note 9 Pro\",\"brand\":\"Xiaomi\",\"category\":\"phone\",\"platform\":\"android\",\"width\":393,\"height\":873,\"pixelRatio\":2.75,\"userAgent\":\"Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36\",\"frame\":{\"family\":\"android-hole-centre\",\"color\":\"#3a3d42\",\"radius\":30,\"bezel\":9,\"statusBar\":36},\"year\":2020,\"source\":\"https://yesviz.com/devices.php\"},{\"id\":\"xiaomi-redmi-note-8-pro\",\"name\":\"Redmi Note 8 Pro\",\"brand\":\"Xiaomi\",\"category\":\"phone\",\"platform\":\"android\",\"width\":393,\"height\":851,\"pixelRatio\":2.75,\"userAgent\":\"Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36\",\"frame\":{\"family\":\"android-waterdrop\",\"color\":\"#4a4d52\",\"radius\":26,\"bezel\":9,\"statusBar\":36},\"year\":2019,\"source\":\"https://yesviz.com/devices.php\"},{\"id\":\"huawei-mate-30-pro\",\"name\":\"Huawei Mate 30 Pro\",\"brand\":\"Huawei\",\"category\":\"phone\",\"platform\":\"android\",\"width\":392,\"height\":800,\"pixelRatio\":3,\"userAgent\":\"Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36\",\"frame\":{\"family\":\"android-notch-wide\",\"color\":\"#c7c9cc\",\"radius\":34,\"bezel\":4,\"statusBar\":36},\"year\":2019,\"source\":\"https://yesviz.com/devices.php\"},{\"id\":\"huawei-mate-20-pro\",\"name\":\"Huawei Mate 20 Pro\",\"brand\":\"Huawei\",\"category\":\"phone\",\"platform\":\"android\",\"width\":360,\"height\":780,\"pixelRatio\":4,\"userAgent\":\"Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36\",\"frame\":{\"family\":\"android-notch-wide\",\"color\":\"#4b3d6b\",\"radius\":34,\"bezel\":6,\"statusBar\":36},\"year\":2018,\"source\":\"https://yesviz.com/devices.php\"},{\"id\":\"huawei-nova-7i\",\"name\":\"Huawei Nova 7i\",\"brand\":\"Huawei\",\"category\":\"phone\",\"platform\":\"android\",\"width\":360,\"height\":770,\"pixelRatio\":3,\"userAgent\":\"Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36\",\"frame\":{\"family\":\"android-hole-left\",\"color\":\"#2a2a2c\",\"radius\":30,\"bezel\":9,\"statusBar\":36},\"year\":2020,\"source\":\"https://yesviz.com/devices.php\"},{\"id\":\"honor-9x\",\"name\":\"Honor 9X\",\"brand\":\"Honor\",\"category\":\"phone\",\"platform\":\"android\",\"width\":360,\"height\":780,\"pixelRatio\":3,\"userAgent\":\"Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36\",\"frame\":{\"family\":\"android-no-cutout\",\"color\":\"#2b2c2f\",\"radius\":26,\"bezel\":8,\"statusBar\":36},\"year\":2019,\"source\":\"https://yesviz.com/devices.php\"},{\"id\":\"honor-8x\",\"name\":\"Honor 8X\",\"brand\":\"Honor\",\"category\":\"phone\",\"platform\":\"android\",\"width\":360,\"height\":780,\"pixelRatio\":3,\"userAgent\":\"Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36\",\"frame\":{\"family\":\"android-notch\",\"color\":\"#2d4f8e\",\"radius\":26,\"bezel\":8,\"statusBar\":36},\"year\":2018,\"source\":\"https://yesviz.com/devices.php\"},{\"id\":\"vivo-y20\",\"name\":\"vivo Y20\",\"brand\":\"vivo\",\"category\":\"phone\",\"platform\":\"android\",\"width\":385,\"height\":854,\"pixelRatio\":1.875,\"userAgent\":\"Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36\",\"frame\":{\"family\":\"android-waterdrop\",\"color\":\"#2c2c30\",\"radius\":26,\"bezel\":9,\"statusBar\":36},\"year\":2020,\"source\":\"https://yesviz.com/devices.php\"},{\"id\":\"ipad-pro-11-m4\",\"name\":\"iPad Pro 11-inch (M4)\",\"brand\":\"Apple\",\"category\":\"tablet\",\"platform\":\"ipados\",\"width\":834,\"height\":1210,\"pixelRatio\":2,\"userAgent\":\"Mozilla/5.0 (iPad; CPU OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.2 Mobile/15E148 Safari/604.1\",\"frame\":{\"family\":\"ipad-pro\",\"color\":\"#d6d7d9\",\"radius\":18,\"bezel\":16,\"statusBar\":24},\"year\":2024,\"source\":\"https://www.ios-resolution.com/\"},{\"id\":\"ipad-air-11-m2\",\"name\":\"iPad Air 11-inch (M2)\",\"brand\":\"Apple\",\"category\":\"tablet\",\"platform\":\"ipados\",\"width\":820,\"height\":1180,\"pixelRatio\":2,\"userAgent\":\"Mozilla/5.0 (iPad; CPU OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.2 Mobile/15E148 Safari/604.1\",\"frame\":{\"family\":\"ipad\",\"color\":\"#9fb1c6\",\"radius\":18,\"bezel\":20,\"statusBar\":24},\"year\":2024,\"source\":\"https://www.ios-resolution.com/\"},{\"id\":\"ipad-mini-7\",\"name\":\"iPad mini (7th gen)\",\"brand\":\"Apple\",\"category\":\"tablet\",\"platform\":\"ipados\",\"width\":744,\"height\":1133,\"pixelRatio\":2,\"userAgent\":\"Mozilla/5.0 (iPad; CPU OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.2 Mobile/15E148 Safari/604.1\",\"frame\":{\"family\":\"ipad-mini\",\"color\":\"#ded6c8\",\"radius\":20,\"bezel\":18,\"statusBar\":24},\"year\":2024,\"source\":\"https://www.ios-resolution.com/\"},{\"id\":\"ipad-11th-gen\",\"name\":\"iPad (11th gen)\",\"brand\":\"Apple\",\"category\":\"tablet\",\"platform\":\"ipados\",\"width\":820,\"height\":1180,\"pixelRatio\":2,\"userAgent\":\"Mozilla/5.0 (iPad; CPU OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.2 Mobile/15E148 Safari/604.1\",\"frame\":{\"family\":\"ipad\",\"color\":\"#d9dadc\",\"radius\":18,\"bezel\":20,\"statusBar\":24},\"year\":2025,\"source\":\"https://www.ios-resolution.com/\"},{\"id\":\"macbook-air-13-m4\",\"name\":\"MacBook Air 13-inch (M4)\",\"brand\":\"Apple\",\"category\":\"desktop\",\"platform\":\"macos\",\"width\":1280,\"height\":832,\"pixelRatio\":2,\"userAgent\":\"Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.2 Safari/605.1.15\",\"frame\":{\"family\":\"macbook-notch\",\"color\":\"#c7d3dc\",\"radius\":10,\"bezel\":14,\"statusBar\":0},\"year\":2025,\"source\":\"https://yesviz.com/devices.php\"},{\"id\":\"macbook-air-15-m4\",\"name\":\"MacBook Air 15-inch (M4)\",\"brand\":\"Apple\",\"category\":\"desktop\",\"platform\":\"macos\",\"width\":1440,\"height\":932,\"pixelRatio\":2,\"userAgent\":\"Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.2 Safari/605.1.15\",\"frame\":{\"family\":\"macbook-notch\",\"color\":\"#2e3440\",\"radius\":10,\"bezel\":14,\"statusBar\":0},\"year\":2025,\"source\":\"https://yesviz.com/devices.php\"},{\"id\":\"macbook-pro-14-m4\",\"name\":\"MacBook Pro 14-inch (M4)\",\"brand\":\"Apple\",\"category\":\"desktop\",\"platform\":\"macos\",\"width\":1512,\"height\":982,\"pixelRatio\":2,\"userAgent\":\"Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.2 Safari/605.1.15\",\"frame\":{\"family\":\"macbook-notch\",\"color\":\"#2f2f31\",\"radius\":10,\"bezel\":14,\"statusBar\":0},\"year\":2024,\"source\":\"https://yesviz.com/devices.php\"},{\"id\":\"macbook-pro-16-m4\",\"name\":\"MacBook Pro 16-inch (M4)\",\"brand\":\"Apple\",\"category\":\"desktop\",\"platform\":\"macos\",\"width\":1728,\"height\":1117,\"pixelRatio\":2,\"userAgent\":\"Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.2 Safari/605.1.15\",\"frame\":{\"family\":\"macbook-notch\",\"color\":\"#d3d4d6\",\"radius\":10,\"bezel\":14,\"statusBar\":0},\"year\":2024,\"source\":\"https://yesviz.com/devices.php\"},{\"id\":\"macbook-pro-16-2019\",\"name\":\"MacBook Pro 16-inch (2019)\",\"brand\":\"Apple\",\"category\":\"desktop\",\"platform\":\"macos\",\"width\":1536,\"height\":960,\"pixelRatio\":2,\"userAgent\":\"Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.2 Safari/605.1.15\",\"frame\":{\"family\":\"macbook\",\"color\":\"#8e8f92\",\"radius\":6,\"bezel\":22,\"statusBar\":0},\"year\":2019,\"source\":\"https://yesviz.com/devices.php\"},{\"id\":\"macbook-air-13-2020\",\"name\":\"MacBook Air 13-inch (2020)\",\"brand\":\"Apple\",\"category\":\"desktop\",\"platform\":\"macos\",\"width\":1280,\"height\":800,\"pixelRatio\":2,\"userAgent\":\"Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.2 Safari/605.1.15\",\"frame\":{\"family\":\"macbook\",\"color\":\"#e2cdb8\",\"radius\":6,\"bezel\":28,\"statusBar\":0},\"year\":2020,\"source\":\"https://yesviz.com/devices.php\"},{\"id\":\"apple-studio-display\",\"name\":\"Studio Display\",\"brand\":\"Apple\",\"category\":\"desktop\",\"platform\":\"macos\",\"width\":2560,\"height\":1440,\"pixelRatio\":2,\"userAgent\":\"Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.2 Safari/605.1.15\",\"frame\":{\"family\":\"studio-display\",\"color\":\"#c9cacd\",\"radius\":6,\"bezel\":51,\"statusBar\":0},\"year\":2026,\"source\":\"https://www.apple.com/studio-display/specs/\"},{\"id\":\"apple-studio-display-xdr\",\"name\":\"Studio Display XDR\",\"brand\":\"Apple\",\"category\":\"desktop\",\"platform\":\"macos\",\"width\":2560,\"height\":1440,\"pixelRatio\":2,\"userAgent\":\"Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.2 Safari/605.1.15\",\"frame\":{\"family\":\"studio-display-xdr\",\"color\":\"#c9cacd\",\"radius\":6,\"bezel\":51,\"statusBar\":0},\"year\":2026,\"source\":\"https://www.apple.com/studio-display-xdr/specs/\"},{\"id\":\"laptop-1536x864\",\"name\":\"Laptop 1536 × 864\",\"brand\":\"Generic\",\"category\":\"desktop\",\"platform\":\"windows\",\"width\":1536,\"height\":864,\"pixelRatio\":1,\"userAgent\":\"Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36\",\"frame\":{\"family\":\"laptop\",\"color\":\"#3a3b3e\",\"radius\":4,\"bezel\":16,\"statusBar\":0},\"source\":\"https://gs.statcounter.com/screen-resolution-stats/desktop/worldwide\"},{\"id\":\"laptop-1366x768\",\"name\":\"Laptop 1366 × 768\",\"brand\":\"Generic\",\"category\":\"desktop\",\"platform\":\"windows\",\"width\":1366,\"height\":768,\"pixelRatio\":1,\"userAgent\":\"Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36\",\"frame\":{\"family\":\"laptop\",\"color\":\"#3a3b3e\",\"radius\":4,\"bezel\":18,\"statusBar\":0},\"source\":\"https://gs.statcounter.com/screen-resolution-stats/desktop/worldwide\"},{\"id\":\"display-1280x720\",\"name\":\"Display 1280 × 720\",\"brand\":\"Generic\",\"category\":\"desktop\",\"platform\":\"windows\",\"width\":1280,\"height\":720,\"pixelRatio\":1,\"userAgent\":\"Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36\",\"frame\":{\"family\":\"laptop\",\"color\":\"#3a3b3e\",\"radius\":4,\"bezel\":18,\"statusBar\":0},\"source\":\"https://gs.statcounter.com/screen-resolution-stats/desktop/worldwide\"},{\"id\":\"monitor-2560x1440\",\"name\":\"Monitor 2560 × 1440\",\"brand\":\"Generic\",\"category\":\"desktop\",\"platform\":\"windows\",\"width\":2560,\"height\":1440,\"pixelRatio\":1,\"userAgent\":\"Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36\",\"frame\":{\"family\":\"monitor\",\"color\":\"#2a2a2c\",\"radius\":4,\"bezel\":10,\"statusBar\":0},\"source\":\"https://gs.statcounter.com/screen-resolution-stats/desktop/worldwide\"},{\"id\":\"apple-watch-series-6-44mm\",\"name\":\"Apple Watch Series 6 (44mm)\",\"brand\":\"Apple\",\"category\":\"watch\",\"platform\":\"watchos\",\"width\":184,\"height\":224,\"pixelRatio\":2,\"userAgent\":\"Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.2 Mobile/15E148 Safari/604.1\",\"frame\":{\"family\":\"apple-watch\",\"color\":\"#6b6c6e\",\"radius\":40,\"bezel\":12,\"statusBar\":0},\"year\":2020,\"source\":\"https://www.ios-resolution.com/\"}]");
	// src/sim/geometry.ts
	var MIN_SCALE = .25;
	var TOUCH_CATEGORIES = /* @__PURE__ */ new Set([
		"phone",
		"tablet",
		"watch"
	]);
	function isTouchDevice(device) {
		return TOUCH_CATEGORIES.has(device.category);
	}
	function canRotate(device) {
		return device.category === "phone" || device.category === "tablet";
	}
	function screenSize(device, o) {
		if (o === "landscape" && canRotate(device)) return {
			width: device.height,
			height: device.width
		};
		return {
			width: device.width,
			height: device.height
		};
	}
	var DEFAULT_STATUS_BAR = {
		ios: 47,
		android: 32,
		wearos: 32
	};
	function statusBarFor(device) {
		return device.frame.statusBar || (DEFAULT_STATUS_BAR[device.platform] ?? 0);
	}
	var ANDROID_CHROME_BAR = 56;
	var ANDROID_GESTURE_BAR = 24;
	function safariMajor(userAgent) {
		const m = /Version\/(\d+)/.exec(userAgent);
		return m ? Number(m[1]) : null;
	}
	var FLOATING_SAFARI = 26;
	function screenUiFor(device) {
		const { category, platform, frame } = device;
		if (category === "desktop" || category === "watch") return "none";
		if (platform === "ipados") return "ipados";
		if (platform === "android" || platform === "wearos") return "android";
		if (platform === "ios" && frame.family.startsWith("iphone-duo")) return "ios-duo";
		if (platform === "ios") {
			const safari = safariMajor(device.userAgent);
			if (safari !== null && safari < FLOATING_SAFARI) return "ios-legacy";
			return frame.style === "home-button" ? "ios-home" : "ios";
		}
		return "none";
	}
	function uiInsets(device, o, collapsed = false) {
		const portrait = o === "portrait";
		const none = {
			top: 0,
			bottom: 0,
			left: 0,
			right: 0
		};
		switch (screenUiFor(device)) {
			case "ios": {
				const sb = statusBarFor(device);
				if (portrait) return {
					...none,
					top: sb
				};
				return device.frame.style === "island" || device.frame.style === "notch" ? {
					...none,
					left: sb,
					right: sb
				} : none;
			}
			case "ios-home": return portrait ? {
				...none,
				top: statusBarFor(device)
			} : none;
			case "ios-legacy": {
				const sb = statusBarFor(device);
				const homeButton = device.frame.style === "home-button";
				if (portrait) {
					const strip = homeButton ? 0 : 34;
					return {
						...none,
						top: sb,
						bottom: (collapsed ? 26 : 99) + strip
					};
				}
				const side = homeButton ? 0 : sb;
				return {
					top: collapsed ? 0 : 50,
					bottom: 0,
					left: side,
					right: side
				};
			}
			case "ios-duo":
				if (device.frame.family === "iphone-duo-folded") return portrait ? {
					...none,
					right: 84,
					bottom: 60
				} : {
					...none,
					left: 84,
					bottom: 60
				};
				return {
					...none,
					top: 49
				};
			case "ipados": return {
				...none,
				top: 74
			};
			case "android": {
				const bar = collapsed ? 0 : ANDROID_CHROME_BAR;
				return portrait ? {
					...none,
					top: statusBarFor(device) + bar,
					bottom: ANDROID_GESTURE_BAR
				} : {
					...none,
					top: bar
				};
			}
			default: return device.frame.family === "macbook-notch" ? {
				...none,
				top: 32
			} : none;
		}
	}
	function pageViewport(device, o, collapsed = false) {
		const s = screenSize(device, o);
		const i = uiInsets(device, o, collapsed);
		return {
			width: s.width - i.left - i.right,
			height: s.height - i.top - i.bottom
		};
	}
	function fitScale(outer, available, padding = 20) {
		const usableW = available.width - 2 * padding;
		const usableH = available.height - 2 * padding;
		const scale = Math.min(usableW / outer.width, usableH / outer.height);
		if (!Number.isFinite(scale)) return MIN_SCALE;
		return Math.min(1, Math.max(MIN_SCALE, scale));
	}
	function clampZoom(z) {
		if (typeof z !== "number" || !Number.isFinite(z)) return 1;
		return Math.min(2, Math.max(.25, z));
	}
	// src/storage/settings.ts
	var chromeLocalStore = {
		async get(key) {
			return (await chrome.storage.local.get(key))[key];
		},
		async set(key, value) {
			await chrome.storage.local.set({ [key]: value });
		}
	};
	var KEY_DEVICES = "customDevices";
	var KEY_FAVOURITES = "favourites";
	var KEY_RECENTS = "recents";
	var KEY_PREFS = "prefs";
	var MAX_CUSTOM = 50;
	var MAX_RECENTS = 8;
	var DEFAULT_PREFS = {
		lastDeviceId: null,
		zoom: "fit",
		orientation: "portrait",
		scheme: null,
		frameless: false
	};
	function isRecord(v) {
		return typeof v === "object" && v !== null && !Array.isArray(v);
	}
	function stringList(v) {
		return Array.isArray(v) ? v.filter((x) => typeof x === "string") : [];
	}
	function normalisePrefs(raw) {
		const p = isRecord(raw) ? raw : {};
		return {
			lastDeviceId: typeof p.lastDeviceId === "string" ? p.lastDeviceId : DEFAULT_PREFS.lastDeviceId,
			zoom: p.zoom === "fit" ? "fit" : typeof p.zoom === "number" ? clampZoom(p.zoom) : DEFAULT_PREFS.zoom,
			orientation: p.orientation === "portrait" || p.orientation === "landscape" ? p.orientation : DEFAULT_PREFS.orientation,
			scheme: p.scheme === "light" || p.scheme === "dark" ? p.scheme : DEFAULT_PREFS.scheme,
			frameless: p.frameless === true
		};
	}
	function randomId() {
		const chars = "abcdefghijklmnopqrstuvwxyz0123456789";
		let s = "";
		for (let i = 0; i < 8; i++) s += chars[Math.floor(Math.random() * 36)];
		return `custom-${s}`;
	}
	function createSettings(store) {
		async function readDevices() {
			const raw = await store.get(KEY_DEVICES);
			if (!Array.isArray(raw)) return [];
			const out = [];
			for (const item of raw) {
				const r = validateDevice(item);
				if (r.ok) out.push(r.device);
			}
			return out;
		}
		async function readFavourites() {
			return stringList(await store.get(KEY_FAVOURITES));
		}
		async function readRecents() {
			return stringList(await store.get(KEY_RECENTS));
		}
		return {
			getCustomDevices: readDevices,
			async saveCustomDevice(input) {
				let candidate = input;
				if (isRecord(input)) {
					const copy = { ...input };
					if (copy.id === void 0) copy.id = randomId();
					if (copy.frame === void 0) copy.frame = {
						family: "plain",
						radius: 24,
						bezel: 12,
						statusBar: 0
					};
					if (copy.brand === void 0) copy.brand = "Custom";
					if (copy.year === void 0) copy.year = (/* @__PURE__ */ new Date()).getFullYear();
					copy.custom = true;
					copy.source = "custom";
					candidate = copy;
				}
				const result = validateDevice(candidate);
				if (!result.ok) return result;
				const devices = await readDevices();
				const index = devices.findIndex((d) => d.id === result.device.id);
				if (index === -1 && devices.length >= MAX_CUSTOM) return {
					ok: false,
					errors: [`You can save at most ${MAX_CUSTOM} custom devices`]
				};
				if (index === -1) devices.push(result.device);
				else devices[index] = result.device;
				await store.set(KEY_DEVICES, devices);
				return result;
			},
			async deleteCustomDevice(id) {
				const devices = await readDevices();
				await store.set(KEY_DEVICES, devices.filter((d) => d.id !== id));
				await store.set(KEY_FAVOURITES, (await readFavourites()).filter((x) => x !== id));
				await store.set(KEY_RECENTS, (await readRecents()).filter((x) => x !== id));
			},
			getFavourites: readFavourites,
			async toggleFavourite(id) {
				const favs = await readFavourites();
				const next = favs.includes(id) ? favs.filter((x) => x !== id) : [...favs, id];
				await store.set(KEY_FAVOURITES, next);
				return next;
			},
			getRecents: readRecents,
			async pushRecent(id) {
				const next = [id, ...(await readRecents()).filter((x) => x !== id)].slice(0, MAX_RECENTS);
				await store.set(KEY_RECENTS, next);
				return next;
			},
			async getPrefs() {
				return normalisePrefs(await store.get(KEY_PREFS));
			},
			async setPrefs(patch) {
				const next = normalisePrefs({
					...normalisePrefs(await store.get(KEY_PREFS)),
					...patch
				});
				await store.set(KEY_PREFS, next);
				return next;
			}
		};
	}
	// src/overlay/dom.ts
	function h(tag, props = {}, kids = []) {
		const el = document.createElement(tag);
		for (const [k, v] of Object.entries(props)) {
			if (v === void 0 || v === null || v === false) continue;
			if (k === "class") el.className = String(v);
			else if (k === "text") el.textContent = String(v);
			else if (k.startsWith("on") && typeof v === "function") el.addEventListener(k.slice(2), v);
			else el.setAttribute(k, v === true ? "" : String(v));
		}
		for (const kid of kids) if (kid) el.appendChild(kid);
		return el;
	}
	var SVG_NS$1 = "http://www.w3.org/2000/svg";
	function svgIcon(paths, size = 26) {
		const s = document.createElementNS(SVG_NS$1, "svg");
		s.setAttribute("viewBox", "0 0 24 24");
		s.setAttribute("width", String(size));
		s.setAttribute("height", String(size));
		s.setAttribute("fill", "none");
		s.setAttribute("stroke", "currentColor");
		s.setAttribute("stroke-width", "2");
		s.setAttribute("stroke-linecap", "round");
		s.setAttribute("stroke-linejoin", "round");
		s.setAttribute("aria-hidden", "true");
		for (const d of paths) {
			const p = document.createElementNS(SVG_NS$1, "path");
			p.setAttribute("d", d);
			s.appendChild(p);
		}
		return s;
	}
	function fillIcon(d, size = 22) {
		const s = document.createElementNS(SVG_NS$1, "svg");
		s.setAttribute("viewBox", "0 0 16 16");
		s.setAttribute("width", String(size));
		s.setAttribute("height", String(size));
		s.setAttribute("fill", "none");
		s.setAttribute("aria-hidden", "true");
		const p = document.createElementNS(SVG_NS$1, "path");
		p.setAttribute("d", d);
		p.setAttribute("fill", "currentColor");
		p.setAttribute("fill-rule", "evenodd");
		p.setAttribute("clip-rule", "evenodd");
		s.appendChild(p);
		return s;
	}
	var THEME_RING = "M8 1a7 7 0 1 1 0 14A7 7 0 0 1 8 1m0 1.5a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11";
	var THEME_HATCH = "M8 2.5V13.5M8 4.1L9.41 2.69M8 6.2L10.88 3.32M8 8.3L12.04 4.26M8 10.4L12.9 5.5M8 12.5L13.42 7.08M9.24 13.36L13.36 9.24";
	function themeIcon(size = 22) {
		const s = fillIcon(THEME_RING, size);
		const hatch = document.createElementNS(SVG_NS$1, "path");
		hatch.setAttribute("d", THEME_HATCH);
		hatch.setAttribute("fill", "none");
		hatch.setAttribute("stroke", "currentColor");
		hatch.setAttribute("stroke-width", "1.1");
		s.appendChild(hatch);
		return s;
	}
	function sheet(css) {
		if (typeof CSSStyleSheet !== "undefined" && typeof CSSStyleSheet.prototype.replaceSync === "function") try {
			const s = new CSSStyleSheet();
			s.replaceSync(css);
			return s;
		} catch {}
		return {
			cssRules: [],
			replaceSync() {}
		};
	}
	// src/overlay/runtime.ts
	function contextValid() {
		try {
			return typeof chrome !== "undefined" && !!chrome.runtime?.id;
		} catch {
			return false;
		}
	}
	async function safeSend(message, onFail, send) {
		try {
			if (!send && !contextValid()) throw new Error("Extension context invalidated");
			return await (send ?? ((m) => chrome.runtime.sendMessage(m)))(message) ?? null;
		} catch {
			onFail?.();
			return null;
		}
	}
	function exitFallback(url, loc) {
		let ok = false;
		try {
			const p = new URL(url).protocol;
			ok = p === "http:" || p === "https:";
		} catch {
			ok = false;
		}
		if (ok) loc.assign(url);
		else loc.reload();
	}
	async function closeView(url, loc, send) {
		if (await safeSend({
			type: "sim/exit",
			url
		}, void 0, send) === null) exitFallback(url, loc);
	}
	function createCloser(loc, send) {
		let closing = false;
		return async (url) => {
			if (closing) return;
			closing = true;
			await closeView(url, loc, send);
		};
	}
	async function recheckOnRestore(e, reload, send) {
		if (!e.persisted) return;
		if (!(await safeSend({ type: "sim/hello" }, void 0, send))?.device) reload();
	}
	function stopThenTakeOver(win, doc, takeOver) {
		try {
			win.stop();
		} catch {}
		if (doc.readyState === "loading") doc.addEventListener("DOMContentLoaded", takeOver, { once: true });
		else takeOver();
	}
	// src/overlay/keys.ts
	function overlayKeyHandler(h) {
		return (e) => {
			if (!e.isTrusted) return;
			if (e.key === "Escape") h.escape();
			else if (e.altKey && e.code === "KeyR") {
				e.preventDefault();
				h.rotate();
			} else if (e.altKey && e.code === "KeyX") {
				e.preventDefault();
				h.close();
			}
		};
	}
	// src/overlay/outside.ts
	function outsideClick(s, path, parts) {
		const out = [];
		if (s.panelOpen) {
			if (!path.some((n) => n === parts.panel || n instanceof Element && (n.classList.contains("dlg") || n.classList.contains("scrim") || n.getAttribute("aria-label") === "Devices"))) out.push({ type: "close-panel" });
		}
		if (s.popover !== "none" && !path.includes(parts.toolbar)) out.push({
			type: "toggle-popover",
			popover: s.popover
		});
		return out;
	}
	// src/sim/url.ts
	var STORE_HOSTS = /* @__PURE__ */ new Set(["chromewebstore.google.com", "chrome.google.com"]);
	function canSimulate(url) {
		if (!url) return false;
		let u;
		try {
			u = new URL(url);
		} catch {
			return false;
		}
		if (u.protocol !== "http:" && u.protocol !== "https:") return false;
		if (STORE_HOSTS.has(u.hostname)) return false;
		return true;
	}
	var LOCAL = /^(localhost|[a-z0-9-]+\.localhost|127(\.\d{1,3}){3}|\[::1\])(:\d+)?([/?#]|$)/i;
	function normalizeAddress(input) {
		const trimmed = input.trim();
		if (!trimmed || /\s/.test(trimmed)) return null;
		const withScheme = LOCAL.test(trimmed) ? `http://${trimmed}` : /^[a-z][a-z0-9+.-]*:/i.test(trimmed) ? trimmed : `https://${trimmed}`;
		return canSimulate(withScheme) ? withScheme : null;
	}
	// src/overlay/icons.ts
	var ICON = {
		back: ["M15 5l-7 7 7 7"],
		forward: ["M9 5l7 7-7 7"],
		home: ["M3 11l9-8 9 8", "M5 10v10h14V10"],
		globe: ["M12 3a9 9 0 1 0 0 18a9 9 0 0 0 0-18z", "M3 12h18"],
		lines: [
			"M4 6h16",
			"M4 12h16",
			"M4 18h10"
		],
		moreV: [
			"M12 5h.01",
			"M12 12h.01",
			"M12 19h.01"
		],
		reload: ["M20 11a8 8 0 1 0-2.3 6.3", "M20 4v7h-7"],
		more: [
			"M5 12h.01",
			"M12 12h.01",
			"M19 12h.01"
		],
		share: [
			"M12 3v12",
			"M8 7l4-4 4 4",
			"M8 10H5v11h14V10h-3"
		],
		book: ["M12 6.5C10 5 7 4.5 3.5 5v14c3.5-.5 6.5 0 8.5 1.5c2-1.5 5-2 8.5-1.5V5C17 4.5 14 5 12 6.5z", "M12 6.5v14"],
		tabs: ["M8 8h12v12H8z", "M4 16V4h12"],
		plus: ["M12 5v14", "M5 12h14"]
	};
	// src/overlay/navBar.ts
	function needsNavBar(device) {
		return screenUiFor(device) === "none";
	}
	function createNavBar(dispatch, onGo) {
		const go = (label, action, paths) => h("button", {
			type: "button",
			class: "ico",
			title: label,
			"aria-label": label,
			onclick: () => onGo(action)
		}, [svgIcon([...paths], 18)]);
		const host = h("span", {
			class: "host",
			contenteditable: "true",
			role: "textbox",
			"aria-label": "Address",
			spellcheck: "false"
		});
		host.addEventListener("focus", () => {
			host.textContent = host.dataset.url || host.dataset.host || "";
		});
		host.addEventListener("blur", () => {
			host.textContent = host.dataset.host || "";
		});
		host.addEventListener("keydown", (e) => {
			if (e.key === "Escape") {
				host.blur();
				return;
			}
			if (e.key !== "Enter") return;
			e.preventDefault();
			const next = normalizeAddress(host.textContent ?? "");
			if (next) dispatch({
				type: "navigate",
				url: next
			});
			host.blur();
		});
		const el = h("div", {
			class: "navbar",
			hidden: true
		}, [
			go("Back", "back", ICON.back),
			go("Forward", "forward", ICON.forward),
			go("Reload", "reload", ICON.reload),
			h("div", { class: "field" }, [host])
		]);
		return {
			el,
			update(s) {
				el.hidden = !needsNavBar(s.device);
				host.dataset.host = s.host;
				host.dataset.url = s.url;
				if (!host.matches(":focus")) host.textContent = s.host;
			}
		};
	}
	// src/overlay/state.ts
	function hostOf(url) {
		try {
			return new URL(url).hostname;
		} catch {
			return null;
		}
	}
	function initialState(device, url, prefs, computerDark = false) {
		return {
			device,
			orientation: canRotate(device) ? prefs.orientation : "portrait",
			zoom: prefs.zoom,
			url,
			host: hostOf(url) ?? "",
			panelOpen: false,
			popover: "none",
			frameKey: 0,
			navKey: 0,
			barsCollapsed: false,
			pageColor: null,
			pageSource: null,
			layoutWidth: null,
			scheme: prefs.scheme ?? (computerDark ? "dark" : "light"),
			frameless: prefs.frameless ?? false
		};
	}
	function reduce(s, a) {
		switch (a.type) {
			case "set-device": return {
				...s,
				device: a.device,
				orientation: canRotate(a.device) ? s.orientation : "portrait",
				panelOpen: false,
				popover: "none",
				frameKey: s.frameKey + 1,
				barsCollapsed: false,
				pageColor: null,
				pageSource: null,
				layoutWidth: null
			};
			case "rotate":
				if (!canRotate(s.device)) return s;
				return {
					...s,
					orientation: s.orientation === "portrait" ? "landscape" : "portrait"
				};
			case "set-zoom": return {
				...s,
				zoom: a.zoom === "fit" ? "fit" : clampZoom(a.zoom),
				popover: "none"
			};
			case "navigate": {
				const url = normalizeAddress(a.url);
				if (!url || url === s.url) return s;
				return {
					...s,
					url,
					host: hostOf(url) ?? s.host,
					navKey: s.navKey + 1,
					barsCollapsed: false,
					pageColor: null,
					pageSource: null,
					layoutWidth: null
				};
			}
			case "frame-navigated": return {
				...s,
				url: a.url,
				host: hostOf(a.url) ?? s.host,
				barsCollapsed: false
			};
			case "reload-frame": return {
				...s,
				frameKey: s.frameKey + 1,
				barsCollapsed: false,
				pageColor: null,
				pageSource: null,
				layoutWidth: null
			};
			case "toggle-scheme": return {
				...s,
				scheme: s.scheme === "dark" ? "light" : "dark",
				frameKey: s.frameKey + 1,
				barsCollapsed: false,
				pageColor: null,
				pageSource: null,
				layoutWidth: null
			};
			case "toggle-frame": return {
				...s,
				frameless: !s.frameless
			};
			case "bars-collapse": return s.barsCollapsed ? s : {
				...s,
				barsCollapsed: true
			};
			case "bars-expand": return s.barsCollapsed ? {
				...s,
				barsCollapsed: false
			} : s;
			case "page-viewport": return s.layoutWidth === a.width ? s : {
				...s,
				layoutWidth: a.width
			};
			case "page-theme": return s.pageColor === a.color && s.pageSource === a.source ? s : {
				...s,
				pageColor: a.color,
				pageSource: a.source
			};
			case "toggle-panel": return {
				...s,
				panelOpen: !s.panelOpen,
				popover: "none"
			};
			case "close-panel": return {
				...s,
				panelOpen: false
			};
			case "toggle-popover": return {
				...s,
				popover: s.popover === a.popover ? "none" : a.popover,
				panelOpen: false
			};
		}
	}
	// src/content/frameConfig.ts
	var MAX_PAGE_NAME = 65536;
	function encodeFrameConfig(c) {
		return JSON.stringify({
			ffUA: c.ffUA,
			ffPlatform: c.ffPlatform,
			ffTouch: c.ffTouch,
			ffScheme: c.ffScheme,
			ffScreen: c.ffScreen,
			ffPage: c.ffPage === void 0 || c.ffPage === "" ? void 0 : c.ffPage.slice(0, MAX_PAGE_NAME)
		});
	}
	// src/overlay/bodies/svg.ts
	var NS$1 = "http://www.w3.org/2000/svg";
	function el(tag, attrs = {}, parent) {
		const e = document.createElementNS(NS$1, tag);
		for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, String(v));
		if (parent) parent.appendChild(e);
		return e;
	}
	var r2 = (n) => Math.round(n * 100) / 100;
	function rrect(x, y, w, h, r) {
		const k = Math.max(0, Math.min(r, w / 2, h / 2));
		if (k === 0) return `M${r2(x)} ${r2(y)}h${r2(w)}v${r2(h)}h${r2(-w)}Z`;
		return `M${r2(x + k)} ${r2(y)}H${r2(x + w - k)}A${r2(k)} ${r2(k)} 0 0 1 ${r2(x + w)} ${r2(y + k)}V${r2(y + h - k)}A${r2(k)} ${r2(k)} 0 0 1 ${r2(x + w - k)} ${r2(y + h)}H${r2(x + k)}A${r2(k)} ${r2(k)} 0 0 1 ${r2(x)} ${r2(y + h - k)}V${r2(y + k)}A${r2(k)} ${r2(k)} 0 0 1 ${r2(x + k)} ${r2(y)}Z`;
	}
	function rrect4(x, y, w, h, r) {
		const [tl, tr, br, bl] = r.map((v) => Math.max(0, Math.min(v, w / 2, h / 2)));
		const arc = (v, ex, ey) => v ? `A${r2(v)} ${r2(v)} 0 0 1 ${r2(ex)} ${r2(ey)}` : "";
		return `M${r2(x + tl)} ${r2(y)}H${r2(x + w - tr)}${arc(tr, x + w, y + tr)}V${r2(y + h - br)}${arc(br, x + w - br, y + h)}H${r2(x + bl)}${arc(bl, x, y + h - bl)}V${r2(y + tl)}${arc(tl, x + tl, y)}Z`;
	}
	function rgb(hex) {
		const n = parseInt(hex.slice(1), 16);
		return [
			n >> 16 & 255,
			n >> 8 & 255,
			n & 255
		];
	}
	function mix(a, b, t) {
		const x = rgb(a);
		const y = rgb(b);
		return `#${x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, "0")).join("")}`;
	}
	var lighten = (c, t) => mix(c, "#ffffff", t);
	var darken = (c, t) => mix(c, "#000000", t);
	function luminance$1(c) {
		const [r, g, b] = rgb(c);
		return (.2126 * r + .7152 * g + .0722 * b) / 255;
	}
	var counter = 0;
	var Ctx = class {
		color;
		prefix = `ff${++counter}`;
		bodyDefs = el("defs");
		overDefs = el("defs");
		body = el("g");
		over = el("g");
		constructor(color) {
			this.color = color;
		}
		id(name) {
			return `${this.prefix}-${name}`;
		}
		linear(name, stops, dir = [
			0,
			0,
			1,
			1
		], over = false) {
			const g = el("linearGradient", {
				id: this.id(name),
				x1: dir[0],
				y1: dir[1],
				x2: dir[2],
				y2: dir[3]
			}, over ? this.overDefs : this.bodyDefs);
			for (const [offset, c, opacity] of stops) el("stop", {
				offset,
				"stop-color": c,
				...opacity === void 0 ? {} : { "stop-opacity": opacity }
			}, g);
			return `url(#${this.id(name)})`;
		}
		radial(name, stops, over = false) {
			const g = el("radialGradient", {
				id: this.id(name),
				cx: .42,
				cy: .38,
				r: .62
			}, over ? this.overDefs : this.bodyDefs);
			for (const [offset, c, opacity] of stops) el("stop", {
				offset,
				"stop-color": c,
				...opacity === void 0 ? {} : { "stop-opacity": opacity }
			}, g);
			return `url(#${this.id(name)})`;
		}
	};
	function lens(parent, cx, cy, r) {
		el("circle", {
			cx,
			cy,
			r,
			fill: "#07080b"
		}, parent);
		el("circle", {
			cx,
			cy,
			r: r * .62,
			fill: "#101a2e"
		}, parent);
		el("circle", {
			cx: cx - r * .12,
			cy: cy - r * .12,
			r: r * .3,
			fill: "#1f3560"
		}, parent);
		el("circle", {
			cx: cx - r * .3,
			cy: cy - r * .32,
			r: Math.max(.6, r * .14),
			fill: "#ffffff",
			"fill-opacity": .35
		}, parent);
	}
	// src/overlay/bodies/phone.ts
	var PAD = 6;
	function edgeStops(c, f) {
		const l = luminance$1(c);
		const dk = .16 + .3 * l;
		const lt = .5 - .25 * l;
		if (f === "polished") return [
			[0, lighten(c, lt + .2)],
			[.2, darken(c, dk + .15)],
			[.48, lighten(c, lt + .05)],
			[.74, darken(c, dk + .2)],
			[1, lighten(c, lt * .6)]
		];
		if (f === "plastic") return [
			[0, lighten(c, lt * .45)],
			[.5, c],
			[1, darken(c, dk * .8)]
		];
		return [
			[0, lighten(c, lt)],
			[.28, darken(c, dk * .7)],
			[.55, lighten(c, lt * .55)],
			[.8, darken(c, dk)],
			[1, lighten(c, lt * .25)]
		];
	}
	function drawButtons(c, buttons, x, y, w, h) {
		const l = luminance$1(c.color);
		const side = c.linear("btn", [
			[0, darken(c.color, .25 + .3 * l)],
			[.5, lighten(c.color, .45 - .2 * l)],
			[1, darken(c.color, .2 + .25 * l)]
		], [
			0,
			0,
			1,
			0
		]);
		const top = c.linear("btnv", [[0, lighten(c.color, .45 - .2 * l)], [1, darken(c.color, .25 + .3 * l)]], [
			0,
			0,
			0,
			1
		]);
		const outline = {
			stroke: "#000000",
			"stroke-opacity": .45,
			"stroke-width": .6
		};
		for (const b of buttons) {
			const d = b.depth ?? 3.5;
			const part = b.part ?? "button";
			if (b.side === "T") el("rect", {
				x: x + b.at * w,
				y: y - d,
				width: b.len * w,
				height: d + 3,
				rx: 1.5,
				fill: top,
				...outline,
				"data-part": part
			}, c.body);
			else {
				const bx = b.side === "L" ? x - d : x + w - 3;
				const by = y + b.at * h;
				const g = el("g", { "data-part": part }, c.body);
				el("rect", {
					x: bx,
					y: by,
					width: d + 3,
					height: b.len * h,
					rx: 1.6,
					fill: side,
					...outline
				}, g);
				if (part === "camera-control") el("rect", {
					x: b.side === "L" ? bx + .6 : bx + 3.4,
					y: by + 2,
					width: d - 1,
					height: b.len * h - 4,
					rx: 1,
					fill: darken(c.color, .45)
				}, g);
			}
		}
	}
	function drawPhone(c, o) {
		const bt = o.bezelTop ?? o.bezel;
		const bb = o.bezelBottom ?? o.bezel;
		const e = o.edge;
		const sw = o.spineWidth ?? 0;
		const w = o.screen.width + 2 * (o.bezel + e) + sw;
		const h = o.screen.height + bt + bb + 2 * e;
		const x = PAD;
		const y = PAD;
		const R = o.outerRadius ?? o.radius + o.bezel + e;
		const sr = o.spineRadius;
		const RL = sr === void 0 ? R : sr + o.bezel + e;
		const shape = (sx, sy, sw, sh, i) => sr === void 0 ? rrect(sx, sy, sw, sh, R - i) : rrect4(sx, sy, sw, sh, [
			RL - i,
			R - i,
			R - i,
			RL - i
		]);
		const screen = {
			x: x + e + sw + o.bezel,
			y: y + e + bt,
			width: o.screen.width,
			height: o.screen.height,
			radius: o.radius
		};
		if (sr !== void 0) screen.radii = [
			sr,
			o.radius,
			o.radius,
			sr
		];
		drawButtons(c, o.buttons, x, y, w, h);
		el("path", {
			d: shape(x, y, w, h, 0),
			fill: c.linear("edge", edgeStops(c.color, o.finish)),
			"data-part": "edge",
			"data-r": R
		}, c.body);
		const band = o.finish === "plastic" ? .18 : o.finish === "polished" ? .5 : .32;
		el("path", {
			d: shape(x + e * .5, y + e * .5, w - e, h - e, e * .5),
			fill: c.linear("band", [
				[0, lighten(c.color, band)],
				[.45, mix(c.color, "#000000", .05)],
				[1, darken(c.color, band * .9)]
			], [
				0,
				0,
				0,
				1
			])
		}, c.body);
		el("path", {
			d: shape(7.25, 7.25, w - 2.5, h - 2.5, 1.25),
			fill: "none",
			stroke: "#ffffff",
			"stroke-opacity": .3,
			"stroke-width": 1
		}, c.body);
		el("path", {
			d: shape(6.4, 6.4, w - .8, h - .8, .4),
			fill: "none",
			stroke: "#000000",
			"stroke-opacity": .55,
			"stroke-width": .8
		}, c.body);
		for (const a of o.antenna ?? []) for (const ax of [x, x + w - e]) el("rect", {
			x: ax,
			y: y + a * h,
			width: e,
			height: 2.5,
			fill: darken(c.color, .45),
			"fill-opacity": .75
		}, c.body);
		el("path", {
			d: shape(x + e + sw, y + e, w - 2 * e - sw, h - 2 * e, e),
			fill: "#050506",
			stroke: "#000000",
			"stroke-width": 1
		}, c.body);
		el("path", {
			d: shape(x + e + sw, y + e, w - 2 * e - sw, h - 2 * e, e),
			fill: c.linear("sheen", [[
				0,
				"#ffffff",
				.09
			], [
				.45,
				"#ffffff",
				0
			]], [
				0,
				0,
				1,
				1
			])
		}, c.body);
		el("path", {
			d: screen.radii ? rrect4(screen.x - .5, screen.y - .5, screen.width + 1, screen.height + 1, screen.radii.map((v) => v + .5)) : rrect(screen.x - .5, screen.y - .5, screen.width + 1, screen.height + 1, screen.radius + .5),
			fill: "#000000"
		}, c.body);
		o.front?.(c, {
			x,
			y,
			w,
			h
		}, screen);
		o.cutout?.(c, screen);
		return {
			width: w + 12,
			height: h + 12,
			screen
		};
	}
	function island(c, s, iw = 126) {
		const ih = 37;
		const x = s.x + (s.width - iw) / 2;
		const y = s.y + 11;
		const g = el("g", { "data-cutout": "island" }, c.over);
		el("rect", {
			x,
			y,
			width: iw,
			height: ih,
			rx: ih / 2,
			fill: "#000000"
		}, g);
		lens(g, x + iw - 20, y + ih / 2, 6.5);
	}
	function notchPath(cx, top, nw, nh, s, r) {
		const l = cx - nw / 2;
		const rr = cx + nw / 2;
		const b = top + nh;
		return `M${l - s} ${top}A${s} ${s} 0 0 1 ${l} ${top + s}V${b - r}A${r} ${r} 0 0 0 ${l + r} ${b}H${rr - r}A${r} ${r} 0 0 0 ${rr} ${b - r}V${top + s}A${s} ${s} 0 0 1 ${rr + s} ${top}Z`;
	}
	function speaker(g, cx, cy, w, h) {
		el("rect", {
			x: cx - w / 2,
			y: cy - h / 2,
			width: w,
			height: h,
			rx: h / 2,
			fill: "#141518",
			stroke: "#26282c",
			"stroke-width": .8
		}, g);
	}
	function iphoneNotch(c, s, wide) {
		const nw = wide ? 209 : 162;
		const nh = wide ? 30 : 32;
		const cx = s.x + s.width / 2;
		const g = el("g", { "data-cutout": "notch" }, c.over);
		el("path", {
			d: notchPath(cx, s.y, nw, nh, 6, 20),
			fill: "#000000"
		}, g);
		speaker(g, cx, s.y + 8, 50, 5);
		lens(g, cx + (wide ? 44 : 38), s.y + 15, 5);
	}
	function hole(c, cx, cy, r) {
		const g = el("g", { "data-cutout": "hole" }, c.over);
		el("circle", {
			cx,
			cy,
			r: r + .6,
			fill: "#1a1b1e"
		}, g);
		lens(g, cx, cy, r);
	}
	function waterdrop(c, s) {
		const cx = s.x + s.width / 2;
		const t = s.y;
		const g = el("g", { "data-cutout": "waterdrop" }, c.over);
		el("path", {
			d: `M${cx - 26} ${t}C${cx - 15} ${t} ${cx - 15.5} ${t + 25} ${cx} ${t + 25}C${cx + 15.5} ${t + 25} ${cx + 15} ${t} ${cx + 26} ${t}Z`,
			fill: "#000000"
		}, g);
		lens(g, cx, t + 13, 5);
	}
	function androidNotch(c, s, wide) {
		const cx = s.x + s.width / 2;
		const nw = wide ? s.width * .4 : s.width * .22;
		const nh = wide ? 30 : 25;
		const g = el("g", { "data-cutout": wide ? "notch-wide" : "notch" }, c.over);
		el("path", {
			d: notchPath(cx, s.y, nw, nh, 6, wide ? 15 : 11),
			fill: "#000000"
		}, g);
		if (wide) {
			speaker(g, cx, s.y + 6, 46, 3);
			lens(g, cx + nw * .3, s.y + 15, 5);
			lens(g, cx + nw * .16, s.y + 15, 3);
			el("circle", {
				cx: cx - nw * .24,
				cy: s.y + 15,
				r: 3.2,
				fill: "#0c0d10"
			}, g);
			el("circle", {
				cx: cx - nw * .33,
				cy: s.y + 15,
				r: 2.2,
				fill: "#1b0d10"
			}, g);
		} else {
			speaker(g, cx + 10, s.y + 7, 26, 3);
			lens(g, cx - 14, s.y + 13, 4.5);
		}
	}
	function crease(c, s, vertical) {
		const fill = c.linear("crease", [
			[
				0,
				"#000000",
				0
			],
			[
				.42,
				"#000000",
				.05
			],
			[
				.55,
				"#ffffff",
				.07
			],
			[
				1,
				"#ffffff",
				0
			]
		], vertical ? [
			0,
			0,
			1,
			0
		] : [
			0,
			0,
			0,
			1
		], true);
		const t = 16;
		el("rect", vertical ? {
			x: s.x + s.width / 2 - t / 2,
			y: s.y,
			width: t,
			height: s.height,
			fill,
			"data-part": "crease"
		} : {
			x: s.x,
			y: s.y + s.height / 2 - t / 2,
			width: s.width,
			height: t,
			fill,
			"data-part": "crease"
		}, c.over);
	}
	// src/overlay/bodies/apple.ts
	var year = (d) => d.year ?? 2025;
	function leftButtons(d, pro) {
		const action = year(d) >= 2024 || pro && year(d) >= 2023;
		return [
			{
				side: "L",
				at: .19,
				len: action ? .038 : .03,
				part: action ? "action" : "switch"
			},
			{
				side: "L",
				at: .263,
				len: .066
			},
			{
				side: "L",
				at: .345,
				len: .066
			}
		];
	}
	function rightButtons(d) {
		const out = [{
			side: "R",
			at: .272,
			len: .105
		}];
		if (year(d) >= 2024) out.push({
			side: "R",
			at: .6,
			len: .052,
			part: "camera-control",
			depth: 2.5
		});
		return out;
	}
	var SMALL_ISLAND = 88;
	function iphoneIsland(c, d, s, pro) {
		const iw = pro && year(d) >= 2026 ? SMALL_ISLAND : 126;
		return drawPhone(c, {
			screen: s,
			radius: d.frame.radius,
			bezel: d.frame.bezel,
			edge: pro ? 5 : 4.5,
			finish: pro && year(d) <= 2022 ? "polished" : "satin",
			buttons: [...leftButtons(d, pro), ...rightButtons(d)],
			antenna: [.085, .915],
			cutout: (cc, sr) => island(cc, sr, iw)
		});
	}
	function iphoneNotched(c, d, s) {
		const polished = /Pro|^iPhone X$/.test(d.name);
		return drawPhone(c, {
			screen: s,
			radius: d.frame.radius,
			bezel: d.frame.bezel,
			edge: polished ? 5 : 4.5,
			finish: polished ? "polished" : "satin",
			buttons: [...leftButtons(d, false), {
				side: "R",
				at: .272,
				len: .105
			}],
			antenna: [.085, .915],
			cutout: (cc, sr) => iphoneNotch(cc, sr, year(d) <= 2020)
		});
	}
	function iphoneHome(c, d, s) {
		const top = Math.round(s.width * .26);
		const chin = Math.round(s.width * .29);
		return drawPhone(c, {
			screen: s,
			radius: 0,
			bezel: d.frame.bezel,
			bezelTop: top,
			bezelBottom: chin,
			edge: 4,
			outerRadius: Math.round(s.width * .155),
			finish: "satin",
			buttons: [
				{
					side: "L",
					at: .12,
					len: .028,
					part: "switch"
				},
				{
					side: "L",
					at: .19,
					len: .055
				},
				{
					side: "L",
					at: .265,
					len: .055
				},
				{
					side: "R",
					at: .19,
					len: .07
				}
			],
			antenna: [.07, .93],
			front(cc, b, sr) {
				const cx = b.x + b.w / 2;
				const sy = b.y + 4 + top / 2;
				el("rect", {
					x: cx - 31,
					y: sy - 3,
					width: 62,
					height: 6,
					rx: 3,
					fill: "#141518",
					stroke: "#2a2c30",
					"stroke-width": 1,
					"data-part": "speaker"
				}, cc.body);
				lens(cc.body, cx - 50, sy, 4.5);
				el("circle", {
					cx,
					cy: sy - 13,
					r: 1.6,
					fill: "#15161a"
				}, cc.body);
				const hy = sr.y + sr.height + chin / 2;
				const hr = Math.round(chin * .31);
				const g = el("g", { "data-part": "home-button" }, cc.body);
				el("circle", {
					cx,
					cy: hy,
					r: hr + 1.5,
					fill: mix(cc.color, "#000000", .25)
				}, g);
				el("circle", {
					cx,
					cy: hy,
					r: hr,
					fill: cc.radial("home", [
						[0, "#1b1c1f"],
						[.85, "#0b0b0d"],
						[1, "#050506"]
					]),
					stroke: mix(cc.color, "#ffffff", .15),
					"stroke-width": 1.2,
					"stroke-opacity": .8
				}, g);
			}
		});
	}
	function duoCamera(c, s) {
		const g = el("g", { "data-cutout": "camera" }, c.over);
		el("circle", {
			cx: s.x + s.width - 50,
			cy: s.y + 50,
			r: 17,
			fill: "#050506",
			stroke: "#2a2b2e",
			"stroke-width": 1
		}, g);
	}
	var DUO_HINGE = 12;
	var SPINE_OUT = 0;
	function iphoneDuo(c, d, s, open) {
		return drawPhone(c, {
			screen: s,
			radius: d.frame.radius,
			spineRadius: open ? void 0 : 2,
			spineWidth: open ? 0 : DUO_HINGE,
			bezel: d.frame.bezel,
			edge: open ? 4 : 3,
			finish: "satin",
			buttons: open ? [
				{
					side: "T",
					at: .62,
					len: .07,
					part: "touch-id"
				},
				{
					side: "T",
					at: .73,
					len: .045
				},
				{
					side: "T",
					at: .79,
					len: .045
				}
			] : [
				{
					side: "T",
					at: .469,
					len: .115
				},
				{
					side: "T",
					at: .622,
					len: .112
				},
				{
					side: "R",
					at: .26,
					len: .19,
					part: "touch-id"
				}
			],
			antenna: [.12, .88],
			front(cc, b) {
				if (open) {
					const seam = darken(cc.color, .45);
					for (const y of [b.y, b.y + b.h - 4]) el("rect", {
						x: b.x + b.w / 2 - .75,
						y,
						width: 1.5,
						height: 4,
						fill: seam
					}, cc.body);
				} else {
					const width = 15;
					const shade = cc.linear("spine", [
						[0, darken(cc.color, .35)],
						[.3, lighten(cc.color, .55)],
						[.55, lighten(cc.color, .2)],
						[1, darken(cc.color, .25)]
					], [
						0,
						0,
						1,
						0
					]);
					const g = el("g", { "data-part": "spine" }, cc.body);
					el("rect", {
						x: b.x - SPINE_OUT,
						y: b.y + 3,
						width,
						height: b.h - 6,
						rx: width / 2,
						fill: shade,
						stroke: "#000000",
						"stroke-opacity": .4,
						"stroke-width": .6,
						"data-part": "hinge"
					}, g);
					el("rect", {
						x: b.x - SPINE_OUT + width / 2 - .4,
						y: b.y + 10,
						width: .8,
						height: b.h - 20,
						fill: darken(cc.color, .5),
						"fill-opacity": .6
					}, g);
					el("rect", {
						x: b.x - SPINE_OUT + width - 1.2,
						y: b.y + 2,
						width: 1.2,
						height: b.h - 4,
						fill: "#000000",
						"fill-opacity": .55
					}, g);
				}
			},
			cutout: open ? (cc, sr) => crease(cc, sr, true) : duoCamera
		});
	}
	// src/overlay/bodies/android.ts
	var PIXEL_BUTTONS = [{
		side: "R",
		at: .235,
		len: .07
	}, {
		side: "R",
		at: .335,
		len: .13
	}];
	var GALAXY_BUTTONS = [{
		side: "R",
		at: .235,
		len: .125
	}, {
		side: "R",
		at: .395,
		len: .07
	}];
	var OTHER_BUTTONS = [{
		side: "R",
		at: .215,
		len: .11
	}, {
		side: "R",
		at: .36,
		len: .07
	}];
	var centre = (r, top) => (c, s) => hole(c, s.x + s.width / 2, s.y + top, r);
	var left = (r, top, inset) => (c, s) => hole(c, s.x + inset, s.y + top, r);
	function flipCameras(c, s) {
		const g = el("g", { "data-cutout": "cameras" }, c.over);
		const r = 15;
		const cy = s.y + s.height - 30;
		for (const cx of [s.x + 30, s.x + 72]) {
			el("circle", {
				cx,
				cy,
				r: 18.5,
				fill: "#0d0e10",
				stroke: "#2a2c31",
				"stroke-width": 1,
				"data-part": "lens"
			}, g);
			lens(g, cx, cy, r);
		}
	}
	var SPECS = {
		pixel: {
			edge: 3.5,
			finish: "satin",
			buttons: PIXEL_BUTTONS,
			cutout: centre(6.5, 19),
			antenna: [.06, .94]
		},
		"pixel-hole-left": {
			edge: 3,
			finish: "satin",
			buttons: PIXEL_BUTTONS,
			cutout: left(6, 17, 25)
		},
		"galaxy-ultra": {
			edge: 3.5,
			finish: "satin",
			maxRadius: 16,
			buttons: GALAXY_BUTTONS,
			cutout: centre(5.5, 15),
			antenna: [.05, .95]
		},
		"galaxy-s": {
			edge: 3,
			finish: "satin",
			buttons: GALAXY_BUTTONS,
			cutout: centre(5.5, 15),
			antenna: [.07, .93]
		},
		"galaxy-a": {
			edge: 3,
			finish: "plastic",
			buttons: GALAXY_BUTTONS,
			chin: 6,
			cutout: centre(6.5, 18)
		},
		"galaxy-flip": {
			edge: 3.5,
			finish: "satin",
			fold: "h",
			cutout: centre(5.5, 16),
			buttons: [{
				side: "R",
				at: .26,
				len: .085
			}, {
				side: "R",
				at: .365,
				len: .055
			}]
		},
		"galaxy-fold-open": {
			edge: 3.5,
			finish: "satin",
			fold: "v",
			cutout: (c, s) => hole(c, s.x + s.width * .75, s.y + 16, 6),
			buttons: [{
				side: "R",
				at: .1,
				len: .1
			}, {
				side: "R",
				at: .23,
				len: .06
			}]
		},
		"galaxy-fold-cover": {
			edge: 3.5,
			finish: "satin",
			hinge: "L",
			buttons: GALAXY_BUTTONS,
			cutout: centre(5, 14),
			antenna: [.06, .94]
		},
		"galaxy-flip-cover": {
			edge: 3.5,
			finish: "satin",
			hinge: "B",
			earpiece: false,
			cutout: flipCameras,
			buttons: [{
				side: "R",
				at: .5,
				len: .2
			}, {
				side: "R",
				at: .74,
				len: .12
			}]
		},
		"android-hole-left": {
			edge: 3,
			finish: "satin",
			buttons: OTHER_BUTTONS,
			cutout: left(6, 17, 26),
			antenna: [.06, .94]
		},
		"android-hole-centre": {
			edge: 3,
			finish: "satin",
			buttons: OTHER_BUTTONS,
			cutout: centre(6, 17),
			antenna: [.06, .94]
		},
		"android-waterdrop": {
			edge: 3,
			finish: "plastic",
			buttons: OTHER_BUTTONS,
			chin: 10,
			cutout: waterdrop
		},
		"android-notch": {
			edge: 3,
			finish: "satin",
			buttons: OTHER_BUTTONS,
			chin: 8,
			cutout: (c, s) => androidNotch(c, s, false)
		},
		"android-notch-wide": {
			edge: 3,
			finish: "satin",
			buttons: OTHER_BUTTONS,
			cutout: (c, s) => androidNotch(c, s, true),
			antenna: [.07, .93]
		},
		"android-no-cutout": {
			edge: 3,
			finish: "plastic",
			buttons: OTHER_BUTTONS,
			chin: 6,
			cutout: () => {}
		}
	};
	function isAndroidFamily(f) {
		return f in SPECS;
	}
	function drawAndroid(c, d, s) {
		const spec = SPECS[d.frame.family];
		return drawPhone(c, {
			screen: s,
			radius: Math.min(d.frame.radius, spec.maxRadius ?? Infinity),
			bezel: d.frame.bezel,
			bezelBottom: d.frame.bezel + (spec.chin ?? 0),
			edge: spec.edge,
			finish: spec.finish,
			buttons: spec.buttons,
			antenna: spec.antenna,
			front(cc, b) {
				if (spec.earpiece !== false) el("rect", {
					x: b.x + b.w / 2 - 22,
					y: b.y + spec.edge + 1,
					width: 44,
					height: 1.6,
					rx: .8,
					fill: "#1d1e22"
				}, cc.body);
				if (spec.hinge) {
					const inset = Math.min(b.w, b.h) * .12;
					const fill = cc.linear("hinge", [
						[0, darken(cc.color, .55)],
						[.5, darken(cc.color, .25)],
						[1, darken(cc.color, .6)]
					], spec.hinge === "L" ? [
						0,
						0,
						1,
						0
					] : [
						0,
						0,
						0,
						1
					]);
					el("rect", spec.hinge === "L" ? {
						x: b.x - 3,
						y: b.y + inset,
						width: 5,
						height: b.h - 2 * inset,
						rx: 2.5,
						fill,
						"data-part": "hinge"
					} : {
						x: b.x + inset,
						y: b.y + b.h - 2,
						width: b.w - 2 * inset,
						height: 5,
						rx: 2.5,
						fill,
						"data-part": "hinge"
					}, cc.body);
				}
				if (spec.fold) {
					const g = darken(cc.color, .6);
					if (spec.fold === "h") for (const x of [b.x, b.x + b.w - spec.edge]) el("rect", {
						x,
						y: b.y + b.h / 2 - 1.5,
						width: spec.edge,
						height: 3,
						fill: g
					}, cc.body);
					else for (const y of [b.y, b.y + b.h - spec.edge]) el("rect", {
						x: b.x + b.w / 2 - 1.5,
						y,
						width: 3,
						height: spec.edge,
						fill: g
					}, cc.body);
				}
			},
			cutout(cc, sr) {
				spec.cutout(cc, sr);
				if (spec.fold) crease(cc, sr, spec.fold === "v");
			}
		});
	}
	// src/overlay/bodies/computers.ts
	function lidPath(x, y, w, h, rt, rb) {
		return `M${x + rt} ${y}H${x + w - rt}A${rt} ${rt} 0 0 1 ${x + w} ${y + rt}V${y + h - rb}A${rb} ${rb} 0 0 1 ${x + w - rb} ${y + h}H${x + rb}A${rb} ${rb} 0 0 1 ${x} ${y + h - rb}V${y + rt}A${rt} ${rt} 0 0 1 ${x + rt} ${y}Z`;
	}
	function macNotch(c, s) {
		const nw = Math.round(s.width * .122);
		const nh = 32;
		const cx = s.x + s.width / 2;
		const l = cx - nw / 2;
		const r = cx + nw / 2;
		const t = s.y;
		const g = el("g", { "data-cutout": "notch" }, c.over);
		el("path", {
			d: `M${l - 4} ${t}A4 4 0 0 1 ${l} ${t + 4}V${t + nh - 8}A8 8 0 0 0 ${l + 8} ${t + nh}H${r - 8}A8 8 0 0 0 ${r} ${t + nh - 8}V${t + 4}A4 4 0 0 1 ${r + 4} ${t}Z`,
			fill: "#000000"
		}, g);
		lens(g, cx, t + 15, 4);
	}
	function drawLaptop(c, d, s) {
		const mac = d.frame.family !== "laptop";
		const notch = d.frame.family === "macbook-notch";
		const rim = 2.5;
		const b = d.frame.bezel;
		const bTop = notch ? b : Math.round(b * 1.25);
		const lidW = s.width + 2 * (b + rim);
		const lidH = s.height + bTop + b + 2 * rim;
		const baseW = Math.round(lidW * (mac ? 1.1 : 1.08));
		const baseH = Math.max(12, Math.round(lidH * .034));
		const hingeH = Math.max(4, Math.round(lidH * .007));
		const x = (baseW - lidW) / 2;
		const y = 0;
		const screen = {
			x: x + rim + b,
			y: 2.5 + bTop,
			width: s.width,
			height: s.height,
			radius: d.frame.radius
		};
		const color = c.color;
		el("path", {
			d: lidPath(x, y, lidW, lidH, 16, 6),
			fill: c.linear("rim", [
				[0, lighten(color, .3)],
				[.5, color],
				[1, darken(color, .25)]
			], [
				0,
				0,
				1,
				1
			]),
			"data-part": "lid"
		}, c.body);
		el("path", {
			d: lidPath(x + rim, 2.5, lidW - 2 * rim, lidH - 2 * rim, 14, 4),
			fill: "#060607"
		}, c.body);
		el("path", {
			d: lidPath(x + rim, 2.5, lidW - 2 * rim, lidH - 2 * rim, 14, 4),
			fill: c.linear("sheen", [[
				0,
				"#ffffff",
				.07
			], [
				.4,
				"#ffffff",
				0
			]], [
				0,
				0,
				1,
				1
			])
		}, c.body);
		el("path", {
			d: rrect(screen.x - .5, screen.y - .5, s.width + 1, s.height + 1, screen.radius + .5),
			fill: "#000000"
		}, c.body);
		if (!notch) lens(el("g", { "data-part": "webcam" }, c.body), x + lidW / 2, 2.5 + bTop / 2, 3);
		const hy = y + lidH;
		el("rect", {
			x: x + lidW * .02,
			y: hy,
			width: lidW * .96,
			height: hingeH,
			fill: c.linear("hinge", [
				[0, "#111214"],
				[.5, mix(color, "#000000", .6)],
				[1, "#1b1c1f"]
			], [
				0,
				0,
				0,
				1
			])
		}, c.body);
		const by = hy + hingeH;
		const base = el("g", { "data-part": "base" }, c.body);
		const br = Math.round(baseH * .9);
		el("path", {
			d: `M0 ${by}H${baseW}V${by + baseH - br}A${br} ${br} 0 0 1 ${baseW - br * 1.6} ${by + baseH}H${br * 1.6}A${br} ${br} 0 0 1 0 ${by + baseH - br}Z`,
			fill: c.linear("base", [
				[0, lighten(color, mac ? .5 : .25)],
				[.18, lighten(color, .12)],
				[.7, color],
				[1, darken(color, .4)]
			], [
				0,
				0,
				0,
				1
			])
		}, base);
		el("rect", {
			x: 0,
			y: by,
			width: baseW,
			height: 1.2,
			fill: "#ffffff",
			"fill-opacity": .45
		}, base);
		const lipW = Math.round(lidW * .15);
		const lipH = Math.round(baseH * .42);
		el("path", {
			d: `M${baseW / 2 - lipW / 2} ${by}H${baseW / 2 + lipW / 2}V${by + lipH - 4}A4 4 0 0 1 ${baseW / 2 + lipW / 2 - 4} ${by + lipH}H${baseW / 2 - lipW / 2 + 4}A4 4 0 0 1 ${baseW / 2 - lipW / 2} ${by + lipH - 4}Z`,
			fill: darken(color, .22)
		}, base);
		if (notch) macNotch(c, screen);
		return {
			width: baseW,
			height: by + baseH,
			screen
		};
	}
	function drawMonitor(c, d, s) {
		const shell = 4;
		const b = d.frame.bezel;
		const chin = Math.round(b * 2.4);
		const w = s.width + 2 * (b + shell);
		const h = s.height + b + chin + 8;
		const neckW = Math.round(w * .09);
		const neckH = Math.round(h * .1);
		const footW = Math.round(w * .3);
		const footH = Math.max(10, Math.round(h * .028));
		const screen = {
			x: shell + b,
			y: shell + b,
			width: s.width,
			height: s.height,
			radius: d.frame.radius
		};
		const alu = mix(c.color, "#a3a5a9", .75);
		const stand = el("g", { "data-part": "stand" }, c.body);
		const nx = (w - neckW) / 2;
		el("path", {
			d: `M${nx} ${h - 8}H${nx + neckW}L${nx + neckW * .92} ${h + neckH}H${nx + neckW * .08}Z`,
			fill: c.linear("neck", [
				[0, darken(alu, .3)],
				[.5, lighten(alu, .25)],
				[1, darken(alu, .35)]
			], [
				0,
				0,
				1,
				0
			])
		}, stand);
		el("path", {
			d: rrect((w - footW) / 2, h + neckH - 1, footW, footH, footH * .45),
			fill: c.linear("foot", [
				[0, lighten(alu, .4)],
				[.35, alu],
				[1, darken(alu, .35)]
			], [
				0,
				0,
				0,
				1
			])
		}, stand);
		el("path", {
			d: rrect(0, 0, w, h, 8),
			fill: c.linear("shell", [
				[0, lighten(c.color, .25)],
				[.5, c.color],
				[1, darken(c.color, .3)]
			], [
				0,
				0,
				1,
				1
			]),
			"data-part": "shell"
		}, c.body);
		el("path", {
			d: rrect(shell, shell, w - 8, h - 8, 5),
			fill: "#060607"
		}, c.body);
		el("path", {
			d: rrect(shell, shell, w - 8, h - 8, 5),
			fill: c.linear("sheen", [[
				0,
				"#ffffff",
				.06
			], [
				.4,
				"#ffffff",
				0
			]], [
				0,
				0,
				1,
				1
			])
		}, c.body);
		el("path", {
			d: rrect(screen.x - .5, screen.y - .5, s.width + 1, s.height + 1, screen.radius + .5),
			fill: "#000000"
		}, c.body);
		el("circle", {
			cx: w - shell - b - 10,
			cy: h - shell - chin / 2,
			r: 1.8,
			fill: "#3b3d42"
		}, c.body);
		return {
			width: w,
			height: h + neckH + footH - 1,
			screen
		};
	}
	function drawStudioDisplay(c, d, s, tiltStand) {
		const rim = 3;
		const b = d.frame.bezel;
		const w = s.width + 2 * (b + rim);
		const h = s.height + 2 * (b + rim);
		const standH = Math.round(h * .32);
		const neckW = Math.round(w * .245);
		const footW = Math.round(neckW * 1.06);
		const footH = Math.max(8, Math.round(h * .012));
		const screen = {
			x: rim + b,
			y: rim + b,
			width: s.width,
			height: s.height,
			radius: d.frame.radius
		};
		const alu = c.color;
		const stand = el("g", { "data-part": "stand" }, c.body);
		const nx = (w - neckW) / 2;
		const neckTop = h - Math.round(h * .05);
		const neckBottom = h + standH - footH;
		el("rect", {
			x: nx,
			y: neckTop,
			width: neckW,
			height: neckBottom - neckTop,
			fill: c.linear("neck", [
				[0, darken(alu, .3)],
				[.015, lighten(alu, .35)],
				[.04, lighten(alu, .12)],
				[.96, lighten(alu, .06)],
				[.985, darken(alu, .12)],
				[1, darken(alu, .35)]
			], [
				0,
				0,
				1,
				0
			])
		}, stand);
		el("rect", {
			x: nx,
			y: neckBottom - Math.round(footH * 1.4),
			width: neckW,
			height: Math.round(footH * 1.4),
			fill: c.linear("bend", [[
				0,
				"#ffffff",
				0
			], [
				1,
				darken(alu, .25),
				.55
			]], [
				0,
				0,
				0,
				1
			])
		}, stand);
		el("path", {
			d: rrect((w - footW) / 2, neckBottom, footW, footH, Math.min(4, footH / 2)),
			fill: c.linear("foot", [
				[0, lighten(alu, .35)],
				[.5, alu],
				[1, darken(alu, .4)]
			], [
				0,
				0,
				0,
				1
			])
		}, stand);
		for (const fx of [(w - footW) / 2 + footW * .04, (w + footW) / 2 - footW * .04 - footW * .07]) el("rect", {
			x: fx,
			y: neckBottom + footH - 1,
			width: footW * .07,
			height: 3,
			rx: 1.5,
			fill: "#2a2b2e"
		}, stand);
		if (tiltStand) {
			const r = Math.round(neckW * .12);
			el("circle", {
				cx: w / 2,
				cy: h + Math.round(r * .15),
				r,
				fill: lighten(alu, .55),
				stroke: darken(alu, .2),
				"stroke-width": 3,
				"data-part": "stand-hole"
			}, stand);
		}
		el("path", {
			d: rrect(0, 0, w, h, 12),
			fill: c.linear("edge", [
				[0, lighten(alu, .3)],
				[.5, alu],
				[1, darken(alu, .3)]
			], [
				0,
				0,
				1,
				1
			]),
			"data-part": "shell"
		}, c.body);
		el("path", {
			d: rrect(rim, rim, w - 6, h - 6, 10),
			fill: "#050506"
		}, c.body);
		el("path", {
			d: rrect(rim, rim, w - 6, h - 6, 10),
			fill: c.linear("sheen", [[
				0,
				"#ffffff",
				.06
			], [
				.4,
				"#ffffff",
				0
			]], [
				0,
				0,
				1,
				1
			])
		}, c.body);
		el("path", {
			d: rrect(screen.x - .5, screen.y - .5, s.width + 1, s.height + 1, screen.radius + .5),
			fill: "#000000"
		}, c.body);
		lens(el("g", { "data-part": "camera" }, c.body), w / 2, rim + b / 2, 4);
		return {
			width: w,
			height: neckBottom + footH + 2,
			screen
		};
	}
	// src/overlay/bodies/tablets.ts
	function drawIpad(c, d, s) {
		const mini = d.frame.family === "ipad-mini";
		return drawPhone(c, {
			screen: s,
			radius: d.frame.radius,
			bezel: d.frame.bezel,
			edge: 3.5,
			finish: "satin",
			buttons: [
				{
					side: "T",
					at: .8,
					len: .055
				},
				{
					side: "R",
					at: .075,
					len: .045
				},
				{
					side: "R",
					at: .13,
					len: .045
				}
			],
			front(cc, b) {
				if (mini) lens(cc.body, b.x + b.w / 2, b.y + 3.5 + d.frame.bezel / 2, 3.2);
				else lens(cc.body, b.x + b.w - 3.5 - d.frame.bezel / 2, b.y + b.h / 2, 3.2);
			}
		});
	}
	// src/overlay/bodies/watch.ts
	function drawWatch(c, d, s) {
		const e = 6;
		const b = d.frame.bezel;
		const w = s.width + 2 * (b + e);
		const h = s.height + 2 * (b + e);
		const band = Math.round(h * .2);
		const crownW = 9;
		const x = 0;
		const y = band - 6;
		const R = d.frame.radius + b + e;
		const screen = {
			x: 6 + b,
			y: y + e + b,
			width: s.width,
			height: s.height,
			radius: d.frame.radius
		};
		const color = c.color;
		const strap = mix(color, "#1c1d21", .72);
		const bw = Math.round(w * .68);
		const bx = (w - bw) / 2;
		const fillV = c.linear("band", [
			[0, darken(strap, .35)],
			[.18, lighten(strap, .1)],
			[.5, lighten(strap, .04)],
			[.82, lighten(strap, .1)],
			[1, darken(strap, .35)]
		], [
			0,
			0,
			1,
			0
		]);
		const er = Math.round(bw * .22);
		el("path", {
			d: `M${bx} ${y + 12}V${er}Q${bx} 0 ${bx + er} 0H${bx + bw - er}Q${bx + bw} 0 ${bx + bw} ${er}V${y + 12}Z`,
			fill: fillV,
			"data-part": "band"
		}, c.body);
		const yb = y + h;
		const end = yb + band - 6;
		el("path", {
			d: `M${bx} ${yb - 12}V${end - er}Q${bx} ${end} ${bx + er} ${end}H${bx + bw - er}Q${bx + bw} ${end} ${bx + bw} ${end - er}V${yb - 12}Z`,
			fill: fillV,
			"data-part": "band"
		}, c.body);
		for (const ly of [y - 3, yb]) el("rect", {
			x: bx,
			y: ly,
			width: bw,
			height: 3,
			fill: "#000000",
			"fill-opacity": .45
		}, c.body);
		const crownY = y + h * .22;
		const crownH = h * .2;
		const crown = el("g", { "data-part": "crown" }, c.body);
		el("rect", {
			x: w - 4,
			y: crownY,
			width: 13,
			height: crownH,
			rx: 3,
			fill: c.linear("crown", [
				[0, darken(color, .3)],
				[.5, lighten(color, .45)],
				[1, darken(color, .2)]
			], [
				0,
				0,
				0,
				1
			])
		}, crown);
		for (let i = 1; i < 8; i++) el("rect", {
			x: w + 1,
			y: crownY + crownH * i / 8 - .4,
			width: 7,
			height: .8,
			fill: darken(color, .4),
			"fill-opacity": .6
		}, crown);
		el("rect", {
			x: w - 3,
			y: y + h * .53,
			width: 6.5,
			height: h * .24,
			rx: 2.5,
			fill: c.linear("side", [[0, lighten(color, .3)], [1, darken(color, .3)]], [
				0,
				0,
				1,
				0
			]),
			"data-part": "side-button"
		}, c.body);
		el("path", {
			d: rrect(x, y, w, h, R),
			fill: c.linear("edge", [
				[0, lighten(color, .55)],
				[.3, darken(color, .2)],
				[.6, lighten(color, .3)],
				[1, darken(color, .35)]
			]),
			"data-part": "edge",
			"data-r": R
		}, c.body);
		el("path", {
			d: rrect(3, y + e * .5, w - e, h - e, R - e * .5),
			fill: c.linear("ring", [[0, lighten(color, .4)], [1, darken(color, .3)]], [
				0,
				0,
				0,
				1
			])
		}, c.body);
		el("path", {
			d: rrect(.75, y + .75, w - 1.5, h - 1.5, R - .75),
			fill: "none",
			stroke: "#ffffff",
			"stroke-opacity": .35,
			"stroke-width": 1.5
		}, c.body);
		el("path", {
			d: rrect(6, y + e, w - 12, h - 12, R - e),
			fill: "#040405"
		}, c.body);
		el("path", {
			d: rrect(6, y + e, w - 12, h - 12, R - e),
			fill: c.linear("sheen", [[
				0,
				"#ffffff",
				.1
			], [
				.5,
				"#ffffff",
				0
			]])
		}, c.body);
		el("path", {
			d: rrect(screen.x - .5, screen.y - .5, s.width + 1, s.height + 1, screen.radius + .5),
			fill: "#000000"
		}, c.body);
		return {
			width: w + crownW,
			height: yb + band - 6,
			screen
		};
	}
	// src/overlay/bodies/index.ts
	function drawPlain(c, d, s) {
		const b = d.frame.bezel;
		const w = s.width + 2 * b;
		const h = s.height + 2 * b;
		const r = d.frame.radius;
		el("path", {
			d: rrect(1, 1, w - 2, h - 2, r + b),
			fill: c.color,
			stroke: "#555555",
			"stroke-width": 2,
			"data-part": "edge",
			"data-r": r + b
		}, c.body);
		return {
			width: w,
			height: h,
			screen: {
				x: b,
				y: b,
				width: s.width,
				height: s.height,
				radius: r
			}
		};
	}
	function layout(c, d, s) {
		const f = d.frame.family;
		switch (f) {
			case "iphone-pro": return iphoneIsland(c, d, s, true);
			case "iphone": return iphoneIsland(c, d, s, false);
			case "iphone-notch": return iphoneNotched(c, d, s);
			case "iphone-home": return iphoneHome(c, d, s);
			case "iphone-duo-folded":
			case "iphone-duo-open": return iphoneDuo(c, d, s, f === "iphone-duo-open");
			case "ipad-pro":
			case "ipad":
			case "ipad-mini": return drawIpad(c, d, s);
			case "macbook-notch":
			case "macbook":
			case "laptop": return drawLaptop(c, d, s);
			case "monitor": return drawMonitor(c, d, s);
			case "studio-display":
			case "studio-display-xdr": return drawStudioDisplay(c, d, s, f === "studio-display");
			case "apple-watch": return drawWatch(c, d, s);
			default: return isAndroidFamily(f) ? drawAndroid(c, d, s) : drawPlain(c, d, s);
		}
	}
	function root(cls, w, h, defs, g, transform) {
		const svg = el("svg", {
			class: cls,
			width: w,
			height: h,
			viewBox: `0 0 ${w} ${h}`,
			"aria-hidden": "true",
			focusable: "false"
		});
		svg.append(defs);
		el("g", transform ? { transform } : {}, svg).append(g);
		return svg;
	}
	function drawBody(device, o) {
		const c = new Ctx(device.frame.color ?? defaultColor(device.frame.family));
		const p = layout(c, device, screenSize(device, "portrait"));
		const turn = o === "landscape" && canRotate(device);
		const ps = p.screen;
		const portraitExtent = {
			top: ps.y,
			left: ps.x,
			right: p.width - ps.x - ps.width,
			bottom: p.height - ps.y - ps.height
		};
		const width = turn ? p.height : p.width;
		const height = turn ? p.width : p.height;
		const transform = turn ? `matrix(0 -1 1 0 0 ${p.width})` : null;
		const extent = turn ? {
			left: portraitExtent.top,
			right: portraitExtent.bottom,
			top: portraitExtent.right,
			bottom: portraitExtent.left
		} : portraitExtent;
		const screen = turn ? {
			x: ps.y,
			y: p.width - ps.x - ps.width,
			width: ps.height,
			height: ps.width,
			radius: ps.radius,
			...ps.radii ? { radii: [
				ps.radii[1],
				ps.radii[2],
				ps.radii[3],
				ps.radii[0]
			] } : {}
		} : ps;
		return {
			svg: root("body", width, height, c.bodyDefs, c.body, transform),
			overlay: root("cutouts", width, height, c.overDefs, c.over, transform),
			screen,
			extent,
			width,
			height
		};
	}
	// src/overlay/deviceFrame.ts
	var mounted = /* @__PURE__ */ new WeakMap();
	function keyOf(d, o) {
		return JSON.stringify([
			d.frame,
			d.width,
			d.height,
			d.category,
			d.platform,
			d.name,
			d.year ?? null,
			o
		]);
	}
	function applyBody(deviceEl, screenEl, device, o) {
		const key = keyOf(device, o);
		let entry = mounted.get(deviceEl);
		if (!entry || entry.key !== key || entry.body.svg.parentNode !== deviceEl) {
			for (const old of [...deviceEl.querySelectorAll(":scope > svg.body, :scope > svg.cutouts")]) old.remove();
			const body = drawBody(device, o);
			screenEl.before(body.svg);
			screenEl.after(body.overlay);
			entry = {
				key,
				body
			};
			mounted.set(deviceEl, entry);
		}
		const { body } = entry;
		deviceEl.dataset.family = device.frame.family;
		deviceEl.dataset.frame = device.frame.style;
		deviceEl.dataset.orientation = o;
		deviceEl.style.width = `${body.width}px`;
		deviceEl.style.height = `${body.height}px`;
		const s = body.screen;
		screenEl.style.left = `${s.x}px`;
		screenEl.style.top = `${s.y}px`;
		screenEl.style.width = `${s.width}px`;
		screenEl.style.height = `${s.height}px`;
		screenEl.style.borderRadius = s.radii ? s.radii.map((r) => `${r}px`).join(" ") : `${s.radius}px`;
		return body;
	}
	// src/overlay/frameLoad.ts
	function frameLooksFailed(href) {
		return href.startsWith("chrome-error:") || href.startsWith("chromewebdata:");
	}
	// src/overlay/pageTheme.ts
	var clamp$1 = (n, lo, hi) => Math.min(hi, Math.max(lo, n));
	var NUM = "[+-]?(?:\\d+\\.?\\d*|\\.\\d+)";
	var RGB_FN = new RegExp(`^rgba?\\(\\s*(${NUM})\\s*(?:,\\s*|\\s+)(${NUM})\\s*(?:,\\s*|\\s+)(${NUM})\\s*(?:(?:,|\\/)\\s*(${NUM})(%?)\\s*)?\\)$`, "i");
	function parseColor(css) {
		if (typeof css !== "string") return null;
		const s = css.trim();
		if (/^transparent$/i.test(s)) return {
			r: 0,
			g: 0,
			b: 0,
			a: 0
		};
		const hex = /^#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i.exec(s);
		if (hex) {
			let x = hex[1];
			if (x.length <= 4) x = [...x].map((c) => c + c).join("");
			const n = (i) => parseInt(x.slice(i, i + 2), 16);
			return {
				r: n(0),
				g: n(2),
				b: n(4),
				a: x.length === 8 ? n(6) / 255 : 1
			};
		}
		const fn = RGB_FN.exec(s);
		if (!fn) return null;
		const ch = (v) => Math.round(clamp$1(Number(v), 0, 255));
		let a = 1;
		if (fn[4] !== void 0) a = clamp$1(Number(fn[4]) / (fn[5] ? 100 : 1), 0, 1);
		return {
			r: ch(fn[1]),
			g: ch(fn[2]),
			b: ch(fn[3]),
			a
		};
	}
	function luminance({ r, g, b }) {
		const lin = (c) => {
			const v = c / 255;
			return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4;
		};
		return .2126 * lin(r) + .7152 * lin(g) + .0722 * lin(b);
	}
	function isDark(color) {
		const l = luminance(color);
		return 1.05 / (l + .05) > (l + .05) / .05;
	}
	var WHITE = {
		bg: "rgb(255, 255, 255)",
		fg: "dark"
	};
	function themeFor(color) {
		const c = color === null ? null : parseColor(color);
		if (!c || c.a === 0) return WHITE;
		const over = (v) => Math.round(v * c.a + 255 * (1 - c.a));
		const solid = {
			r: over(c.r),
			g: over(c.g),
			b: over(c.b),
			a: 1
		};
		return {
			bg: `rgb(${solid.r}, ${solid.g}, ${solid.b})`,
			fg: isDark(solid) ? "light" : "dark"
		};
	}
	function omniTint(bar) {
		if (bar.bg === WHITE.bg) return "#eef1f6";
		const c = parseColor(bar.bg);
		if (!c) return "#eef1f6";
		const toward = bar.fg === "dark" ? 0 : 255;
		const k = bar.fg === "dark" ? .08 : .14;
		const mix = (v) => Math.round(v + (toward - v) * k);
		return `rgb(${mix(c.r)}, ${mix(c.g)}, ${mix(c.b)})`;
	}
	// src/overlay/statusGlyphs.ts
	var NS = "http://www.w3.org/2000/svg";
	function node(tag, attrs = {}, kids = []) {
		const el = document.createElementNS(NS, tag);
		for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, String(v));
		for (const kid of kids) el.appendChild(kid);
		return el;
	}
	var f = (n) => String(Math.round(n * 100) / 100);
	function glyph(cls, w, h, base, kids) {
		return node("svg", {
			class: `sg ${cls}`,
			viewBox: `0 0 ${w} ${h}`,
			width: `${f(w / base)}em`,
			height: `${f(h / base)}em`,
			fill: "currentColor",
			"aria-hidden": "true",
			focusable: "false"
		}, kids);
	}
	function roundPoly(pts, r) {
		const n = pts.length;
		let d = "";
		for (let i = 0; i < n; i++) {
			const p = pts[i];
			const toward = (q) => {
				const dx = q[0] - p[0];
				const dy = q[1] - p[1];
				const len = Math.hypot(dx, dy);
				const k = Math.min(r, len / 2) / len;
				return [p[0] + dx * k, p[1] + dy * k];
			};
			const a = toward(pts[(i + n - 1) % n]);
			const b = toward(pts[(i + 1) % n]);
			d += `${i === 0 ? "M" : "L"}${f(a[0])} ${f(a[1])}Q${f(p[0])} ${f(p[1])} ${f(b[0])} ${f(b[1])}`;
		}
		return `${d}Z`;
	}
	var polar = (cx, cy, r, t) => [cx + r * Math.sin(t), cy - r * Math.cos(t)];
	function band(cx, cy, r0, r1, t, round) {
		const oL = polar(cx, cy, r1, -t);
		const oR = polar(cx, cy, r1, t);
		const iR = polar(cx, cy, r0, t);
		const iL = polar(cx, cy, r0, -t);
		const c = (r1 - r0) / 2;
		const end = (p) => round ? `A${f(c)} ${f(c)} 0 0 1 ${f(p[0])} ${f(p[1])}` : `L${f(p[0])} ${f(p[1])}`;
		return `M${f(oL[0])} ${f(oL[1])}A${f(r1)} ${f(r1)} 0 0 1 ${f(oR[0])} ${f(oR[1])}${end(iR)}A${f(r0)} ${f(r0)} 0 0 0 ${f(iL[0])} ${f(iL[1])}${end(oL)}Z`;
	}
	function wedge(cx, cy, r, t, k) {
		const L = polar(cx, cy, r, -t);
		const R = polar(cx, cy, r, t);
		return node("path", {
			d: `M${f(cx)} ${f(cy)}L${f(L[0])} ${f(L[1])}A${f(r)} ${f(r)} 0 0 1 ${f(R[0])} ${f(R[1])}Z`,
			stroke: "currentColor",
			"stroke-width": k,
			"stroke-linejoin": "round"
		});
	}
	var path = (d, attrs = {}) => node("path", {
		d,
		...attrs
	});
	var rect = (x, y, w, h, rx, attrs = {}) => node("rect", {
		x: f(x),
		y: f(y),
		width: f(w),
		height: f(h),
		rx: f(rx),
		...attrs
	});
	function knockText(x, y, size, text) {
		const t = node("text", {
			class: "knock",
			x: f(x),
			y: f(y),
			"font-size": size,
			"font-weight": 700,
			"text-anchor": "middle",
			"dominant-baseline": "central"
		});
		t.textContent = text;
		return t;
	}
	function iosSignal(base) {
		return glyph("sg-signal", 17, 12, base, [
			4.2,
			6.6,
			9.2,
			12
		].map((h, i) => rect(i * 4.67, 12 - h, 3, h, 1)));
	}
	function iosWifi(base) {
		const cx = 8;
		const cy = 11.4;
		const t = 43 * Math.PI / 180;
		return glyph("sg-wifi", 16, 12, base, [
			wedge(cx, cy, 3.1, t, 1.3),
			path(band(cx, cy, 5.2, 7.5, t, true)),
			path(band(cx, cy, 9.1, 11.4, t, true))
		]);
	}
	function iosBattery(base, level) {
		const inner = 19 * Math.min(1, Math.max(0, level));
		return glyph("sg-battery", 25.5, 12, base, [
			rect(.5, .5, 22, 11, 3.6, {
				fill: "none",
				stroke: "currentColor",
				"stroke-opacity": .35
			}),
			rect(2, 2, inner, 8, 2, { class: "level" }),
			path("M23.8 4.1a2.1 2.1 0 0 1 0 3.8z", { "fill-opacity": .4 })
		]);
	}
	function pixelWifi(base) {
		return glyph("sg-wifi", 16, 12, base, [wedge(8, 11, 9.6, 45 * Math.PI / 180, 2)]);
	}
	function pixelSignal(base) {
		return glyph("sg-signal", 12, 12, base, [path(roundPoly([
			[.6, 11.4],
			[11.4, 11.4],
			[11.4, .6]
		], 1.3))]);
	}
	function pixelBattery(base, level) {
		const w = 22;
		const fill = Math.max(11, w * Math.min(1, Math.max(0, level)));
		return glyph("sg-battery bat-pixel", 24, 12, base, [
			rect(0, .5, w, 11, 5.5, { "fill-opacity": .35 }),
			rect(0, .5, fill, 11, 5.5, { class: "level" }),
			rect(22.7, 4, 1.3, 4, .65, { "fill-opacity": .35 }),
			knockText(10.2, 6.2, 8.4, String(Math.round(level * 100)))
		]);
	}
	function samsungWifi(base) {
		const cx = 7.5;
		const cy = 11.4;
		const t = 45 * Math.PI / 180;
		return glyph("sg-wifi", 15, 12, base, [
			wedge(cx, cy, 3.2, t, .8),
			path(band(cx, cy, 4.7, 7.3, t, false)),
			path(band(cx, cy, 8.8, 11.2, t, false))
		]);
	}
	function samsungSignal(base) {
		return glyph("sg-signal", 12.8, 12, base, [
			3.4,
			6.2,
			9,
			12
		].map((h, i) => rect(i * 3.6, 12 - h, 2, h, .6)));
	}
	function samsungBattery(base, level) {
		const w = 20.6;
		const fill = Math.max(7, w * Math.min(1, Math.max(0, level)));
		return glyph("sg-battery bat-samsung", 22, 11, base, [
			rect(0, 0, w, 11, 3.6, { "fill-opacity": .35 }),
			rect(0, 0, fill, 11, 3.6, { class: "level" }),
			rect(21.1, 3.5, .9, 4, .45, { "fill-opacity": .35 }),
			knockText(9.6, 5.7, 8, String(Math.round(level * 100)))
		]);
	}
	// src/overlay/screenUi.ts
	function statusClock(date) {
		return `${date.getHours() % 12 || 12}:${String(date.getMinutes()).padStart(2, "0")}`;
	}
	var clockText = () => statusClock(/* @__PURE__ */ new Date());
	function androidSkin(device) {
		return device.brand.trim().toLowerCase() === "samsung" || device.frame.family.startsWith("galaxy-") ? "samsung" : "pixel";
	}
	var IOS_BATTERY = 1;
	var ANDROID_BATTERY = .86;
	function macMenuClock(date) {
		return `${date.toLocaleDateString([], {
			weekday: "short",
			day: "numeric",
			month: "short"
		}).replace(/,/g, "")} ${date.toLocaleTimeString([], {
			hour: "numeric",
			minute: "2-digit"
		})}`;
	}
	var MAC_MENUS = [
		"Chrome",
		"File",
		"Edit",
		"View",
		"History",
		"Bookmarks",
		"Profiles",
		"Tab",
		"Window",
		"Help"
	];
	function dateText() {
		return (/* @__PURE__ */ new Date()).toLocaleDateString([], {
			weekday: "short",
			month: "short",
			day: "numeric"
		});
	}
	function duoRing(level) {
		const NS = "http://www.w3.org/2000/svg";
		const mk = (tag, attrs, parent) => {
			const e = document.createElementNS(NS, tag);
			for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, String(v));
			parent.appendChild(e);
			return e;
		};
		const svg = document.createElementNS(NS, "svg");
		svg.setAttribute("class", "duo-ring");
		svg.setAttribute("viewBox", "0 0 30 30");
		svg.setAttribute("width", "30");
		svg.setAttribute("height", "30");
		const r = 13;
		const length = 2 * Math.PI * r;
		mk("circle", {
			cx: 15,
			cy: 15,
			r,
			fill: "none",
			stroke: "currentColor",
			"stroke-opacity": .22,
			"stroke-width": 2.4
		}, svg);
		mk("circle", {
			cx: 15,
			cy: 15,
			r,
			fill: "none",
			stroke: "currentColor",
			"stroke-width": 2.4,
			"stroke-linecap": "round",
			"stroke-dasharray": `${(length * level).toFixed(2)} ${length.toFixed(2)}`,
			transform: "rotate(-90 15 15)"
		}, svg);
		mk("path", {
			d: "M9.6 13.6a7.6 7.6 0 0 1 10.8 0M11.9 16a4.3 4.3 0 0 1 6.2 0",
			fill: "none",
			stroke: "currentColor",
			"stroke-width": 1.9,
			"stroke-linecap": "round"
		}, svg);
		mk("circle", {
			cx: 15,
			cy: 18.6,
			r: 1.35,
			fill: "currentColor"
		}, svg);
		return svg;
	}
	function createScreenUi(dispatch, onGo) {
		const clocks = [];
		const clock = () => {
			const el = h("span", {
				class: "clock",
				text: clockText()
			});
			clocks.push(el);
			return el;
		};
		const macClock = h("span", {
			class: "mac-clock",
			text: macMenuClock(/* @__PURE__ */ new Date())
		});
		setInterval(() => {
			const t = clockText();
			for (const c of clocks) c.textContent = t;
			macClock.textContent = macMenuClock(/* @__PURE__ */ new Date());
		}, 15e3);
		let collapsed = false;
		const hosts = [];
		const host = () => {
			const el = h("span", {
				class: "host",
				contenteditable: "true",
				role: "textbox",
				"aria-label": "Address",
				spellcheck: "false"
			});
			el.addEventListener("focus", () => {
				el.textContent = el.dataset.url || el.dataset.host || "";
			});
			el.addEventListener("blur", () => {
				el.textContent = el.dataset.host || "";
			});
			el.addEventListener("keydown", (e) => {
				if (e.key !== "Enter") return;
				e.preventDefault();
				const next = normalizeAddress(el.textContent ?? "");
				if (next) dispatch({
					type: "navigate",
					url: next
				});
				else el.textContent = el.dataset.host || "";
				el.blur();
			});
			hosts.push(el);
			return el;
		};
		const back = (cls) => h("button", {
			class: cls,
			title: "Back",
			"aria-label": "Back",
			onclick: () => {
				if (!collapsed) onGo("back");
			}
		}, [svgIcon([...ICON.back], 22)]);
		const reload = (size) => h("button", {
			class: "reload",
			title: "Reload",
			"aria-label": "Reload",
			onclick: () => {
				if (!collapsed) onGo("reload");
			}
		}, [svgIcon([...ICON.reload], size)]);
		const more = (cls, paths) => h("button", {
			class: cls,
			title: "More",
			"aria-label": "More",
			"aria-disabled": "true",
			disabled: true
		}, [svgIcon([...paths], 22)]);
		const hidden = { "aria-hidden": "true" };
		const iosStatus = h("div", {
			class: "status ios",
			...hidden
		}, [clock(), h("span", { class: "r" }, [
			iosSignal(17),
			iosWifi(17),
			iosBattery(17, IOS_BATTERY)
		])]);
		const ipadStatus = h("div", {
			class: "status ipad",
			...hidden
		}, [h("span", { class: "l" }, [clock(), h("span", {
			class: "date",
			text: dateText()
		})]), h("span", { class: "r" }, [
			iosWifi(15),
			h("span", {
				class: "pct",
				text: "100%"
			}),
			iosBattery(15, IOS_BATTERY)
		])]);
		const pixelStatus = h("div", {
			class: "status android pixel",
			...hidden
		}, [clock(), h("span", { class: "r" }, [
			pixelWifi(14),
			pixelSignal(14),
			pixelBattery(14, ANDROID_BATTERY)
		])]);
		const samsungStatus = h("div", {
			class: "status android samsung",
			...hidden
		}, [clock(), h("span", { class: "r" }, [
			samsungWifi(14),
			samsungSignal(14),
			samsungBattery(14, ANDROID_BATTERY)
		])]);
		const safariBack = back("btn glass");
		const safariMore = more("btn glass", ICON.more);
		const safariReload = reload(15);
		const lines = svgIcon([...ICON.lines], 15);
		lines.setAttribute("class", "lines");
		const expand = () => {
			if (collapsed) dispatch({ type: "bars-expand" });
		};
		const pill = h("div", {
			class: "url glass",
			onclick: expand,
			onkeydown: (e) => {
				if (collapsed && (e.key === "Enter" || e.key === " ")) {
					e.preventDefault();
					expand();
				}
			}
		}, [
			lines,
			host(),
			safariReload
		]);
		const safari = h("div", { class: "safari" }, [
			safariBack,
			pill,
			safariMore
		]);
		const fadeable = [
			safariBack,
			safariReload,
			safariMore
		];
		const setCollapsed = (on) => {
			collapsed = on;
			for (const el of hosts) el.setAttribute("contenteditable", on ? "false" : "true");
			safari.classList.toggle("collapsed", on);
			legacy.classList.toggle("collapsed", on);
			legacyRow.toggleAttribute("inert", on);
			for (const btn of legacyField.querySelectorAll(".reload")) btn.toggleAttribute("inert", on);
			homeInd.classList.toggle("collapsed", on);
			for (const el of fadeable) {
				el.toggleAttribute("inert", on);
				if (on) el.setAttribute("aria-hidden", "true");
				else el.removeAttribute("aria-hidden");
			}
			for (const f of [pill, legacyField]) if (on) {
				f.setAttribute("role", "button");
				f.setAttribute("tabindex", "0");
				f.setAttribute("aria-label", "Show toolbar");
			} else {
				f.removeAttribute("role");
				f.removeAttribute("tabindex");
				f.removeAttribute("aria-label");
			}
		};
		const homeInd = h("div", {
			class: "home-ind",
			...hidden
		});
		const inertBtn = (cls, label, paths) => h("button", {
			class: cls,
			title: label,
			"aria-label": label,
			"aria-disabled": "true",
			disabled: true
		}, [svgIcon([...paths], 22)]);
		const duoRail = h("div", { class: "duo-rail" }, [
			h("span", {
				class: "duo-status",
				...hidden
			}, [clock(), duoRing(IOS_BATTERY)]),
			back("btn glass"),
			inertBtn("btn glass", "Bookmarks", ICON.book),
			h("span", { class: "grow" }),
			h("div", { class: "duo-foot glass" }, [inertBtn("btn", "New tab", ICON.plus), inertBtn("btn", "Tabs", ICON.tabs)])
		]);
		const duoBase = h("div", {
			class: "duo-base",
			...hidden
		});
		const inert = (label, paths) => h("button", {
			class: "tb",
			title: label,
			"aria-label": label,
			"aria-disabled": "true",
			disabled: true
		}, [svgIcon([...paths], 22)]);
		const legacyField = h("div", {
			class: "field",
			onclick: expand,
			onkeydown: (e) => {
				if (collapsed && (e.key === "Enter" || e.key === " ")) {
					e.preventDefault();
					expand();
				}
			}
		}, [
			h("span", {
				class: "aa",
				...hidden
			}, [h("small", { text: "A" }), document.createTextNode("A")]),
			host(),
			reload(15)
		]);
		const legacyRow = h("div", { class: "lrow" }, [
			back("tb"),
			h("button", {
				class: "tb",
				title: "Forward",
				"aria-label": "Forward",
				onclick: () => {
					if (!collapsed) onGo("forward");
				}
			}, [svgIcon([...ICON.forward], 22)]),
			inert("Share", ICON.share),
			inert("Bookmarks", ICON.book),
			inert("Tabs", ICON.tabs)
		]);
		const legacy = h("div", { class: "legacy" }, [legacyField, legacyRow]);
		const chromeBack = back("ico");
		const chromeForward = h("button", {
			class: "ico",
			title: "Forward",
			"aria-label": "Forward",
			onclick: () => onGo("forward")
		}, [svgIcon([...ICON.forward], 20)]);
		const chrome = h("div", { class: "chrome" }, [
			chromeBack,
			chromeForward,
			h("button", {
				class: "ico",
				title: "Home",
				"aria-label": "Home",
				"aria-disabled": "true",
				disabled: true
			}, [svgIcon([...ICON.home], 20)]),
			h("div", { class: "omni" }, [
				svgIcon([...ICON.globe], 15),
				host(),
				reload(15)
			]),
			h("div", {
				class: "tabs",
				"aria-hidden": "true",
				text: "1"
			}),
			more("ico", ICON.moreV)
		]);
		const gesture = h("div", { class: "gesture" }, [h("button", {
			title: "Back",
			"aria-label": "Back",
			onclick: () => onGo("back")
		}, [h("i")])]);
		const ipadBar = h("div", { class: "ipad-bar" }, [
			h("button", {
				class: "ico",
				title: "Back",
				"aria-label": "Back",
				onclick: () => onGo("back")
			}, [svgIcon([...ICON.back], 22)]),
			h("button", {
				class: "ico",
				title: "Forward",
				"aria-label": "Forward",
				onclick: () => onGo("forward")
			}, [svgIcon([...ICON.forward], 22)]),
			h("div", { class: "url" }, [host(), reload(15)])
		]);
		const menubar = h("div", {
			class: "menubar",
			...hidden
		}, [h("span", { class: "menus" }, MAC_MENUS.map((m, i) => h("span", {
			class: i === 0 ? "app" : void 0,
			text: m
		}))), h("span", { class: "r" }, [
			iosWifi(13),
			iosBattery(13, IOS_BATTERY),
			macClock
		])]);
		const sized = (el, height, font) => {
			el.style.height = `${height}px`;
			el.style.fontSize = `${font}px`;
			return el;
		};
		return {
			all: [
				iosStatus,
				ipadStatus,
				pixelStatus,
				samsungStatus,
				safari,
				legacy,
				homeInd,
				chrome,
				gesture,
				ipadBar,
				menubar,
				duoRail,
				duoBase
			],
			layout(device, o, hostText, barsCollapsed = false, pageUrl = "") {
				for (const el of hosts) {
					el.dataset.host = hostText;
					if (pageUrl) el.dataset.url = pageUrl;
					if (!el.matches(":focus")) el.textContent = hostText;
				}
				const ui = screenUiFor(device);
				const portrait = o === "portrait";
				const out = {
					top: [],
					bottom: [],
					overlay: []
				};
				setCollapsed(barsCollapsed && (ui === "ios" || ui === "ios-home" || ui === "ios-legacy" || ui === "ios-duo"));
				const chromeAway = barsCollapsed && ui === "android";
				chrome.classList.toggle("collapsed", chromeAway);
				chrome.toggleAttribute("inert", chromeAway);
				if (chromeAway) chrome.setAttribute("aria-hidden", "true");
				else chrome.removeAttribute("aria-hidden");
				const duoOpen = ui === "ios-duo" && device.frame.family !== "iphone-duo-folded";
				safari.classList.toggle("compact", !portrait && ui !== "ios-duo" || duoOpen);
				safari.classList.remove("duo", "duo-open");
				safari.style.left = "";
				safari.style.right = "";
				homeInd.style.marginLeft = "";
				const homeButton = device.frame.style === "home-button";
				iosStatus.classList.toggle("home", ui === "ios-home" || ui === "ios-legacy" && homeButton);
				chromeBack.hidden = portrait;
				chromeForward.hidden = portrait;
				if (ui === "ios" || ui === "ios-home") {
					if (portrait) out.top.push(sized(iosStatus, uiInsets(device, o).top, ui === "ios" ? 17 : 15));
					out.overlay.push(safari);
					if (ui === "ios" && portrait) out.overlay.push(homeInd);
				} else if (ui === "ios-legacy") {
					const ins = uiInsets(device, o, barsCollapsed);
					legacy.classList.toggle("land", !portrait);
					legacy.style.height = `${portrait ? ins.bottom : ins.top}px`;
					legacy.style.paddingBottom = portrait && !homeButton ? `34px` : "";
					if (portrait) {
						out.top.push(sized(iosStatus, statusBarFor(device), homeButton ? 15 : 17));
						out.bottom.push(legacy);
						if (!homeButton) out.overlay.push(homeInd);
					} else out.top.push(legacy);
				} else if (ui === "ios-duo") {
					if (device.frame.family === "iphone-duo-folded") {
						const clear = `96px`;
						safari.classList.add("duo");
						if (portrait) safari.style.right = clear;
						else safari.style.left = clear;
						homeInd.style.marginLeft = `${-70 + (portrait ? -42 : 42)}px`;
						duoRail.classList.toggle("left", !portrait);
						out.bottom.push(sized(duoBase, 60, 15));
						out.overlay.push(duoRail, safari, homeInd);
					} else {
						safari.classList.add("duo-open");
						out.top.push(sized(iosStatus, 49, 17));
						out.overlay.push(safari, homeInd);
					}
				} else if (ui === "ipados") out.top.push(sized(ipadStatus, 24, 13), ipadBar);
				else if (ui === "android") {
					const status = androidSkin(device) === "samsung" ? samsungStatus : pixelStatus;
					if (portrait) out.top.push(sized(status, statusBarFor(device), 14));
					out.top.push(chrome);
					if (portrait) out.bottom.push(gesture);
				} else if (device.frame.family === "macbook-notch") {
					menubar.style.height = `32px`;
					out.top.push(menubar);
				}
				return out;
			}
		};
	}
	// src/overlay/styles.ts
	var STAGE_BG = "#262626";
	var BODY_SHADOW = {
		y: 12,
		blur: 24
	};
	var CSS = `
:host{all:initial;font:14px/1.3 system-ui,-apple-system,"Segoe UI",sans-serif;color:#e8e8e8}
button,input,select,textarea{font:inherit}
*{box-sizing:border-box}
[hidden]{display:none!important}
.stage{position:fixed;inset:0;background:${STAGE_BG};color:#e8e8e8;font:inherit;display:flex;align-items:center;justify-content:center;overflow:hidden}
.fit{position:relative;flex:none;transition:width .42s cubic-bezier(.22,.8,.28,1),height .42s cubic-bezier(.22,.8,.28,1)}
.device{position:absolute;left:0;top:0;transform-origin:0 0;transition:transform .42s cubic-bezier(.22,.8,.28,1)}
.device.turning{animation:ff-turn .46s cubic-bezier(.22,.8,.28,1)}
@keyframes ff-turn{0%{filter:brightness(1)}35%{filter:brightness(.86)}100%{filter:brightness(1)}}
.chrome.collapsed{margin-top:-56px}
.gesture{position:relative;z-index:1}
@keyframes ff-bar-hide{from{transform:translateY(56px)}}
@keyframes ff-bar-show{from{transform:translateY(-56px)}}
.screen.bars-hide .chrome,.screen.bars-hide iframe{animation:ff-bar-hide 200ms ease-out}
.screen.bars-show .chrome,.screen.bars-show iframe{animation:ff-bar-show 200ms ease-out}
.screen.booting iframe{animation:ff-on .5s cubic-bezier(.16,.84,.32,1) both}
@keyframes ff-on{0%{opacity:0;filter:brightness(2.2)}45%{opacity:1;filter:brightness(1.35)}100%{opacity:1;filter:brightness(1)}}
.device>svg{position:absolute;left:0;top:0;display:block;overflow:visible}
svg.body{filter:drop-shadow(0 ${BODY_SHADOW.y}px ${BODY_SHADOW.blur}px rgba(0,0,0,.45))}
svg.cutouts{z-index:2;pointer-events:none}
.device>.screen{position:absolute;z-index:1;isolation:isolate;background:var(--page-bg,#fff);overflow:hidden;display:flex;flex-direction:column}
.status{flex:none;display:flex;align-items:center;justify-content:space-between;position:relative;z-index:2;color:var(--bar-fg,#000);background:var(--bar-bg,#fff);font-variant-numeric:tabular-nums}
.status .r,.status .l{display:flex;gap:.33em;align-items:center}
.status .sg{display:block;flex:none;overflow:visible}
.knock{fill:var(--bar-bg,#fff);font-family:Roboto,"Google Sans","Segoe UI",system-ui,sans-serif;letter-spacing:-.02em}
.status.ios{padding:0 30px 0 42px;font:600 17px/1 -apple-system,"SF Pro Text",system-ui,sans-serif}
.status.ios .clock{letter-spacing:-.01em}
.status.ios.home{padding:0 12px}
.status.ipad{padding:0 20px;font:600 13px/1 -apple-system,"SF Pro Text",system-ui,sans-serif}
.status.ipad .l{gap:8px}
.status.ipad .r{gap:5px}
.status.ipad .date{font-weight:500}
.status.android{padding:0 22px;font:500 14px/1 Roboto,"Google Sans","Segoe UI",system-ui,sans-serif}
.status.android .r{gap:5px}
.status.android.samsung .clock{font-weight:600}
.device[data-family$=hole-left] .status.android{padding-left:52px}
iframe{border:0;display:block;flex:none;background:var(--page-bg,#fff)}
.safari{position:absolute;left:14px;right:14px;bottom:26px;display:flex;gap:8px;align-items:center;z-index:3;pointer-events:none}
.safari>*{pointer-events:auto}
.safari.compact{left:50%;right:auto;width:min(420px,calc(100% - 28px));transform:translateX(-50%);bottom:12px}
.glass{background:rgba(250,250,252,.72);backdrop-filter:blur(20px) saturate(1.6);-webkit-backdrop-filter:blur(20px) saturate(1.6);box-shadow:0 0 0 .5px rgba(0,0,0,.12),0 6px 18px rgba(0,0,0,.14);color:#111}
.screen[data-page-fg=light] .glass{background:rgba(38,38,42,.72);box-shadow:0 0 0 .5px rgba(255,255,255,.16),0 6px 18px rgba(0,0,0,.45);color:#f2f2f7}
.safari .btn{width:46px;height:46px;border-radius:23px;border:0;padding:0;display:flex;align-items:center;justify-content:center;flex:none;cursor:pointer}
.safari .btn[aria-disabled=true]{cursor:default}
.safari .url{flex:1;min-width:0;height:46px;border-radius:23px;display:flex;align-items:center;justify-content:center;gap:8px;padding:0 14px;font:500 15px -apple-system,system-ui,sans-serif}
.safari.compact .btn,.safari.compact .url{height:38px;border-radius:19px}
.safari.compact .btn{width:38px}
.safari{transition:transform 250ms ease-out}
.safari .btn{transition:width 250ms ease-out,opacity 250ms ease-out}
.safari .url{width:100%;flex:0 1 auto;transition:width 250ms ease-out,height 250ms ease-out,opacity 250ms ease-out}
.safari .url .lines,.safari .reload{transition:width 250ms ease-out,opacity 250ms ease-out}
.safari.collapsed{justify-content:center;gap:0;transform:translateY(18px)}
.safari.compact.collapsed{transform:translate(-50%,4px)}
.safari.collapsed .btn{width:0;opacity:0;pointer-events:none}
.safari.collapsed .url{width:60%;height:30px;gap:0;padding:0 10px;font-size:12px;cursor:pointer}
.safari.collapsed .url .lines,.safari.collapsed .reload{width:0;opacity:0;pointer-events:none}
.home-ind{transition:opacity 250ms ease-out}
.safari.duo{left:12px;right:12px;bottom:14px}
.safari.duo .btn{display:none}
.safari.duo .url{height:36px;border-radius:18px}
.safari.duo.collapsed{transform:none}
.safari.duo-open{width:min(520px,calc(100% - 28px));bottom:22px}
.duo-base{flex:none;background:var(--bar-bg,#fff)}
.duo-rail{position:absolute;top:0;bottom:0;right:0;width:84px;box-sizing:border-box;display:flex;flex-direction:column;align-items:center;gap:12px;padding:78px 0 18px;background:var(--bar-bg,#fff);color:var(--bar-fg,#000);z-index:3}
.duo-rail.left{right:auto;left:0;padding-top:80px} /* turned, the camera sits ~42px down the column */
.duo-rail .duo-status{display:flex;flex-direction:column;align-items:center;gap:7px;margin-bottom:6px;font:600 17px/1 -apple-system,"SF Pro Text",system-ui,sans-serif;font-variant-numeric:tabular-nums}
.duo-rail .duo-ring{display:block;flex:none;width:36px;height:36px}
.duo-rail .grow{flex:1}
.duo-rail .btn{width:48px;height:48px;border-radius:24px;border:0;padding:0;display:flex;align-items:center;justify-content:center;flex:none;cursor:pointer}
.duo-rail .btn[aria-disabled=true]{cursor:default}
.duo-rail .duo-foot{flex:none;display:flex;flex-direction:column;align-items:center;gap:2px;padding:2px 0;border-radius:26px}
.duo-rail .duo-foot .btn{background:none;color:inherit}
.home-ind.collapsed{opacity:0}
.legacy{--tint:#007aff;--field:rgba(118,118,128,.12);flex:none;box-sizing:border-box;display:flex;flex-direction:column;overflow:hidden;position:relative;z-index:3;background:rgba(249,249,249,.94);backdrop-filter:blur(20px) saturate(1.8);-webkit-backdrop-filter:blur(20px) saturate(1.8);box-shadow:inset 0 .5px 0 rgba(0,0,0,.22);color:#000;font:400 16px -apple-system,"SF Pro Text",system-ui,sans-serif}
.screen[data-scheme=dark] .legacy{--tint:#0a84ff;--field:rgba(118,118,128,.24);background:rgba(28,28,30,.94);box-shadow:inset 0 .5px 0 rgba(255,255,255,.15);color:#fff}
.legacy .field{flex:none;height:39px;margin:9px 12px 7px;border-radius:10px;background:var(--field);display:flex;align-items:center;gap:8px;padding:0 10px;transition:height 250ms ease-out,margin 250ms ease-out,background-color 250ms ease-out,font-size 250ms ease-out}
.legacy .host{flex:1}
.legacy .aa{flex:none;font-weight:600;font-size:17px;letter-spacing:-.02em;transition:opacity 250ms ease-out}
.legacy .aa small{font-size:12px}
.legacy .reload{transition:opacity 250ms ease-out}
.legacy .lrow{flex:none;height:44px;display:flex;align-items:center;justify-content:space-around;padding:0 8px;transition:opacity 250ms ease-out}
.legacy .tb{width:44px;height:44px;border:0;padding:0;background:none;color:var(--tint);display:flex;align-items:center;justify-content:center;cursor:pointer;flex:none}
.legacy .tb:disabled{cursor:default}
.legacy.collapsed .field{height:20px;margin:3px 12px 3px;background:transparent;font-size:13px;cursor:pointer}
.legacy.collapsed .aa,.legacy.collapsed .reload,.legacy.collapsed .lrow{opacity:0;pointer-events:none}
.legacy.land{flex-direction:row;align-items:center;gap:2px;padding:0 10px}
.legacy.land .lrow{display:contents}
.legacy.land .field{flex:1;min-width:0;margin:0 8px;height:36px}
.legacy.land .tb:nth-child(1){order:-2}.legacy.land .tb:nth-child(2){order:-1}
.legacy.land.collapsed{box-shadow:none}
.legacy~.home-ind{background:#000}
.screen[data-scheme=dark] .legacy~.home-ind{background:#fff}
.device.frameless>svg{display:none}
.device.frameless>.screen{box-shadow:0 0 0 1px rgba(255,255,255,.14),0 14px 36px rgba(0,0,0,.45)}
.stage.shooting .fit,.stage.shooting .device{transition:none}
.stage.shooting svg.body{filter:none}
.stage.shot-screen svg.cutouts{visibility:hidden}
@media (prefers-reduced-motion:reduce){.legacy .field,.legacy .aa,.legacy .reload,.legacy .lrow,.safari,.safari .btn,.safari .url,.safari .url .lines,.safari .reload,.home-ind,.fit,.device,.screen{transition:none}.device.turning,.screen.booting iframe,.screen.bars-hide .chrome,.screen.bars-hide iframe,.screen.bars-show .chrome,.screen.bars-show iframe{animation:none}}
.host{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;text-align:center;outline:none;cursor:text;border-radius:8px;min-width:2ch}
.host:focus{background:rgba(255,255,255,.55);padding:0 6px}
.safari .host{flex:1}
.reload{background:none;border:0;color:inherit;cursor:pointer;padding:0;display:flex;flex:none}
.home-ind{position:absolute;left:50%;bottom:8px;width:140px;height:5px;margin-left:-70px;border-radius:3px;background:var(--page-fg,#000);z-index:4;pointer-events:none}
.chrome{flex:none;height:56px;display:flex;align-items:center;gap:10px;padding:0 12px;background:var(--bar-bg,#fff);border-bottom:1px solid var(--bar-line,#e3e3e3);font:15px Roboto,"Segoe UI",system-ui,sans-serif;color:var(--bar-fg,#1f1f1f)}
.chrome .ico,.ipad-bar .ico{background:none;border:0;color:inherit;padding:0;width:32px;height:32px;display:flex;align-items:center;justify-content:center;cursor:pointer;flex:none}
.chrome .ico[aria-disabled=true]{cursor:default}
.chrome .omni{flex:1;min-width:0;height:40px;border-radius:20px;background:var(--omni-bg,#eef1f6);display:flex;align-items:center;gap:8px;padding:0 14px}
.chrome .omni .host{flex:1;text-align:left}
.chrome .tabs{width:20px;height:20px;border:2px solid currentColor;border-radius:4px;font-size:11px;display:grid;place-items:center;font-weight:600;flex:none}
.menubar{flex:none;display:flex;align-items:center;justify-content:space-between;gap:12px;padding:0 12px;background:#f3f3f4;color:#111;font:500 13px/1 -apple-system,BlinkMacSystemFont,"SF Pro Text","Helvetica Neue",system-ui,sans-serif;white-space:nowrap;overflow:hidden}
.screen[data-scheme=dark] .menubar{background:#2b2b2d;color:#f2f2f2}
.menubar .menus,.menubar .r{display:flex;align-items:center;overflow:hidden;max-width:calc(43% - 12px)}
.menubar .menus{column-gap:19px;row-gap:40px;flex-wrap:wrap;height:15px;line-height:15px} /* a menu that does not fit wraps out of sight, never cut mid-word */
.menubar .app{font-weight:700}
.menubar .r{gap:14px}
.gesture{flex:none;height:24px;background:var(--page-bg,#fff);display:flex;align-items:center;justify-content:center}
.gesture button{width:140px;height:24px;background:none;border:0;padding:0;display:grid;place-items:center;cursor:pointer}
.gesture i{width:108px;height:4px;border-radius:2px;background:var(--page-fg,#000);opacity:.85}
.frame-fail{position:absolute;inset:0;z-index:5;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:24px;background:#f4f5f7;color:#222;text-align:center}
.frame-fail p{margin:0;max-width:26ch}
.frame-fail button{border:0;border-radius:8px;background:#2f8cf0;color:#fff;padding:8px 14px;cursor:pointer}
.frame-fail button:not(.primary){background:transparent;color:#2f6feb;box-shadow:inset 0 0 0 1px #c9d6f2}
.frame-fail button.primary+button{margin-top:-4px}
.sw-notice{position:fixed;left:50%;top:16px;transform:translateX(-50%);z-index:6;display:flex;align-items:center;gap:10px;max-width:min(560px,calc(100vw - 120px));background:#1c1c1c;color:#fff;border-radius:10px;padding:10px 10px 10px 14px;font-size:13px;line-height:1.4;box-shadow:0 8px 24px rgba(0,0,0,.35)}
.sw-notice[hidden]{display:none}
.sw-notice p{margin:0}
.sw-notice button{flex:none;border:0;border-radius:7px;padding:6px 10px;font:inherit;cursor:pointer}
.sw-notice .go{background:#2f6feb;color:#fff}
.sw-notice .x{background:transparent;color:#bbb;padding:6px 8px}
.sw-notice button:focus-visible{outline:2px solid #8ab4ff;outline-offset:2px}
.toast{position:fixed;left:50%;bottom:28px;transform:translateX(-50%) translateY(12px);background:#1c1c1c;color:#fff;border-radius:8px;padding:10px 14px;font-size:13px;box-shadow:0 8px 24px rgba(0,0,0,.35);opacity:0;pointer-events:none;transition:opacity .2s ease,transform .2s ease;z-index:6}
.toast.show{opacity:1;transform:translateX(-50%) translateY(0)}
.ipad-bar{flex:none;height:50px;display:flex;align-items:center;gap:6px;padding:0 14px;background:#f4f5f7;border-bottom:1px solid #dcdde0;color:#111;font:500 15px -apple-system,system-ui,sans-serif}
.ipad-bar .url{flex:1;max-width:420px;margin:0 auto;height:34px;border-radius:10px;background:rgba(120,120,128,.14);display:flex;align-items:center;justify-content:center;gap:10px;padding:0 12px;min-width:0}
.ipad-bar .url .host{flex:1}
.navbar{position:fixed;left:14px;right:80px;top:12px;height:36px;display:flex;align-items:center;gap:4px;z-index:4}
.navbar[hidden]{display:none}
.navbar .ico{width:34px;height:34px;border:0;border-radius:8px;background:transparent;color:#bdbdbd;display:flex;align-items:center;justify-content:center;cursor:pointer;padding:0;flex:none}
.navbar .ico:hover{color:#fff;background:rgba(255,255,255,.08)}
.navbar .ico:focus-visible{outline:2px solid #4aa3ff;outline-offset:2px}
.navbar .field{flex:1;min-width:0;max-width:720px;height:34px;margin-left:6px;border-radius:17px;background:#353535;display:flex;align-items:center;padding:0 16px;color:#e8e8e8;font:14px system-ui,-apple-system,"Segoe UI",sans-serif}
.navbar .host{flex:1;text-align:left;cursor:text}
.navbar .host:focus{background:none;padding:0}
.navbar .field:focus-within{box-shadow:0 0 0 2px #4aa3ff}
.tools{position:fixed;right:14px;top:60px;bottom:14px;width:46px;display:flex;flex-direction:column;gap:6px;align-items:center}
.tools button{width:46px;height:46px;border:0;border-radius:6px;background:transparent;color:#bdbdbd;cursor:pointer;display:flex;align-items:center;justify-content:center;padding:0}
.tools button:hover:not(:disabled){color:#fff;background:rgba(255,255,255,.08)}
.tools button:disabled{opacity:.35;cursor:default}
.tools button:focus-visible,.safari button:focus-visible,.legacy button:focus-visible,.legacy .field:focus-visible,.duo-rail button:focus-visible,.chrome button:focus-visible,.ipad-bar button:focus-visible,.gesture button:focus-visible,.opt:focus-visible{outline:2px solid #4aa3ff;outline-offset:2px}
.tools button.on{background:#2f8cf0;color:#fff}
.tools hr{width:40px;border:0;border-top:1px solid #555;margin:2px 0}
.popover{position:fixed;right:70px;top:60px;background:#fff;color:#333;border-radius:6px;padding:14px 16px;box-shadow:0 10px 40px rgba(0,0,0,.5);font-size:13px}
.popover.info{width:min(360px,calc(100vw - 100px));max-height:calc(100vh - 80px);overflow:auto}
.popover.zoom{display:flex;flex-direction:column;gap:2px;min-width:120px}
.popover.shot{display:flex;flex-direction:column;gap:2px;min-width:200px;padding:8px}
.popover.shot hr{width:100%;border:0;border-top:1px solid #e3e3e3;margin:4px 0}
.opt.check{position:relative;padding-left:30px}
.opt.check::before{content:'';position:absolute;left:10px;top:50%;width:12px;height:12px;margin-top:-7px;border:1.5px solid #888;border-radius:3px}
.opt.check[aria-checked=true]::before{background:#2f8cf0;border-color:#2f8cf0;box-shadow:inset 0 0 0 2px #fff}
.popover h2{font-size:14px;font-weight:600;margin:0 0 8px}
.popover h2.gap{margin-top:12px}
.popover dl{margin:0;display:grid;grid-template-columns:auto 1fr;gap:4px 12px}
.popover dt{color:#777}
.popover dd{margin:0;word-break:break-word}
.popover p{margin:8px 0 0;color:#555}
.popover ul{margin:8px 0 0;padding-left:18px;color:#555}
.opt{border:0;background:none;text-align:left;font:inherit;color:#333;padding:7px 10px;border-radius:4px;cursor:pointer}
.opt:hover{background:#eef4fd}
.opt.sel{background:#2f8cf0;color:#fff}
.panel{position:fixed;right:70px;top:60px;width:min(640px,calc(100vw - 100px));max-height:calc(100vh - 80px);display:flex;flex-direction:column;background:#fff;color:#333;border-radius:6px;box-shadow:0 10px 40px rgba(0,0,0,.5);font-size:13px;overflow:hidden}
.search{margin:12px 14px 4px;padding:8px 10px;border:1px solid #cfd4da;border-radius:6px;font:inherit;color:#333;background:#fff}
.search:focus-visible,.dlg input:focus-visible,.dlg select:focus-visible,.dlg textarea:focus-visible,.dlg button:focus-visible,.panel button:focus-visible{outline:2px solid #4aa3ff;outline-offset:1px}
.scroll{overflow:auto;padding:4px 14px 14px}
.group h3{font-size:12px;font-weight:600;letter-spacing:.04em;text-transform:uppercase;color:#777;margin:14px 0 8px}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:8px;margin-top:8px}
.cell{position:relative;display:flex;flex-direction:column}
.card{display:flex;flex-direction:column;align-items:center;gap:6px;width:100%;flex:1;padding:12px 8px 10px;border:1px solid #d5d9de;border-radius:6px;background:#fff;color:#333;font:inherit;cursor:pointer;text-align:center}
.card:hover{border-color:#2f8cf0;background:#f5f9ff}
.card[aria-current=true]{border-color:#2f8cf0;background:#eaf3fe;box-shadow:inset 0 0 0 1px #2f8cf0}
.card .shape-box{display:flex;align-items:center;justify-content:center;width:34px;height:34px;color:#555}
.card .shape{display:block;border:1.5px solid currentColor;border-radius:4px}
.card .name{font-weight:600;line-height:1.25}
.card .size{color:#777;font-size:12px}
.card.add{min-height:100px;justify-content:center;border-style:dashed;color:#2f6fbf}
.card.add .plus{font-size:26px;line-height:1}
.tools-row{position:absolute;top:2px;left:2px;right:2px;display:flex;gap:2px;justify-content:flex-end;pointer-events:none}
.tools-row button{pointer-events:auto;border:0;background:transparent;color:#777;font:inherit;font-size:12px;padding:2px 5px;border-radius:4px;cursor:pointer}
.tools-row button:hover{background:#eef1f4;color:#222}
.tools-row .star{font-size:15px;line-height:1;margin-right:auto}
.tools-row .star.on{color:#d99100}
.confirm{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-top:4px;padding:6px;border-radius:4px;background:#fdf0ef;color:#7a1f19;font-size:12px}
.confirm button{border:1px solid #c9ccd0;background:#fff;color:#333;border-radius:4px;font:inherit;font-size:12px;padding:3px 8px;cursor:pointer}
.confirm .confirm-delete{background:#c0392b;border-color:#c0392b;color:#fff}
.empty{color:#777;margin:16px 0}
.scrim{position:fixed;inset:0;background:rgba(0,0,0,.5);display:flex;align-items:center;justify-content:center}
.dlg{width:min(460px,calc(100vw - 32px));max-height:calc(100vh - 32px);overflow:auto;background:#fff;color:#333;border:0;border-radius:8px;padding:18px 20px;box-shadow:0 10px 40px rgba(0,0,0,.5);font:13px/1.35 system-ui,-apple-system,"Segoe UI",sans-serif}
dialog.dlg{margin:auto}
dialog.dlg::backdrop{background:rgba(0,0,0,.5)}
.dlg h2{font-size:16px;font-weight:600;margin:0 0 12px}
.dlg .field{display:flex;flex-direction:column;gap:4px;margin-bottom:10px;flex:1;min-width:0}
.dlg .row{display:flex;gap:10px}
.dlg label{font-weight:600}
.dlg input,.dlg select,.dlg textarea{width:100%;padding:7px 9px;border:1px solid #cfd4da;border-radius:6px;font:inherit;color:#333;background:#fff}
.dlg textarea{resize:vertical;font-size:12px}
.dlg [aria-invalid=true]{border-color:#c0392b}
.dlg .hint{color:#777;font-size:12px}
.dlg .err{color:#b3261e;font-size:12px}
.dlg .actions{display:flex;gap:8px;justify-content:flex-end;margin-top:6px}
.dlg .actions button{padding:8px 14px;border-radius:6px;border:1px solid #c9ccd0;background:#fff;color:#333;font:inherit;cursor:pointer}
.dlg .actions .primary{background:#2f8cf0;border-color:#2f8cf0;color:#fff}
.dlg .actions button:disabled{opacity:.6;cursor:default}
`;
	// src/overlay/stage.ts
	var IFRAME_SANDBOX = "allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox allow-modals allow-downloads allow-presentation allow-pointer-lock";
	var LOAD_GRACE_MS = 3e3;
	var ALLOW_FEATURES = [
		"geolocation",
		"camera",
		"microphone",
		"clipboard-write",
		"fullscreen"
	];
	function layOut(frame, vp, layoutWidth) {
		const width = layoutWidth ?? vp.width;
		const k = vp.width / width;
		const height = Math.round(vp.height / k);
		frame.style.width = `${width}px`;
		frame.style.height = `${height}px`;
		if (width === vp.width) {
			for (const p of [
				"scale",
				"transform-origin",
				"margin-right",
				"margin-bottom"
			]) frame.style.removeProperty(p);
			return;
		}
		frame.style.setProperty("scale", String(k));
		frame.style.setProperty("transform-origin", "0 0");
		frame.style.setProperty("margin-right", `${vp.width - width}px`);
		frame.style.setProperty("margin-bottom", `${vp.height - height}px`);
	}
	function iframeAllow(pageUrl, topOrigin) {
		try {
			const origin = new URL(pageUrl).origin;
			if (origin !== topOrigin) return null;
			return ALLOW_FEATURES.map((feature) => `${feature} ${origin}`).join("; ");
		} catch {
			return null;
		}
	}
	function applyPageTheme(screen, color, source = color === null ? null : "meta", ui = "ios") {
		const page = themeFor(color);
		const android = ui === "android";
		const bar = android && source !== "meta" ? themeFor(null) : page;
		const ink = (fg) => fg === "light" ? "#fff" : android ? "#1f1f1f" : "#000";
		screen.style.setProperty("--page-bg", page.bg);
		screen.style.setProperty("--page-fg", page.fg === "light" ? "#fff" : "#000");
		screen.dataset.pageFg = page.fg;
		screen.style.setProperty("--bar-bg", bar.bg);
		screen.style.setProperty("--bar-fg", ink(bar.fg));
		screen.style.setProperty("--omni-bg", omniTint(bar));
		screen.style.setProperty("--bar-line", bar.bg === themeFor(null).bg ? "#e3e3e3" : "transparent");
		screen.dataset.barFg = bar.fg;
	}
	function createStage(dispatch, onGo, onOpenNormally = () => void 0, bypass = null) {
		const ui = createScreenUi(dispatch, onGo);
		let iframe = h("iframe", {
			sandbox: IFRAME_SANDBOX,
			title: "Simulated page"
		});
		const bypassBtn = h("button", {
			type: "button",
			class: "primary",
			hidden: true,
			onclick: () => bypass?.request()
		}, [document.createTextNode("Load without the service worker")]);
		const fail = h("div", {
			class: "frame-fail",
			hidden: true
		}, [
			h("p", { text: "This page did not load inside the device." }),
			bypassBtn,
			h("button", {
				type: "button",
				onclick: () => onOpenNormally()
			}, [document.createTextNode("Open normally")])
		]);
		const showFail = (show) => {
			fail.hidden = !show;
			if (show) bypassBtn.hidden = !(bypass?.controlled() ?? false);
		};
		const screen = h("div", { class: "screen" });
		const device = h("div", { class: "device" }, [screen]);
		const fit = h("div", { class: "fit" }, [device]);
		const el = h("div", { class: "stage" }, [fit]);
		screen.append(iframe, fail);
		let lastKey = null;
		let lastNav = null;
		let lastOrientation = null;
		let uiKey = "";
		let forced = null;
		let lastBars = null;
		let lastScale = 1;
		let lastBody = null;
		let frameless = false;
		let lastView = {
			width: 0,
			height: 0
		};
		const pulse = (el, cls) => {
			el.classList.remove(cls);
			el.offsetWidth;
			el.classList.add(cls);
		};
		device.addEventListener("animationend", (e) => {
			if (e.animationName === "ff-turn") device.classList.remove("turning");
		});
		screen.addEventListener("animationend", (e) => {
			if (e.animationName === "ff-on") screen.classList.remove("booting");
			if (e.animationName === "ff-bar-hide" || e.animationName === "ff-bar-show") screen.classList.remove("bars-hide", "bars-show");
		});
		function slideBars(s) {
			if (screenUiFor(s.device) !== "android") {
				lastBars = null;
				screen.classList.remove("bars-hide", "bars-show");
				return;
			}
			if (lastBars !== null && lastBars !== s.barsCollapsed) {
				screen.classList.remove("bars-hide", "bars-show");
				screen.classList.add(s.barsCollapsed ? "bars-hide" : "bars-show");
			}
			lastBars = s.barsCollapsed;
		}
		let arrived = true;
		let loadWait = 0;
		function watchLoad(frame) {
			fail.hidden = true;
			frame.addEventListener("load", () => {
				window.clearTimeout(loadWait);
				let href = "";
				try {
					href = frame.contentWindow?.location.href ?? "";
				} catch {
					fail.hidden = true;
					arrived = false;
					loadWait = window.setTimeout(() => {
						if (!arrived) showFail(true);
					}, LOAD_GRACE_MS);
					return;
				}
				showFail(frameLooksFailed(href));
			});
		}
		watchLoad(iframe);
		function placeUi(s) {
			const l = frameless ? {
				top: [],
				bottom: [],
				overlay: []
			} : ui.layout(s.device, s.orientation, s.host, s.barsCollapsed, s.url);
			const key = [
				l.top,
				l.bottom,
				l.overlay
			].map((g) => g.map((e) => ui.all.indexOf(e)).join(",")).join("|");
			if (key === uiKey) return;
			uiKey = key;
			for (const el of ui.all) el.remove();
			iframe.before(...l.top);
			iframe.after(...l.bottom);
			screen.append(...l.overlay);
		}
		function pinFeatures(f, url) {
			const allow = iframeAllow(url, location.origin);
			if (allow) f.setAttribute("allow", allow);
			else f.removeAttribute("allow");
		}
		function newFrame(s) {
			const f = h("iframe", {
				sandbox: IFRAME_SANDBOX,
				title: "Simulated page"
			});
			pinFeatures(f, s.url);
			f.name = encodeFrameConfig({
				ffUA: s.device.userAgent,
				ffScreen: [s.device.width, s.device.height],
				ffPlatform: s.device.platform,
				ffTouch: isTouchDevice(s.device),
				ffScheme: s.scheme
			});
			f.setAttribute("src", s.url);
			return f;
		}
		return {
			el,
			frame: () => iframe,
			forceScale(scale) {
				forced = scale;
			},
			scale: () => lastScale,
			pageArrived() {
				arrived = true;
				window.clearTimeout(loadWait);
				fail.hidden = true;
			},
			bodySize: () => frameless ? lastView : lastBody ? {
				width: lastBody.width,
				height: lastBody.height
			} : {
				width: 0,
				height: 0
			},
			shotParts() {
				if (frameless) return {
					device,
					screen,
					svgs: [],
					view: lastView,
					radius: 0
				};
				const b = lastBody;
				return {
					device,
					screen,
					svgs: b ? [b.svg, b.overlay] : [],
					view: b ? {
						width: b.width,
						height: b.height
					} : {
						width: 0,
						height: 0
					},
					radius: b ? b.screen.radii ?? b.screen.radius : 0
				};
			},
			update(s, available) {
				const vp = pageViewport(s.device, s.orientation, s.barsCollapsed);
				frameless = s.frameless;
				device.classList.toggle("frameless", frameless);
				let total;
				if (frameless) {
					total = vp;
					device.style.width = `${vp.width}px`;
					device.style.height = `${vp.height}px`;
					Object.assign(screen.style, {
						left: "0px",
						top: "0px",
						width: `${vp.width}px`,
						height: `${vp.height}px`,
						borderRadius: "0px"
					});
				} else {
					const body = applyBody(device, screen, s.device, s.orientation);
					total = {
						width: body.width,
						height: body.height
					};
					lastBody = body;
				}
				const reach = BODY_SHADOW.y + BODY_SHADOW.blur;
				const fitBox = {
					width: total.width + 2 * reach,
					height: total.height + 2 * reach
				};
				const scale = forced ?? (s.zoom === "fit" ? fitScale(fitBox, available) : clampZoom(s.zoom));
				lastScale = scale;
				lastView = total;
				fit.style.width = `${total.width * scale}px`;
				fit.style.height = `${total.height * scale}px`;
				device.style.transform = `scale(${scale})`;
				device.dataset.scale = String(scale);
				if (lastOrientation !== null && lastOrientation !== s.orientation) pulse(device, "turning");
				lastOrientation = s.orientation;
				if (lastKey !== s.frameKey) {
					const next = newFrame(s);
					watchLoad(next);
					iframe.replaceWith(next);
					iframe = next;
					lastKey = s.frameKey;
					lastNav = s.navKey;
					lastBars = null;
					pulse(screen, "booting");
				} else if (lastNav !== s.navKey) {
					pinFeatures(iframe, s.url);
					fail.hidden = true;
					iframe.setAttribute("src", s.url);
					lastNav = s.navKey;
				}
				const ins = frameless ? {
					left: 0,
					right: 0
				} : uiInsets(s.device, s.orientation);
				screen.style.paddingLeft = `${ins.left}px`;
				screen.style.paddingRight = `${ins.right}px`;
				layOut(iframe, vp, isTouchDevice(s.device) ? s.layoutWidth : null);
				applyPageTheme(screen, s.pageColor, s.pageSource, screenUiFor(s.device));
				screen.dataset.scheme = s.scheme;
				placeUi(s);
				slideBars(s);
			}
		};
	}
	// src/devices/estimates.ts
	var SAMSUNG_2026 = "Estimated: page size is Samsung’s screen resolution divided by 2.625, as no measured value is published. Camera hole positions are estimates.";
	var ESTIMATES = {
		"iphone-18-pro": "Estimated: the Dynamic Island size. Apple says only that it is smaller.",
		"iphone-18-pro-max": "Estimated: the Dynamic Island size. Apple says only that it is smaller.",
		"iphone-duo-folded": "Page size is from WebKit’s Safari 27.1 table; the side column and corner camera follow WebKit and Apple’s iPhone Duo guidelines. Estimated: the column’s exact contents, button positions and corner shape.",
		"iphone-duo-unfolded": "Page size is from WebKit’s Safari 27.1 table. Estimated: button positions and corner shape.",
		"galaxy-z-fold-8-folded": SAMSUNG_2026,
		"galaxy-z-fold-8-unfolded": SAMSUNG_2026,
		"galaxy-z-fold-8-ultra-folded": SAMSUNG_2026,
		"galaxy-z-fold-8-ultra-unfolded": SAMSUNG_2026,
		"galaxy-z-flip-8": SAMSUNG_2026,
		"galaxy-z-flip-8-cover": SAMSUNG_2026,
		"galaxy-z-fold-7-unfolded": "This entry uses 2× scaling from yesviz.com; the Fold8 entries use 2.625×. Neither is measured."
	};
	// src/overlay/gravityIcons.ts
	var TOOL_ICON = {
		close: "M3.47 3.47a.75.75 0 0 1 1.06 0L8 6.94l3.47-3.47a.75.75 0 1 1 1.06 1.06L9.06 8l3.47 3.47a.75.75 0 1 1-1.06 1.06L8 9.06l-3.47 3.47a.75.75 0 0 1-1.06-1.06L6.94 8 3.47 4.53a.75.75 0 0 1 0-1.06",
		devices: "M12 3.5v9a1.5 1.5 0 0 1-1.5 1.5h-5A1.5 1.5 0 0 1 4 12.5v-9A1.5 1.5 0 0 1 5.5 2h5A1.5 1.5 0 0 1 12 3.5m-1.5-3a3 3 0 0 1 3 3v9a3 3 0 0 1-3 3h-5a3 3 0 0 1-3-3v-9a3 3 0 0 1 3-3zM6.25 11a.75.75 0 0 0 0 1.5h3.5a.75.75 0 0 0 0-1.5z",
		info: "M8 13.5a5.5 5.5 0 1 0 0-11 5.5 5.5 0 0 0 0 11M8 15A7 7 0 1 0 8 1a7 7 0 0 0 0 14m1-9.5a1 1 0 1 1-2 0 1 1 0 0 1 2 0m-.25 3a.75.75 0 0 0-1.5 0V11a.75.75 0 0 0 1.5 0z",
		rotate: "M8 1.5a6.5 6.5 0 0 0-6.445 5.649.75.75 0 1 0 1.488.194A5.001 5.001 0 0 1 11.57 4.5h-1.32a.75.75 0 0 0 0 1.5h3a.75.75 0 0 0 .75-.75v-3a.75.75 0 0 0-1.5 0v1.06A6.48 6.48 0 0 0 8 1.5m-5.25 13a.75.75 0 0 1-.75-.75v-3a.75.75 0 0 1 .75-.75h3a.75.75 0 0 1 0 1.5H4.43a5.001 5.001 0 0 0 8.528-2.843.75.75 0 1 1 1.487.194A6.501 6.501 0 0 1 3.5 12.691v1.059a.75.75 0 0 1-.75.75",
		zoom: "M6.75 11a4.25 4.25 0 1 0 0-8.5 4.25 4.25 0 0 0 0 8.5m0 1.5a5.73 5.73 0 0 0 3.501-1.188l2.719 2.718a.75.75 0 1 0 1.06-1.06l-2.718-2.719A5.75 5.75 0 1 0 6.75 12.5m.75-7.75a.75.75 0 0 0-1.5 0V6H4.75a.75.75 0 0 0 0 1.5H6v1.25a.75.75 0 0 0 1.5 0V7.5h1.25a.75.75 0 0 0 0-1.5H7.5z",
		camera: "M4.273 5h1.05l.36-.987.248-.684A.5.5 0 0 1 6.401 3h3.198a.5.5 0 0 1 .47.33l.249.683.359.987H12a1.5 1.5 0 0 1 1.5 1.5V11a1.5 1.5 0 0 1-1.5 1.5H4A1.5 1.5 0 0 1 2.5 11V6.5A1.5 1.5 0 0 1 4 5zM6.4 1.5a2 2 0 0 0-1.88 1.317l-.248.683H4a3 3 0 0 0-3 3V11a3 3 0 0 0 3 3h8a3 3 0 0 0 3-3V6.5a3 3 0 0 0-3-3h-.273l-.248-.683A2 2 0 0 0 9.599 1.5zm3.099 7a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0m1.5 0a3 3 0 1 1-6 0 3 3 0 0 1 6 0",
		openTab: "M10 1.5A.75.75 0 0 0 10 3h1.94L6.97 7.97a.75.75 0 0 0 1.06 1.06L13 4.06V6a.75.75 0 0 0 1.5 0V2.25a.75.75 0 0 0-.75-.75zM7.5 3.25a.75.75 0 0 0-.75-.75H4.5a3 3 0 0 0-3 3v6a3 3 0 0 0 3 3h6a3 3 0 0 0 3-3V9.25a.75.75 0 0 0-1.5 0v2.25a1.5 1.5 0 0 1-1.5 1.5h-6A1.5 1.5 0 0 1 3 11.5v-6A1.5 1.5 0 0 1 4.5 4h2.25a.75.75 0 0 0 .75-.75",
		frame: "M4.5 3A1.5 1.5 0 0 0 3 4.5v1.75a.75.75 0 0 1-1.5 0V4.5a3 3 0 0 1 3-3h1.75a.75.75 0 0 1 0 1.5zM9 2.25a.75.75 0 0 1 .75-.75h1.75a3 3 0 0 1 3 3v1.75a.75.75 0 0 1-1.5 0V4.5A1.5 1.5 0 0 0 11.5 3H9.75A.75.75 0 0 1 9 2.25M2.25 9a.75.75 0 0 1 .75.75v1.75A1.5 1.5 0 0 0 4.5 13h1.75a.75.75 0 0 1 0 1.5H4.5a3 3 0 0 1-3-3V9.75A.75.75 0 0 1 2.25 9m11.5 0a.75.75 0 0 1 .75.75v1.75a3 3 0 0 1-3 3H9.75a.75.75 0 0 1 0-1.5h1.75a1.5 1.5 0 0 0 1.5-1.5V9.75a.75.75 0 0 1 .75-.75"
	};
	// src/overlay/toolbar.ts
	var SHOTS = [
		{
			label: "Device with frame (PNG)",
			choice: "frame"
		},
		{
			label: "Screen only (PNG)",
			choice: "screen"
		},
		{
			label: "Copy to clipboard",
			choice: "copy"
		}
	];
	var ZOOMS = [
		{
			label: "Fit",
			zoom: "fit"
		},
		{
			label: "50%",
			zoom: .5
		},
		{
			label: "75%",
			zoom: .75
		},
		{
			label: "100%",
			zoom: 1
		},
		{
			label: "125%",
			zoom: 1.25
		},
		{
			label: "150%",
			zoom: 1.5
		}
	];
	var LIMITS = [
		"This monitor’s pixel ratio is used; only the viewport size follows the device.",
		"Pages render in Chrome, not in Safari or the device’s own browser, whatever the User-Agent says.",
		"A page with no viewport tag is laid out at 980px and scaled, as on a phone. The framed page runs without its Content-Security-Policy.",
		"Dark and Light rewrite the page’s own prefers-color-scheme rules. A stylesheet from another site that cannot be read keeps the computer’s setting."
	];
	function btn(label, icon, onclick) {
		return h("button", {
			type: "button",
			title: label,
			"aria-label": label,
			onclick
		}, [fillIcon(icon)]);
	}
	function row(dl, term, value) {
		dl.append(h("dt", { text: term }), h("dd", { text: value }));
	}
	function infoPopover(s) {
		const d = s.device;
		const vp = pageViewport(d, s.orientation);
		const dl = h("dl");
		row(dl, "Name", d.name);
		row(dl, "Brand", d.brand);
		row(dl, "Screen", `${d.width} × ${d.height}`);
		row(dl, "Page viewport", `${vp.width} × ${vp.height}`);
		row(dl, "Pixel ratio", String(d.pixelRatio));
		return h("div", {
			class: "popover info",
			role: "dialog",
			"aria-label": "Device details"
		}, [
			h("h2", { text: d.name }),
			dl,
			h("p", { text: "Shown for reference. Not emulated." }),
			ESTIMATES[d.id] ? h("p", {
				class: "estimate",
				text: ESTIMATES[d.id]
			}) : null,
			h("h2", {
				class: "gap",
				text: "User-Agent"
			}),
			h("div", { text: d.userAgent }),
			h("h2", {
				class: "gap",
				text: "Known limits"
			}),
			h("ul", {}, LIMITS.map((t) => h("li", { text: t }))),
			d.platform === "wearos" || d.platform === "watchos" ? h("p", { text: "This device has no documented browser. The User-Agent is a stand-in." }) : null
		]);
	}
	function createToolbar(dispatch, onClose, onShot = () => void 0, onOpenTab = () => void 0) {
		const devices = btn("Devices", TOOL_ICON.devices, () => dispatch({ type: "toggle-panel" }));
		const info = btn("Device details", TOOL_ICON.info, () => dispatch({
			type: "toggle-popover",
			popover: "info"
		}));
		const rotate = btn("Rotate", TOOL_ICON.rotate, () => dispatch({ type: "rotate" }));
		const scheme = h("button", {
			type: "button",
			title: "Dark appearance",
			"aria-label": "Dark appearance",
			onclick: () => dispatch({ type: "toggle-scheme" })
		}, [themeIcon()]);
		const frame = btn("Hide device frame", TOOL_ICON.frame, () => dispatch({ type: "toggle-frame" }));
		const zoom = btn("Zoom", TOOL_ICON.zoom, () => dispatch({
			type: "toggle-popover",
			popover: "zoom"
		}));
		const shot = btn("Screenshot", TOOL_ICON.camera, () => dispatch({
			type: "toggle-popover",
			popover: "shot"
		}));
		const openTab = btn("Open in new tab", TOOL_ICON.openTab, onOpenTab);
		shot.setAttribute("aria-haspopup", "menu");
		const el = h("div", { class: "toolbar" }, [h("div", { class: "tools" }, [
			btn("Close device view", TOOL_ICON.close, onClose),
			h("hr"),
			devices,
			info,
			rotate,
			scheme,
			frame,
			zoom,
			shot,
			openTab
		])]);
		let popEl = null;
		let hiRes = true;
		function shotMenu() {
			const check = h("button", {
				type: "button",
				role: "menuitemcheckbox",
				class: "opt check",
				"aria-checked": String(hiRes),
				text: "High resolution",
				onclick: () => {
					hiRes = !hiRes;
					check.setAttribute("aria-checked", String(hiRes));
				}
			});
			return h("div", {
				class: "popover shot",
				role: "menu",
				"aria-label": "Screenshot"
			}, [
				...SHOTS.map((o) => h("button", {
					type: "button",
					role: "menuitem",
					class: "opt",
					text: o.label,
					onclick: () => onShot(o.choice, hiRes)
				})),
				h("hr"),
				check
			]);
		}
		return {
			el,
			update(s) {
				devices.classList.toggle("on", s.panelOpen);
				devices.setAttribute("aria-pressed", String(s.panelOpen));
				info.classList.toggle("on", s.popover === "info");
				info.setAttribute("aria-expanded", String(s.popover === "info"));
				zoom.classList.toggle("on", s.popover === "zoom");
				zoom.setAttribute("aria-expanded", String(s.popover === "zoom"));
				rotate.disabled = !canRotate(s.device);
				scheme.setAttribute("aria-pressed", String(s.scheme === "dark"));
				scheme.title = s.scheme === "dark" ? "Appearance: Dark. Click for Light." : "Appearance: Light. Click for Dark.";
				frame.setAttribute("aria-pressed", String(s.frameless));
				frame.classList.toggle("on", s.frameless);
				frame.title = s.frameless ? "Show device frame" : "Hide device frame";
				shot.classList.toggle("on", s.popover === "shot");
				shot.setAttribute("aria-expanded", String(s.popover === "shot"));
				popEl?.remove();
				popEl = null;
				if (s.popover === "info") popEl = infoPopover(s);
				else if (s.popover === "zoom") popEl = h("div", {
					class: "popover zoom",
					role: "menu",
					"aria-label": "Zoom"
				}, ZOOMS.map((z) => h("button", {
					type: "button",
					role: "menuitemradio",
					class: z.zoom === s.zoom ? "opt sel" : "opt",
					"aria-checked": String(z.zoom === s.zoom),
					text: z.label,
					onclick: () => dispatch({
						type: "set-zoom",
						zoom: z.zoom
					})
				})));
				else if (s.popover === "shot") popEl = shotMenu();
				if (popEl) el.append(popEl);
			}
		};
	}
	// src/overlay/screenshot.ts
	function captureRatio(imageWidth, viewportWidth, dpr) {
		return Number.isFinite(viewportWidth) && viewportWidth > 0 ? imageWidth / viewportWidth : dpr;
	}
	var SAFE = /[^a-z0-9.-]/g;
	var pad = (n) => String(n).padStart(2, "0");
	function shotFileName(deviceId, host, at) {
		return `framefit-${deviceId.toLowerCase().replace(SAFE, "") || "device"}-${host.toLowerCase().replace(SAFE, "") || "page"}-${`${at.getFullYear()}${pad(at.getMonth() + 1)}${pad(at.getDate())}`}-${`${pad(at.getHours())}${pad(at.getMinutes())}${pad(at.getSeconds())}`}.png`;
	}
	function scaleBox(b, k) {
		return {
			x: b.x * k,
			y: b.y * k,
			width: b.width * k,
			height: b.height * k
		};
	}
	var EPS = 1e-6;
	var clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
	function cropRect(r, dpr, imgW, imgH) {
		const x0 = clamp(Math.floor(r.x * dpr + EPS), 0, imgW);
		const y0 = clamp(Math.floor(r.y * dpr + EPS), 0, imgH);
		const x1 = clamp(Math.ceil((r.x + r.width) * dpr - EPS), 0, imgW);
		const y1 = clamp(Math.ceil((r.y + r.height) * dpr - EPS), 0, imgH);
		return {
			x: x0,
			y: y0,
			width: Math.max(0, x1 - x0),
			height: Math.max(0, y1 - y0)
		};
	}
	function shotScale(current, body, win) {
		const best = Math.min(win.width / body.width, win.height / body.height);
		if (!Number.isFinite(best) || best <= 0) return current;
		const target = Math.min(1, best);
		return current > target && current <= best ? current : target;
	}
	var SVG_NS = "http://www.w3.org/2000/svg";
	function maskSvg(parts, view, out) {
		const root = document.createElementNS(SVG_NS, "svg");
		root.setAttribute("width", String(out.width));
		root.setAttribute("height", String(out.height));
		root.setAttribute("viewBox", `0 0 ${view.width} ${view.height}`);
		for (const p of parts) {
			const c = p.cloneNode(true);
			c.removeAttribute("class");
			c.setAttribute("x", "0");
			c.setAttribute("y", "0");
			root.appendChild(c);
		}
		return new XMLSerializer().serializeToString(root);
	}
	function dataUrlToBlob(url) {
		const m = /^data:([a-z0-9.+/-]+);base64,([a-z0-9+/=]*)$/i.exec(url);
		if (!m) throw new Error("The capture was not an image.");
		const bin = atob(m[2]);
		const bytes = new Uint8Array(bin.length);
		for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
		return new Blob([bytes], { type: m[1] });
	}
	function composeFrame(ctx, shot, crop, mask, maskBox) {
		ctx.drawImage(shot, crop.x, crop.y, crop.width, crop.height, 0, 0, crop.width, crop.height);
		ctx.globalCompositeOperation = "destination-in";
		ctx.drawImage(mask, maskBox.x - crop.x, maskBox.y - crop.y, maskBox.width, maskBox.height);
		ctx.globalCompositeOperation = "source-over";
	}
	var scaleRadius = (r, k) => Array.isArray(r) ? r.map((v) => v * k) : r * k;
	function composeScreen(ctx, shot, crop, screen, radius) {
		ctx.drawImage(shot, crop.x, crop.y, crop.width, crop.height, 0, 0, crop.width, crop.height);
		ctx.globalCompositeOperation = "destination-in";
		ctx.fillStyle = "#000";
		ctx.beginPath();
		ctx.roundRect(screen.x - crop.x, screen.y - crop.y, screen.width, screen.height, radius);
		ctx.fill();
		ctx.globalCompositeOperation = "source-over";
	}
	async function takeShot(kind, deps) {
		let restore = null;
		let dataUrl;
		let m;
		try {
			restore = deps.prepare(kind);
			await deps.frames();
			m = deps.measure(kind);
			dataUrl = await deps.capture();
		} finally {
			restore?.();
		}
		return deps.render(kind, dataUrl, m);
	}
	function hideForShot(stage, hide, kind) {
		const before = hide.map((el) => el.style.visibility);
		for (const el of hide) el.style.visibility = "hidden";
		stage.classList.add("shooting");
		if (kind === "screen") stage.classList.add("shot-screen");
		return () => {
			hide.forEach((el, i) => el.style.visibility = before[i]);
			stage.classList.remove("shooting", "shot-screen");
		};
	}
	function nextFrames(n = 2) {
		return new Promise((resolve) => {
			const step = (left) => {
				if (left === 0) resolve();
				else requestAnimationFrame(() => step(left - 1));
			};
			step(n);
		});
	}
	async function svgImage(svg) {
		const img = new Image();
		img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
		await img.decode();
		return img;
	}
	function toPng(canvas) {
		return new Promise((resolve, reject) => canvas.toBlob((b) => b ? resolve(b) : reject(/* @__PURE__ */ new Error("Could not encode the image.")), "image/png"));
	}
	async function renderShot(kind, dataUrl, m) {
		const shot = await createImageBitmap(dataUrlToBlob(dataUrl));
		try {
			const k = captureRatio(shot.width, m.viewport.width, m.dpr);
			const crop = cropRect(m.box, k, shot.width, shot.height);
			if (crop.width < 1 || crop.height < 1) throw new Error("The device is not on screen.");
			const canvas = document.createElement("canvas");
			canvas.width = crop.width;
			canvas.height = crop.height;
			const ctx = canvas.getContext("2d");
			if (!ctx) throw new Error("Could not draw the image.");
			const px = scaleBox(m.box, k);
			if (kind === "frame") {
				const out = {
					width: Math.ceil(px.width),
					height: Math.ceil(px.height)
				};
				composeFrame(ctx, shot, crop, await svgImage(maskSvg(m.parts, m.view, out)), px);
			} else composeScreen(ctx, shot, crop, px, scaleRadius(m.radius, k));
			return await toPng(canvas);
		} finally {
			shot.close();
		}
	}
	function downloadBlob(blob, name, container) {
		const url = URL.createObjectURL(blob);
		const a = document.createElement("a");
		a.href = url;
		a.download = name;
		a.hidden = true;
		container.appendChild(a);
		try {
			a.click();
		} finally {
			a.remove();
			setTimeout(() => URL.revokeObjectURL(url), 2e3);
		}
	}
	// src/overlay/shooter.ts
	var OFF_SCREEN = "Part of the device was off screen; turn on High resolution.";
	function offScreen(b, v) {
		const e = .5;
		return b.x < -.5 || b.y < -.5 || b.x + b.width > v.width + e || b.y + b.height > v.height + e;
	}
	var errorText = (e) => e instanceof Error && e.message ? e.message : "Could not take the screenshot.";
	function createShooter(d) {
		let busy = false;
		return async (choice, hiRes) => {
			if (busy) return;
			const write = choice === "copy" ? d.clipboard() : null;
			if (choice === "copy" && !write) {
				d.toast("The clipboard is not available on this page.");
				return;
			}
			busy = true;
			const { deviceId, host } = d.current();
			const name = shotFileName(deviceId, host, d.now?.() ?? /* @__PURE__ */ new Date());
			let clipped = false;
			const blob = takeShot(choice === "screen" ? "screen" : "frame", {
				prepare: (k) => {
					const restoreUi = hideForShot(d.stage.el, d.hide, k);
					let scaled = false;
					const restore = () => {
						try {
							if (scaled) {
								d.stage.forceScale(null);
								d.rerender();
							}
						} finally {
							restoreUi();
						}
					};
					try {
						if (hiRes) {
							scaled = true;
							d.stage.forceScale(shotScale(d.stage.scale(), d.stage.bodySize(), d.viewport()));
							d.rerender();
						}
					} catch (e) {
						restore();
						throw e;
					}
					return restore;
				},
				frames: d.frames,
				measure: (k) => {
					const p = d.stage.shotParts();
					const r = (k === "frame" ? p.device : p.screen).getBoundingClientRect();
					const box = {
						x: r.left,
						y: r.top,
						width: r.width,
						height: r.height
					};
					const viewport = d.viewport();
					clipped = offScreen(box, viewport);
					return {
						box,
						radius: scaleRadius(p.radius, d.stage.scale()),
						parts: p.svgs,
						view: p.view,
						viewport,
						dpr: window.devicePixelRatio || 1
					};
				},
				capture: async () => {
					const r = await d.capture();
					if (!r?.ok) throw new Error(r?.error || "Could not capture the tab.");
					return r.dataUrl;
				},
				render: d.render
			});
			let failure = null;
			blob.catch((e) => failure = e);
			try {
				const pending = write ? write(blob) : null;
				let done;
				if (pending) {
					await pending;
					done = "Copied";
				} else {
					d.download(await blob, name);
					done = "Screenshot saved";
				}
				d.toast(clipped ? `${done}. ${OFF_SCREEN}` : done);
			} catch (e) {
				d.toast(errorText(failure ?? e));
			} finally {
				busy = false;
			}
		};
	}
	var CHROME = "140.0.0.0";
	var iphoneUa = (os, version) => `Mozilla/5.0 (iPhone; CPU iPhone OS ${os} like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/${version} Mobile/15E148 Safari/604.1`;
	var IOS_27 = iphoneUa("18_7", "27.2");
	iphoneUa("18_7", "18.7");
	iphoneUa("16_7", "16.7");
	var USER_AGENTS = {
		ios: IOS_27,
		ipados: "Mozilla/5.0 (iPad; CPU OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.2 Mobile/15E148 Safari/604.1",
		android: `Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/${CHROME} Mobile Safari/537.36`,
		macos: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.2 Safari/605.1.15",
		windows: `Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/${CHROME} Safari/537.36`,
		wearos: `Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/${CHROME} Mobile Safari/537.36`,
		watchos: IOS_27
	};
	function userAgentFor(platform) {
		return USER_AGENTS[platform];
	}
	// src/overlay/customDialog.ts
	var CATEGORIES = [
		["phone", "Phone"],
		["tablet", "Tablet"],
		["desktop", "Desktop"],
		["watch", "Watch"]
	];
	var PLATFORMS = [
		["android", "Android"],
		["ios", "iPhone (iOS)"],
		["ipados", "iPad (iPadOS)"],
		["macos", "Mac (macOS)"],
		["windows", "Windows"],
		["wearos", "Wear OS"],
		["watchos", "watchOS"]
	];
	var NUMERIC = /* @__PURE__ */ new Set([
		"width",
		"height",
		"pixelRatio"
	]);
	var LABELS = {
		name: "Name",
		width: "Width",
		height: "Height",
		pixelRatio: "Pixel ratio",
		category: "Category",
		platform: "Platform",
		userAgent: "User-Agent"
	};
	function readForm(form) {
		const out = {};
		for (const [k, v] of new FormData(form).entries()) {
			if (typeof v !== "string") continue;
			out[k] = NUMERIC.has(k) ? v.trim() === "" ? NaN : Number(v) : v;
		}
		return out;
	}
	function openCustomDialog(root, existing, settings) {
		return new Promise((resolve) => {
			const prevFocus = root.activeElement ?? document.activeElement;
			const d = existing ?? {
				name: "",
				width: 390,
				height: 844,
				pixelRatio: 3,
				category: "phone",
				platform: "android",
				userAgent: userAgentFor("android")
			};
			const errorEls = /* @__PURE__ */ new Map();
			const controls = /* @__PURE__ */ new Map();
			const baseDescribedBy = /* @__PURE__ */ new Map();
			function field(name, label, control, hint) {
				const id = `ff-${name}`;
				control.id = id;
				control.setAttribute("name", name);
				const err = h("div", {
					class: "err",
					id: `${id}-err`,
					hidden: true
				});
				errorEls.set(name, err);
				controls.set(name, control);
				const kids = [h("label", {
					for: id,
					text: label
				}), control];
				if (hint) {
					kids.push(h("div", {
						class: "hint",
						id: `${id}-hint`,
						text: hint
					}));
					baseDescribedBy.set(name, `${id}-hint`);
				}
				kids.push(err);
				return h("div", { class: "field" }, kids);
			}
			const num = (v, step) => h("input", {
				type: "number",
				value: String(v),
				step,
				inputmode: "decimal"
			});
			const select = (opts, value) => {
				const s = h("select", {}, opts.map(([v, t]) => h("option", {
					value: v,
					text: t
				})));
				s.value = value;
				return s;
			};
			const name = h("input", {
				type: "text",
				value: d.name,
				maxlength: "60",
				autocomplete: "off"
			});
			const category = select(CATEGORIES, d.category);
			const platform = select(PLATFORMS, d.platform);
			const ua = h("textarea", {
				rows: "3",
				spellcheck: "false"
			});
			ua.value = d.userAgent;
			platform.addEventListener("change", () => {
				ua.value = userAgentFor(platform.value);
			});
			const general = h("div", {
				class: "err",
				role: "alert",
				hidden: true
			});
			const save = h("button", {
				type: "submit",
				class: "primary",
				text: "Save"
			});
			const cancel = h("button", {
				type: "button",
				"data-act": "cancel",
				text: "Cancel"
			});
			const form = h("form", { novalidate: true }, [
				h("h2", {
					id: "ff-title",
					text: existing ? "Edit custom device" : "Add custom device"
				}),
				field("name", "Name", name),
				h("div", { class: "row" }, [field("width", "Width (px)", num(d.width, "1")), field("height", "Height (px)", num(d.height, "1"))]),
				field("pixelRatio", "Pixel ratio", num(d.pixelRatio, "any"), "Shown for reference. Not emulated."),
				h("div", { class: "row" }, [field("category", "Category", category), field("platform", "Platform preset", platform)]),
				field("userAgent", "User-Agent", ua),
				general,
				h("div", { class: "actions" }, [cancel, save])
			]);
			for (const [n, c] of controls) {
				const base = baseDescribedBy.get(n);
				if (base) c.setAttribute("aria-describedby", base);
			}
			const native = typeof document.createElement("dialog").showModal === "function";
			const box = native ? h("dialog", {
				class: "dlg",
				"aria-labelledby": "ff-title"
			}, [form]) : h("div", {
				class: "dlg",
				role: "dialog",
				"aria-modal": "true",
				"aria-labelledby": "ff-title"
			}, [form]);
			const outer = native ? box : h("div", { class: "scrim" }, [box]);
			let finished = false;
			function finish(result) {
				if (finished) return;
				finished = true;
				outer.remove();
				if (prevFocus instanceof HTMLElement) prevFocus.focus();
				resolve(result);
			}
			function showErrors(errors) {
				for (const [n, el] of errorEls) {
					el.hidden = true;
					el.textContent = "";
					const c = controls.get(n);
					c.removeAttribute("aria-invalid");
					const base = baseDescribedBy.get(n);
					if (base) c.setAttribute("aria-describedby", base);
					else c.removeAttribute("aria-describedby");
				}
				general.hidden = true;
				general.textContent = "";
				let first = null;
				const rest = [];
				for (const e of errors) {
					const key = e.split(" ")[0];
					const el = errorEls.get(key);
					if (!el) {
						rest.push(e);
						continue;
					}
					const msg = `${LABELS[key] ?? key}${e.slice(key.length)}`;
					el.textContent = el.textContent ? `${el.textContent}. ${msg}` : msg;
					el.hidden = false;
					const c = controls.get(key);
					c.setAttribute("aria-invalid", "true");
					c.setAttribute("aria-describedby", [baseDescribedBy.get(key), el.id].filter(Boolean).join(" "));
					first ??= c;
				}
				if (rest.length > 0) {
					general.textContent = rest.join(". ");
					general.hidden = false;
				}
				first?.focus();
			}
			form.addEventListener("submit", (ev) => {
				ev.preventDefault();
				const input = { ...readForm(form) };
				if (existing) {
					input.id = existing.id;
					input.brand = existing.brand;
					input.frame = existing.frame;
					input.year = existing.year;
				}
				save.disabled = true;
				settings.saveCustomDevice(input).then((r) => {
					if (r.ok) finish(r.device);
					else showErrors(r.errors);
				}).catch(() => showErrors(["Could not save the device. Try again."])).finally(() => {
					save.disabled = false;
				});
			});
			cancel.addEventListener("click", () => finish(null));
			outer.addEventListener("keydown", (ev) => {
				const k = ev;
				if (k.key !== "Escape") return;
				k.stopPropagation();
				k.preventDefault();
				finish(null);
			});
			box.addEventListener("cancel", (ev) => {
				ev.preventDefault();
				finish(null);
			});
			root.append(outer);
			if (native) box.showModal();
			name.focus();
		});
	}
	// src/overlay/deviceFilter.ts
	var ORDER = [
		{
			key: "favourites",
			label: "Favourites"
		},
		{
			key: "recent",
			label: "Recent"
		},
		{
			key: "custom",
			label: "Custom"
		},
		{
			key: "android",
			label: "Android Phones"
		},
		{
			key: "ios",
			label: "iPhones"
		},
		{
			key: "tablet",
			label: "Tablets"
		},
		{
			key: "desktop",
			label: "Desktops"
		},
		{
			key: "watch",
			label: "Watches"
		}
	];
	function categoryKey(d) {
		if (d.category === "phone") return d.platform === "ios" ? "ios" : "android";
		if (d.category === "tablet") return "tablet";
		if (d.category === "desktop") return "desktop";
		return "watch";
	}
	function byYearThenName(a, b) {
		const ay = a.year ?? -Infinity;
		const by = b.year ?? -Infinity;
		if (ay !== by) return by > ay ? 1 : -1;
		return a.name.localeCompare(b.name, "en", { sensitivity: "base" });
	}
	function matches(d, q) {
		if ([
			d.name,
			d.brand,
			d.category,
			d.platform
		].some((s) => s.toLowerCase().includes(q))) return true;
		return /^\d+$/.test(q) && (d.width === Number(q) || d.height === Number(q));
	}
	function groupDevices(all, opts) {
		const q = opts.query.trim().toLowerCase();
		const pool = q ? all.filter((d) => matches(d, q)) : all;
		const buckets = new Map(ORDER.map((g) => [g.key, []]));
		if (!q) {
			const favs = new Set(opts.favourites);
			const recents = new Set(opts.recents);
			for (const d of pool) {
				if (favs.has(d.id)) buckets.get("favourites").push(d);
				if (recents.has(d.id)) buckets.get("recent").push(d);
			}
		}
		for (const d of pool) buckets.get(d.custom ? "custom" : categoryKey(d)).push(d);
		const recentRank = /* @__PURE__ */ new Map();
		opts.recents.forEach((id, i) => {
			if (!recentRank.has(id)) recentRank.set(id, i);
		});
		const byRecency = (a, b) => recentRank.get(a.id) - recentRank.get(b.id);
		return ORDER.map((g) => ({
			...g,
			devices: buckets.get(g.key).sort(g.key === "recent" ? byRecency : byYearThenName)
		})).filter((g) => g.devices.length > 0);
	}
	// src/overlay/panel.ts
	var SHAPE_BOX = 30;
	function shape(d) {
		const long = Math.max(d.width, d.height);
		const el = h("span", {
			class: "shape",
			"aria-hidden": "true"
		});
		el.style.setProperty("width", `${Math.max(6, Math.round(d.width / long * SHAPE_BOX))}px`);
		el.style.setProperty("height", `${Math.max(6, Math.round(d.height / long * SHAPE_BOX))}px`);
		return h("span", {
			class: "shape-box",
			"aria-hidden": "true"
		}, [el]);
	}
	function createPanel(deps) {
		const { settings, catalogue, dispatch, openCustom } = deps;
		const run = (work, failure) => {
			work.catch(() => deps.notify?.(failure));
		};
		let custom = [];
		let favourites = [];
		let recents = [];
		let loaded = false;
		let wasOpen = false;
		let current = null;
		let query = "";
		let confirming = null;
		const search = h("input", {
			type: "search",
			class: "search",
			placeholder: "Search devices",
			"aria-label": "Search devices",
			autocomplete: "off"
		});
		const addCard = h("button", {
			type: "button",
			class: "card add",
			onclick: () => run(add(), "Could not add the device.")
		}, [h("span", {
			class: "plus",
			"aria-hidden": "true",
			text: "+"
		}), h("span", {
			class: "name",
			text: "Add custom device"
		})]);
		const list = h("div", { class: "groups" });
		const el = h("div", {
			class: "panel",
			role: "dialog",
			"aria-label": "Devices",
			hidden: true
		}, [search, h("div", { class: "scroll" }, [h("div", { class: "grid" }, [addCard]), list])]);
		const all = () => {
			const ids = new Set(catalogue.map((d) => d.id));
			return [...catalogue, ...custom.filter((d) => !ids.has(d.id))];
		};
		async function load() {
			[custom, favourites, recents] = await Promise.all([
				settings.getCustomDevices(),
				settings.getFavourites(),
				settings.getRecents()
			]);
			loaded = true;
		}
		function select(d) {
			dispatch({
				type: "set-device",
				device: d
			});
			settings.pushRecent(d.id).then((r) => recents = r).catch(() => void 0);
		}
		async function add() {
			const saved = await openCustom(null);
			if (!saved) return;
			await load();
			render();
			select(saved);
		}
		async function edit(d) {
			const saved = await openCustom(d);
			if (!saved) return;
			await load();
			render();
			if (current?.device.id === saved.id) dispatch({
				type: "set-device",
				device: saved
			});
		}
		async function remove(d) {
			confirming = null;
			await settings.deleteCustomDevice(d.id);
			await load();
			render();
			if (current?.device.id === d.id) {
				const fallback = catalogue.find((x) => x.category === "phone") ?? catalogue[0];
				if (fallback) dispatch({
					type: "set-device",
					device: fallback
				});
			}
		}
		async function star(d) {
			favourites = await settings.toggleFavourite(d.id);
			render();
			[...el.querySelectorAll("button.star")].find((b) => b.dataset.device === d.id)?.focus();
		}
		function cell(d) {
			const isFav = favourites.includes(d.id);
			const card = h("button", {
				type: "button",
				class: "card",
				"data-device": d.id,
				"aria-current": current?.device.id === d.id ? "true" : null,
				onclick: () => select(d)
			}, [
				shape(d),
				h("span", {
					class: "name",
					text: d.name
				}),
				h("span", {
					class: "size",
					text: `${d.width} × ${d.height}`
				})
			]);
			const tools = [h("button", {
				type: "button",
				class: isFav ? "star on" : "star",
				"data-device": d.id,
				"aria-pressed": String(isFav),
				"aria-label": isFav ? `Remove ${d.name} from favourites` : `Add ${d.name} to favourites`,
				title: isFav ? "Remove from favourites" : "Add to favourites",
				text: isFav ? "★" : "☆",
				onclick: () => run(star(d), "Could not update favourites.")
			})];
			if (d.custom) tools.push(h("button", {
				type: "button",
				class: "edit",
				"aria-label": `Edit ${d.name}`,
				text: "Edit",
				onclick: () => run(edit(d), "Could not edit the device.")
			}), h("button", {
				type: "button",
				class: "delete",
				"aria-label": `Delete ${d.name}`,
				text: "Delete",
				onclick: () => {
					confirming = d.id;
					render();
					el.querySelector("button.keep")?.focus();
				}
			}));
			const kids = [card, h("span", { class: "tools-row" }, tools)];
			if (confirming === d.id) kids.push(h("div", {
				class: "confirm",
				role: "alert"
			}, [
				h("span", { text: `Delete ${d.name}?` }),
				h("button", {
					type: "button",
					class: "confirm-delete",
					"aria-label": `Confirm delete ${d.name}`,
					text: "Delete",
					onclick: () => run(remove(d), "Could not delete the device.")
				}),
				h("button", {
					type: "button",
					class: "keep",
					"aria-label": `Keep ${d.name}`,
					text: "Keep",
					onclick: () => {
						confirming = null;
						render();
					}
				})
			]));
			return h("div", { class: "cell" }, kids);
		}
		function render() {
			const groups = groupDevices(all(), {
				query,
				favourites,
				recents
			});
			const kids = groups.map((g) => h("section", {
				class: "group",
				"data-group": g.key
			}, [h("h3", { text: g.label }), h("div", { class: "grid" }, g.devices.map(cell))]));
			if (groups.length === 0) kids.push(h("p", {
				class: "empty",
				text: "No devices match your search."
			}));
			list.replaceChildren(...kids);
		}
		search.addEventListener("input", () => {
			query = search.value;
			render();
		});
		return {
			el,
			async update(s) {
				const prevId = current?.device.id;
				current = s;
				el.hidden = !s.panelOpen;
				const opened = s.panelOpen && !wasOpen;
				wasOpen = s.panelOpen;
				const needsLoad = !loaded || opened;
				if (needsLoad) {
					confirming = null;
					await load().catch(() => void 0);
				}
				if (needsLoad || prevId !== s.device.id) render();
				if (opened) search.focus();
			}
		};
	}
	// src/overlay/frameFocus.ts
	function watchFrameFocus(win, host, root, onFrameFocus) {
		let timer = 0;
		const onBlur = () => {
			win.clearTimeout(timer);
			timer = win.setTimeout(() => {
				if (win.document.activeElement === host && root.activeElement instanceof HTMLIFrameElement) onFrameFocus();
			}, 0);
		};
		win.addEventListener("blur", onBlur);
		return () => {
			win.clearTimeout(timer);
			win.removeEventListener("blur", onBlur);
		};
	}
	// src/overlay/index.ts
	var TOOLBAR_SPACE = 80;
	async function main() {
		if (window.__framefitOverlay) return;
		window.__framefitOverlay = true;
		if (window !== window.top) return;
		const hello = await safeSend({ type: "sim/hello" });
		if (!hello?.device) {
			window.__framefitOverlay = false;
			return;
		}
		try {
			window.stop();
		} catch {}
		const settings = createSettings(chromeLocalStore);
		const prefs = await settings.getPrefs().catch(() => null);
		if (!prefs) {
			window.__framefitOverlay = false;
			return;
		}
		let state = initialState(hello.device, location.href, prefs, window.matchMedia("(prefers-color-scheme: dark)").matches);
		const apply = (a) => {
			const prev = state;
			state = reduce(state, a);
			render();
			if (state.zoom !== prev.zoom || state.orientation !== prev.orientation) settings.setPrefs({
				zoom: state.zoom,
				orientation: state.orientation
			}).catch(() => void 0);
			if (state.scheme !== prev.scheme) settings.setPrefs({ scheme: state.scheme }).catch(() => void 0);
			if (state.frameless !== prev.frameless) settings.setPrefs({ frameless: state.frameless }).catch(() => void 0);
		};
		const dispatch = (a) => {
			if (a.type !== "set-device") {
				apply(a);
				return;
			}
			safeSend({
				type: "sim/apply-device",
				device: a.device
			}).then((r) => {
				if (r?.ok) apply(a);
				else toast(r?.error || "Could not switch device.");
			});
		};
		const close = createCloser(location);
		const onClose = () => {
			close(state.url);
		};
		const swControlled = () => {
			try {
				return Boolean(navigator.serviceWorker?.controller);
			} catch {
				return false;
			}
		};
		const requestBypass = () => {
			safeSend({ type: "sim/request-bypass" }).then((r) => {
				if (r?.asked) toast("Allow it in the FrameFit tab that just opened.", 6e3);
				else if (!r?.ok) toast("Could not turn it on in this tab.");
			});
		};
		const stage = createStage(dispatch, (action) => void safeSend({
			type: "sim/go",
			action
		}), onClose, {
			request: requestBypass,
			controlled: swControlled
		});
		const navBar = createNavBar(dispatch, (action) => void safeSend({
			type: "sim/go",
			action
		}));
		const toolbar = createToolbar(dispatch, onClose, (choice, hiRes) => shoot(choice, hiRes), () => void safeSend({
			type: "sim/open-tab",
			url: state.url
		}));
		const catalogue = validateCatalogue(devices_default).devices;
		const panel = createPanel({
			settings,
			catalogue,
			dispatch,
			openCustom: (existing) => openCustomDialog(root, existing, settings),
			notify: (text) => toast(text)
		});
		function render() {
			const nav = needsNavBar(state.device) ? 56 : 0;
			stage.el.style.paddingTop = nav ? `${nav}px` : "";
			const available = {
				width: window.innerWidth - TOOLBAR_SPACE,
				height: window.innerHeight - nav
			};
			navBar.update(state);
			stage.update(state, available);
			toolbar.update(state);
			panel.update(state).catch(() => toast("Could not load your devices."));
		}
		const host = h("div", { id: "framefit-host" });
		host.style.cssText = "position:fixed;inset:0;z-index:2147483647;";
		const root = host.attachShadow({ mode: "closed" });
		root.adoptedStyleSheets = [sheet(CSS)];
		const toastEl = h("div", {
			class: "toast",
			role: "status"
		});
		let toastTimer = 0;
		const toast = (text, ms = 3200) => {
			toastEl.textContent = text;
			toastEl.classList.add("show");
			window.clearTimeout(toastTimer);
			toastTimer = window.setTimeout(() => toastEl.classList.remove("show"), ms);
		};
		const swNotice = h("div", {
			class: "sw-notice",
			role: "status",
			hidden: true
		}, [
			h("p", { text: "This site’s service worker is answering its requests, so the page may load as desktop or not at all." }),
			h("button", {
				type: "button",
				class: "go",
				onclick: () => {
					swNotice.hidden = true;
					requestBypass();
				}
			}, [document.createTextNode("Fix")]),
			h("button", {
				type: "button",
				class: "x",
				"aria-label": "Dismiss",
				onclick: () => {
					swNotice.hidden = true;
				}
			}, [document.createTextNode("✕")])
		]);
		swNotice.hidden = !swControlled();
		root.append(stage.el, navBar.el, toolbar.el, panel.el, toastEl, swNotice);
		const shooter = createShooter({
			stage,
			hide: [
				navBar.el,
				toolbar.el,
				panel.el,
				toastEl
			],
			rerender: render,
			current: () => ({
				deviceId: state.device.id,
				host: state.host
			}),
			toast,
			capture: () => safeSend({ type: "sim/capture" }),
			viewport: () => ({
				width: window.innerWidth,
				height: window.innerHeight
			}),
			frames: () => nextFrames(2),
			render: renderShot,
			download: (blob, name) => downloadBlob(blob, name, root),
			clipboard: () => typeof ClipboardItem === "undefined" || !navigator.clipboard?.write ? null : (png) => navigator.clipboard.write([new ClipboardItem({ "image/png": png })])
		});
		function shoot(choice, hiRes) {
			if (state.popover === "shot") dispatch({
				type: "toggle-popover",
				popover: "shot"
			});
			shooter(choice, hiRes);
		}
		window.addEventListener("resize", render);
		root.addEventListener("pointerdown", (e) => {
			for (const a of outsideClick(state, e.composedPath(), {
				panel: panel.el,
				toolbar: toolbar.el
			})) dispatch(a);
		});
		watchFrameFocus(window, host, root, () => {
			if (state.panelOpen) dispatch({ type: "close-panel" });
			if (state.popover !== "none") dispatch({
				type: "toggle-popover",
				popover: state.popover
			});
		});
		window.addEventListener("keydown", overlayKeyHandler({
			escape: () => {
				if (state.panelOpen) dispatch({ type: "close-panel" });
				else if (state.popover !== "none") dispatch({
					type: "toggle-popover",
					popover: state.popover
				});
			},
			rotate: () => dispatch({ type: "rotate" }),
			close: onClose
		}));
		window.addEventListener("pageshow", (e) => void recheckOnRestore(e, () => location.reload()));
		try {
			chrome.runtime.onMessage.addListener((msg) => {
				if (msg?.type === "sim/notice") {
					if (typeof msg.text === "string") toast(msg.text, 9e3);
					return;
				}
				if (msg?.type === "sim/command") {
					if (msg.command === "rotate") dispatch({ type: "rotate" });
					else if (msg.command === "exit") onClose();
					return;
				}
				if (msg?.type === "frame/scrolled") {
					dispatch({ type: msg.dir === "down" && !msg.atTop ? "bars-collapse" : "bars-expand" });
					return;
				}
				if (msg?.type === "frame/viewport") {
					dispatch({
						type: "page-viewport",
						width: typeof msg.width === "number" ? msg.width : null
					});
					return;
				}
				if (msg?.type === "frame/theme") {
					if (typeof msg.color === "string" && (msg.source === "meta" || msg.source === "background")) dispatch({
						type: "page-theme",
						color: msg.color,
						source: msg.source
					});
					return;
				}
				if (msg?.type !== "frame/navigated" || !msg.top) return;
				stage.pageArrived();
				dispatch({
					type: "frame-navigated",
					url: msg.url
				});
				if (msg.title) document.title = msg.title;
			});
		} catch {}
		const takeOver = () => {
			const title = document.title;
			const icons = [...document.querySelectorAll("link[rel~=\"icon\" i]")].map((l) => l.cloneNode(false));
			const head = document.createElement("head");
			head.append(...icons);
			document.documentElement.replaceChildren(head, document.createElement("body"));
			document.title = title;
			document.documentElement.style.setProperty("visibility", "visible", "important");
			document.documentElement.style.setProperty("overflow", "hidden", "important");
			document.documentElement.style.setProperty("background", STAGE_BG, "important");
			document.body.style.setProperty("margin", "0", "important");
			document.body.appendChild(host);
			render();
		};
		stopThenTakeOver(window, document, takeOver);
	}
	main();
})();
