# FrameFit store listing

## Name

FrameFit

## Short description

See any page on phone, tablet and desktop screens, inside a device frame.

## Detailed description

FrameFit shows the page you are on inside a device frame, so you can check how it lays out at the size of a real phone, tablet or screen. Click the toolbar icon and the tab switches to the device view. The address stays on your site's own URL.

Features

- 82 devices: 64 phones, 5 tablets, 12 laptop and desktop sizes, and 1 watch, grouped by type. Each device records the page its size was taken from.
- The framed page gets the device's viewport size, User-Agent and touch support.
- A device frame with a status bar and browser bar on phones and tablets.
- Rotate between portrait and landscape.
- Zoom presets from 50% to 150%, or fit the device to the window.
- Screenshots: save the device with its frame on a transparent background, or just the screen, as PNG, or copy the framed image to the clipboard.
- Drag with the mouse to scroll, as with a finger, for carousels and swipe areas.
- Favourites and recently used devices.
- Add, edit and delete your own devices. They are kept in your browser.
- Works with sites that refuse to be shown in a frame, in the tab where you turned the device view on.
- Toolbar and device panel can be used from the keyboard.
- Close returns the tab to the page you were viewing.

Known limits

- Pixel ratio is not emulated. The page sees your monitor's pixel ratio. Only the viewport size follows the device.
- The rendering engine is Chrome's, not Safari's. An iPhone preview shows how Chrome renders the page at iPhone size with an iPhone User-Agent, not how Safari renders it.
- Pages without a viewport meta tag are laid out at 980px and scaled down, as on a phone.
- Same-origin frames inside the page use the device's navigator. Cross-origin nested frames still see the desktop navigator in script. Network requests from those frames carry the device's User-Agent.
- Alt+R rotates and Alt+X closes the device view, including while the simulated page is focused. Escape closes a panel only when focus is on the overlay.
- Some sites detect framing in script and may not load.
- chrome:// pages and the Chrome Web Store cannot be shown.
- Hover and pointer media queries follow the device in the simulated frame. Pixel ratio still follows this monitor.
- A site you reach by a link inside the frame may appear signed out.
- Links that target the whole window (`target="_top"`) or a new tab (`target="_blank"`, plain click) open inside the device, as a phone shows them on the same screen. Ctrl/Cmd/Shift-click, middle-click, downloads and PDFs still open a real tab, and `window.open` popups (sign-in flows) are left alone.
- A page that names its own window (`window.name = 'main'`) and then targets that name opens a new tab.
- The framed page is same-origin with the tab, so the frame is not a security boundary: the page's own scripts can still reach the tab's top document. FrameFit's controls sit in a closed shadow root, and the keyboard shortcuts ignore key presses that page scripts fake.
- Sites that use a service worker may not display in the device view, or may get their desktop version, until you click Fix and allow FrameFit's optional debugger permission. Navigating inside the device to another site with a service worker needs Fix again if the bypass was not already on.

Permissions and privacy

FrameFit needs access to all sites so it can show whichever page you choose. In the tab where you turn on the device view, it changes the User-Agent on requests, removes framing headers, and removes or replaces Content-Security-Policy headers on responses, and it restores them when you close the view. If a site's service worker keeps the page from showing, FrameFit can ask for Chrome's optional debugger permission, only when you click Fix, and then uses it to make that tab skip the service worker; Chrome shows a "started debugging this browser" bar while the view is on. It reads no page content or traffic through it. While the device view is on in any tab, its two page scripts load in every http(s) frame of every tab, and they do nothing outside the simulated frame. Screenshots capture only the tab you are looking at, and only when you click a screenshot option. It collects nothing and makes no network requests of its own.

## Category

Developer Tools

## Note for reviewers

Framing restrictions are removed and Content-Security-Policy headers are removed (framed pages) or replaced with a stricter policy (the top-level page) with tab-scoped session rules, only in tabs where the user turned the device view on, and are removed again when it is closed. See permissions.md. The debugger permission is optional and requested only from FrameFit's consent page after the user clicks Fix. It is used only to send Network.setBypassServiceWorker to the simulated tab while the device view is on, because a site's service worker answers requests outside declarativeNetRequest's tab-scoped rules; it detaches when the view closes.
