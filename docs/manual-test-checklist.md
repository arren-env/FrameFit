# FrameFit manual test checklist

Run this in Google Chrome 111 or later, with `dist/` loaded as an unpacked extension (see README.md). The automated spike runs so far used Microsoft Edge, headless (see spike-findings.md). Google Chrome itself has not been checked.

Fill in the Result column (Pass / Fail plus a note). Nothing in this file has been run by its author.

Run by: ____________  Chrome version: ____________  Date: ____________

To switch FrameFit on for a tab, click its toolbar icon. To switch it off, use the Close button at the top of the overlay's right-hand toolbar, or click the icon again.

## 1. Sites

| # | Step | Expected result | Result |
|---|------|-----------------|--------|
| 1 | Open a static site (for example https://example.com). Click the FrameFit icon. | The tab reloads and shows a dark stage with a device frame. The page renders inside the frame at the device's width. The tab's address stays on the site's own URL. | |
| 2 | Open a React single-page app (for example https://react.dev). Click the icon, then follow in-app links. | The app renders in the frame. In-app navigation keeps the device view on, and the tab title follows the page. | |
| 3 | Run a local dev server (for example `http://localhost:5173`). Click the icon. | The dev server's page renders in the frame. | |
| 4 | Open a site that sends `X-Frame-Options: DENY`. Click the icon. | The page loads inside the frame. | |
| 5 | Open a site that sends a CSP with `frame-ancestors`. Click the icon. | The page loads inside the frame. | |
| 6 | Open a site with a login. Sign in in a normal tab, then click the icon in that tab. Then sign out and sign in again inside the frame, and reload. | The framed page shows you signed in. Signing in inside the frame works, and the session survives a reload. | |
| 7 | Open `chrome://extensions`. Click the icon. Repeat on the Chrome Web Store. | Nothing happens, and no error appears in the FrameFit service worker console. | |
| 8 | Open a site that detects framing in script and refuses to run. | Note what you see. A blank or broken page is a known limit (listed in listing.md), not a failure. | |

## 2. User-Agent and tabs

| # | Step | Expected result | Result |
|---|------|-----------------|--------|
| 9 | Simulate two tabs at once with different devices (for example an iPhone and a Pixel). In each tab open DevTools, Network panel, select the frame's document request and read Request Headers. | Each frame's `User-Agent` is the one for that tab's device. They do not mix. | |
| 10 | In a simulated tab, open the DevTools Console, switch the context to the framed page, and run `navigator.userAgent`, `innerWidth` and `devicePixelRatio`. | The device's User-Agent, and the device's width in CSS pixels. `devicePixelRatio` equals the value in a normal tab (it is not emulated). | |

## 3. Service worker and extension lifecycle

| # | Step | Expected result | Result |
|---|------|-----------------|--------|
| 11 | Simulate a tab. Open `chrome://serviceworker-internals`, stop FrameFit's worker, then navigate inside the frame to another page. | The device view stays on, and the new page loads with the device's User-Agent. | |
| 12 | Simulate a tab. In another tab, open `chrome://extensions` and reload FrameFit. Return to the simulated tab and click Close. | The tab returns to the plain page with no error. If the overlay cannot reach the extension, Close falls back to reloading the tab. | |

## 4. Controls

| # | Step | Expected result | Result |
|---|------|-----------------|--------|
| 13 | Open the Devices panel and pick another device. | The frame redraws at the new size, and the page reloads with the new User-Agent. The current device is marked in the panel. | |
| 14 | Pick a rotatable device (a phone or tablet) first. Click Rotate. Click it again. | Width and height swap, then swap back. | |
| 15 | Open Zoom and choose 50%, then 150%, then Fit. | The device scales to each level. Fit scales it to the window. | |
| 16 | On a page with a horizontally scrolling carousel, drag with the mouse. | The carousel scrolls as it would with a finger. | |
| 17 | Create a custom device. Edit it. Reload the tab and open the Devices panel. Delete the device and reload again. | The device appears under Custom after creating, and edits show. It is still there after a reload. After deleting it is gone, also after the next reload. | |
| 18 | Use the keyboard only: Tab to each toolbar button and press Enter or Space. Open the Devices panel, move through its controls, activate a device, and press Escape. | Every toolbar button and panel control can be reached and used, and focus is visible. Escape closes an open panel or popover. | |
| 19 | Click inside the simulated page, then press Escape, Alt+R and Alt+X. Then click the overlay (the toolbar or stage, not the page) and press Escape again. | Alt+R rotates and Alt+X closes the device view even while the page is focused (they are extension commands; Chrome may ask you to confirm them). Escape closes an open panel or popover only when focus is on the overlay. | |

## 5. Security check

| # | Step | Expected result | Result |
|---|------|-----------------|--------|
| 20 | With a simulated tab open, open a site that sends `X-Frame-Options` or a CSP header in a separate normal tab. Open DevTools, Network, select the document request, read Response Headers. | The `X-Frame-Options` or `Content-Security-Policy` header is still present. | |
| 21 | In the same normal tab, read the Request Headers of that request. | `User-Agent` is the desktop Chrome User-Agent, not the simulated device's. | |
| 22 | Close every simulated tab with the Close button. Open `chrome://extensions`, click the "service worker" link under FrameFit, and in that console run `await chrome.declarativeNetRequest.getSessionRules()`. | It returns `[]`. | |
| 23 | Simulate a tab, then close the browser tab itself (not with Close). Run the same command in the worker console. | It returns `[]`. | |

## 6. Frame navigation and permissions

| # | Step | Expected result | Result |
|---|------|-----------------|--------|
| 24 | Open a Next.js App Router site (for example https://nextjs.org). Click the icon. Then click Close. | The overlay appears and the site renders in the frame. Close returns the tab to the plain page. | |
| 25 | In a simulated tab, follow a link inside the frame to a site on another origin. Then reload the frame (the reload button in the browser bar) and, on that page, run `navigator.mediaDevices.getUserMedia({ video: true })` in the framed page's console, or use a page that asks for the camera. | No camera access is delegated: the call is rejected and no camera prompt appears. | |
| 26 | In a simulated tab, navigate inside the frame to another page (follow a link). Click Close. Repeat, but switch off with the toolbar icon instead. | Each time the tab lands on the URL the frame was showing, not the page where the device view was turned on. | |

## 7. Hardening checks

| # | Step | Expected result | Result |
|---|------|-----------------|--------|
| 27 | Install FrameFit fresh (no debugger warning at install). Open https://github.com in a normal tab and let it load fully. Navigate away, then open https://github.com again (the site's service worker is now installed). Click the FrameFit icon on this second visit. | A notice above the device says the site's service worker is answering its requests, with Fix. Click Fix: a FrameFit tab opens. Click Allow and accept Chrome's prompt. The tab closes, the device view reloads, Chrome shows "FrameFit started debugging this browser", and the page renders with the device's User-Agent. | |
| 27-no | Repeat step 27 but click Not now on the FrameFit tab. | The tab closes and the device view is unchanged. | |
| 27a | With the device view from step 27 still on, click Cancel on Chrome's debugging bar. | The overlay shows a notice that the site's service worker is active again. Close and reopen the device view (or click Fix): the bar comes back and the page renders, with no new prompt. | |
| 27b | Turn the device view on, then close it. | Chrome's debugging bar goes away. | |
| 27c | In a simulated tab, click a link with `target="_blank"`, then Ctrl-click (Cmd-click on macOS) the same link. | The plain click opens the page inside the device. The modified click opens a normal tab. | |
| 27d | In a simulated phone, open a dropdown menu built on Radix UI or Headless UI (for example the docs search or theme menu on https://ui.shadcn.com). | The menu opens with one click and stays open. | |
| 27e | On an iPhone, open a page that has no viewport meta (for example http://info.cern.ch). | The page is laid out at 980px and zoomed out to fit the screen, as Safari shows it; the status bar and Safari bar stay in place. A page with `width=device-width` fills the screen at the device's width. | |
| 27f | In the framed page's console run `window.name = 'x'`, then follow a link to another site. | The next page still has the device's User-Agent (`navigator.userAgent`), the browser bar shows its address, and `window.name` there reads `x`. | |
| 28 | Turn the device view on in one tab. In the FrameFit service worker console run `await chrome.scripting.getRegisteredContentScripts()`. Turn the device view off with Close and run it again. | Two scripts (`framefit-main`, `framefit-frame`) while the view is on; `[]` after it is turned off in the last tab. | |
| 29 | In a simulated tab, switch the DevTools Console context to the framed page and run `top.dispatchEvent(new KeyboardEvent('keydown', { key: 'x', code: 'KeyX', altKey: true }))`. | Nothing happens: the device view stays open. | |

## 8. Screenshots

| # | Step | Expected result | Result |
|---|------|-----------------|--------|
| 30 | On an iPhone in portrait, open Screenshot and choose Device with frame (PNG). Open the downloaded file. | A PNG named `framefit-<device-id>-<host>-<yyyymmdd-hhmmss>.png`. It shows the drawn phone with the page, status bar and Safari bar. Outside the phone outline it is transparent: no grey stage, no shadow, no toolbar, panel or toast. The toolbar comes back after the capture. | |
| 31 | Rotate an Android phone to landscape and choose Screen only (PNG). | Only the screen, with its corners transparent. The punch-hole camera is not drawn. | |
| 32 | Choose Copy to clipboard, then paste into an image editor or a document. | The toast says "Copied", and the pasted image matches choice 30. | |
| 33 | Set Zoom to 50%. Take a frame screenshot with High resolution on, then with it off. | With it on, the image is at 100% (or the largest size that fits the window) and the zoom returns to 50% afterwards. With it off, the image is at 50%. | |
| 34 | Pick a laptop or monitor larger than the window and take a frame screenshot. | The whole device is in the image, at the largest scale that fits the window. | |
| 35 | Start a screenshot and quickly switch to another tab. | No image of the other tab is saved. A toast explains the capture failed, or the screenshot is of the simulated tab. | |

## 9. Android toolbar

| # | Step | Expected result | Result |
|---|------|-----------------|--------|
| 36 | On an Android phone in portrait, scroll a long page down, then up, then back to the top. Repeat in landscape. | Scrolling down slides the Chrome toolbar up out of view over about 200 ms; the status bar stays. The page gets taller by the toolbar height (a resize event fires). Scrolling up or reaching the top slides it back. With reduced motion on, it switches without sliding. | |
| 37 | On an Android phone in portrait, scroll a long page all the way to the bottom and wait. Then scroll up a little (more than a finger's nudge). | At the bottom the toolbar slides away once and stays away: it does not flicker back. Scrolling up from the bottom brings it back. | |

## 10. Screenshot extras

| # | Step | Expected result | Result |
|---|------|-----------------|--------|
| 38 | Open the Devices panel, then open the Screenshot menu and take a frame screenshot. Repeat right after a toast is showing (for example just after the previous screenshot). | The panel closes when the menu opens. The image has no panel, menu, toolbar or toast in it, and the toolbar comes back afterwards. | |
| 39 | Set Zoom to 150% so the device overflows the window. Turn High resolution off and take a frame screenshot. | The toast says "Screenshot saved. Part of the device was off screen; turn on High resolution." | |
| 40 | Take a frame screenshot. In the DevTools console of the top page run `document.querySelectorAll('a[download]').length`. | 0: the download link never appears in the page's own DOM. | |
