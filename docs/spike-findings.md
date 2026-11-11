# Spike findings

Automated run: Microsoft Edge 157 (Chromium), headless, temporary profile, 2026-11-10.
Not yet run in Google Chrome: Chrome 157 ignored the `--load-extension` command-line switch, so Chrome needs a manual "Load unpacked" run by the owner.

| # | Question | Result |
|---|----------|--------|
| 1 | Does each test site load in the frame? | **Edge: yes** for example.com, react.dev, github.com (which blocks framing without the rules), httpbin.org. Localhost and Wikipedia not run. |
| 2 | Does a login persist inside the frame? | Not tested (needs the owner's account). |
| 3 | Does any site navigate the tab out of the simulator? | None of the four tested. Small sample. |
| 4 | Do tab-scoped session rules apply to the framed page? | **Yes.** GitHub failed to load before the rules were installed and loaded after. Survival across a service worker restart not tested. |
| 5 | Does a normal tab still receive original headers? | Not tested. |
| 6 | Can DNR set Sec-CH-UA-Mobile / Sec-CH-UA-Platform? | The rule was **accepted** without error. Whether the server receives the values is not verified. |
| 7 | MAIN-world script timing and config channel | Script ran with `readyState: loading` on every site. `window.name` carries the config **only when the iframe's `name` is set before the element is attached**; setting `name` on an existing iframe and then navigating gave an empty `window.name`. Whether it survives link clicks to another origin inside the frame is **not tested**. |
| 8 | Is `location.ancestorOrigins` a reliable in-simulator test? | Worked in both worlds on all tested sites. |
| 9 | Do synthetic touch events drive real sites? | Not tested. |
| 10 | Browser version tested | Edge 157.0.4341.42 |
| 11 | Does removing the whole CSP header break anything visible? | Not assessed visually (headless run). |

## Second spike: in-page engine (owner's decision after seeing the reference product keeps the site URL)

Automated run: Edge 157, headless, temporary profile, 2026-11-10. Sites: github.com, react.dev, en.wikipedia.org.

- Tab URL stays the site's own URL on all three. Overlay injected, iframe viewport 393 × 798.
- Framed page reports a mobile User-Agent and `innerWidth` 393 on all three; GitHub served its mobile layout.
- `document.cookie` is readable in the frame on all three (it was not in the extension-page engine), consistent with the frame now being same-site with the tab. A real login was not tested.
- Device panel opens and lists devices (screenshot checked).
- The owner separately confirmed the first spike in their own browser on bhavesh-prajapati.app (log pasted in the session).
- Not tested: device switching end to end, rotate, exit, touch drag, service worker restart, normal-tab headers, sites with strict Trusted Types, Google Chrome itself.

## Bugs found and fixed in the spike

- **Rule ids overflowed.** Tab ids are large (e.g. 859345353), so `tabId * 10 + n` exceeds the 32-bit rule id limit and `updateSessionRules` rejected every rule. No rules were installed, so nothing worked. Fixed by allocating a small id base per tab from a counter in `chrome.storage.session`.
- **Device config did not reach the page.** See row 7. Fixed by recreating the iframe with `name` set before attach.

## Plan corrections

- Task 4: `ruleIdsForTab(tabId) = tabId*10+n` is wrong. Rule ids must come from a per-tab base stored in `chrome.storage.session`; `buildRules` takes the ids as a parameter.
- Task 5: content scripts message the simulator page directly with `chrome.runtime.sendMessage` (confirmed); the page filters by `sender.tab.id`. No relay through the service worker.
- Task 8: the iframe is recreated (name set before attach) on each top-level navigation and device change, not re-pointed via `src`.
