(function() {
	// src/background/swBypass.ts
	var DEBUGGER_PERMISSION = { permissions: ["debugger"] };
	function consentTabId(search) {
		const raw = new URLSearchParams(search).get("tab");
		if (raw === null || !/^\d{1,10}$/.test(raw)) return null;
		const n = Number(raw);
		return Number.isSafeInteger(n) ? n : null;
	}
	// src/consent/consent.ts
	var tabId = consentTabId(location.search);
	var status = document.getElementById("status");
	var say = (text) => {
		if (status) status.textContent = text;
	};
	var answer = (type) => {
		if (tabId === null) {
			window.close();
			return;
		}
		chrome.runtime.sendMessage({
			type,
			tabId
		}).catch(() => void 0);
	};
	document.getElementById("allow")?.addEventListener("click", () => {
		chrome.permissions.request(DEBUGGER_PERMISSION).then((granted) => {
			if (granted) {
				say("Allowed. Reloading the device view…");
				answer("consent/granted");
			} else say("Not allowed. The device view stays as it is.");
		}, () => say("Chrome did not allow the request. Try again from the device view."));
	});
	document.getElementById("decline")?.addEventListener("click", () => answer("consent/declined"));
	if (tabId === null) say("This page was opened without a device view to return to. You can close it.");
})();
