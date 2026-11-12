# FrameFit permissions

Each item below is declared in `manifest.json`.

## Permissions

- `declarativeNetRequest`: sets the device's User-Agent and client hint headers and removes framing restrictions, using session rules that each apply to one tab only.
- `storage`: keeps custom devices, favourites, recent devices and preferences in `chrome.storage.local`, and the list of simulated tabs in `chrome.storage.session`.
- `debugger` (optional, not granted at install): asked for only when you choose it. When a simulated tab's page is answered by the site's own service worker, the overlay says so and offers "Fix" (or "Load without the service worker" if the page did not load); that opens FrameFit's consent page, where Allow shows Chrome's permission prompt. Once granted, when you turn the device view on for a page that a service worker answers (or click Fix), FrameFit tells that tab to skip the site's service worker; pages without one never get the debugger (the same setting as DevTools' "Bypass for network"). Without it, a site with a service worker answers the tab's requests itself, outside the tab's header rules, and may be blocked from showing in the device or send its desktop version. It sends only `Network.enable` and `Network.setBypassServiceWorker`, to that one tab, reads no page content or network traffic through it, and detaches when the device view or the tab is closed. Chrome shows its "FrameFit started debugging this browser" bar meanwhile; cancelling it turns the bypass off and the overlay says so. You can remove the permission on chrome://extensions.
- `scripting`: injects the overlay (device frame and toolbar) into a tab when you turn the device view on for it, and registers the two content scripts below while the device view is on in at least one tab.

## Host permission

- `<all_urls>`: lets FrameFit show whichever site you open in the device view, which includes changing that tab's request and response headers. It also allows `chrome.tabs.captureVisibleTab`, which screenshots use (see below).

## Screenshots

The Screenshot menu on the overlay's toolbar captures the current tab with `chrome.tabs.captureVisibleTab`, only when you click one of its options. The service worker captures only a tab that has the device view on, only at the request of that tab's own overlay, and only while that tab is the active tab of its window, so another tab is never captured. The image is cropped to the device in the page, then saved through the browser's normal download (no `downloads` permission) or written to the clipboard. It is never sent anywhere.

## Content scripts

No content scripts are declared in `manifest.json`. While the device view is on in at least one tab, the service worker registers two content scripts with `chrome.scripting.registerContentScripts` for `http://*/*` and `https://*/*` with `allFrames`, covered by the host permission above. When the device view is turned off in the last tab (or that tab is closed), it unregisters them. The registrations do not persist across browser sessions. While they are registered, they are injected into every http(s) frame in every tab, not only the simulated one, which is why each script checks first whether it is in a simulated frame. Once no tab has the device view on, new frames no longer get them. Frames that already have them keep them until they navigate, and there they do nothing, because they are not in a simulated frame.

- `main-world.js` runs in the page's own context at `document_start`. It changes navigator values (User-Agent, platform, vendor, touch points, `userAgentData`, `appVersion`) and a few media queries, keeps the device config in the simulated frame's `window.name` while giving the page its own `window.name` value, and on touch devices stops the mouse's own pointer events so pages see touch pointers only, only in a frame whose name carries a FrameFit device config, or a same-origin frame nested inside one. In any other frame it does nothing.
- `frame.js` runs in the extension's isolated context. In a top-level page, and in a frame directly inside one that does not carry a FrameFit device config, it does nothing and sends no message. The simulated frame (the one FrameFit creates, which carries the config) asks the extension whether its tab has the device view on; only if it does, the frame reports its URL and title to the extension when it navigates, and it answers child frames that ask it. A frame nested deeper than that does not message the extension. It asks its parent frame, and only then adds mouse-to-touch emulation for touch devices and hides scrollbars.

## Framing restrictions and Content-Security-Policy

These headers are changed only in tabs where the user has turned the device view on, and are restored when it is closed. Other tabs are not touched. The rules are session rules that each apply to one tab: they are removed when the device view or the tab is closed and do not survive a browser restart. When the extension's service worker starts, it removes any FrameFit session rule that does not belong to a tab it is tracking.

- Top-level page of a simulated tab: `X-Frame-Options` is removed, and the page's own Content-Security-Policy is replaced with a stricter one, `script-src 'none'; object-src 'none'`. The original page's scripts are therefore blocked from loading underneath the simulator, and the overlay stops any remaining loads when it takes over the page. FrameFit's overlay, which is injected by the extension, is not affected.
- Framed pages inside the simulator: `X-Frame-Options` and the whole Content-Security-Policy header are removed, so those pages run without the protections their policy provides.

## Known limits

- Service workers are bypassed in the simulated tab only once you grant the optional `debugger` permission (above). Until then, or if the bypass cannot be turned on (another extension holds the tab) or is cancelled from Chrome's debugging bar, a site with a service worker may answer the tab's requests itself, outside the header rules: the page may then not display in the device view, and the original page may keep running underneath. Closing and reopening the device view, or the overlay's Fix button, turns the bypass on again.
