# Device Simulator Chrome Extension — Design

Date: 2026-11-10
Status: draft, awaiting approval
Name: **FrameFit** **[Decided]** — not yet checked against the Chrome Web Store or trademark registers; the owner clears it before submission. Keep the name in one place (manifest and a single constant) so it can change.

Labels used below: **[Decided]** = chosen by the project owner. **[My call]** = chosen by the designer, open to challenge. **[Unverified]** = believed true from platform knowledge, must be confirmed by a spike or against current Chrome documentation before relying on it.

## 0. Amendment after the spike (2026-11-10) — overrides sections 6.1, 6.2, 6.4 and 6.5 where they differ

Decided by the owner after running the first spike and supplying screenshots of the reference product. Evidence is in `spike/FINDINGS.md`.

**Engine [Decided]: runs inside the page, not in an extension page.**
- The tab stays on the site's own URL. Toggling the toolbar icon installs the tab-scoped rules, reloads the tab, and injects an overlay script into the top page. The overlay replaces the page's DOM with the simulator stage, which holds an `<iframe>` of the same URL.
- Header rule scope changes: `X-Frame-Options` and CSP are removed for `main_frame` **and** `sub_frame` in the simulated tab (the top page's own CSP would otherwise block the iframe). The User-Agent rules still exclude `main_frame`.
- Rule ids come from a per-tab base stored in `chrome.storage.session`. Never derive them from the tab id (tab ids overflow the rule id range).
- The device config reaches the framed page through the iframe's `name`, which must be set before the iframe is attached; the iframe is recreated on each device change and reload.
- The iframe is sandboxed without `allow-top-navigation`. This blocks top navigation by the page's own links and forms (for example `target="_top"`). It does not isolate the page: the frame is same-origin with the top document, so the framed page's script can still reach and script the top document, including navigating it. The overlay's UI sits in a closed shadow root, which keeps its controls out of the page's reach, and the overlay ignores synthetic (untrusted) keyboard events.
- The simulator stays on for that tab across navigations until the user closes it. Closing navigates the tab to the URL the frame is showing.
- Consequence: the framed page is same-site with the tab, so its cookies are readable (observed), which is expected to let logins persist. A real login is still untested.

**UI [Decided]: same layout and behaviour as the reference screenshots, with original artwork.**
- Dark full-tab stage with the device centred and scaled to fit.
- Device drawn in CSS/SVG with a status bar (live clock, signal, wifi, battery), camera cut-out, side buttons, and a floating browser bar at the bottom (back, site host, reload, more). This reverses the earlier call that no browser bar is drawn; the page viewport height is the screen height minus the status bar.
- Vertical icon toolbar at the right edge: close, devices, info, rotate, zoom. Screenshot and video buttons are not shown until those features exist.
- Devices button opens a panel with a card grid grouped by platform (Android phones, iPhones, tablets, desktops, watch, custom), with the current device marked.
- Not copied: the reference product's device images, icons, badges (PRO/NEW), wording, or colours beyond a neutral dark stage.

**Still unverified:** login persistence; touch on real carousels; service worker restart; that normal tabs keep their headers; behaviour in Google Chrome itself for the in-page engine (automated run was in Edge 157); pages whose scripts keep running before the overlay takes over.

## 1. Intent

Build a Chrome extension that lets a developer, designer or QA person see any web page as it would appear on a phone, tablet, laptop or watch, inside a realistic device frame, without leaving the browser. The reference product is Mobile FIRST (webmobilefirst.com). The goal is functional parity with its core simulator, published on the Chrome Web Store under an original brand.

Why: the owner wants their own publishable product in this category.

## 2. Goals (version 1)

1. **[Decided]** One click on the toolbar icon opens the current tab's URL in the simulator; one more action returns to the normal page at the URL the simulator is currently showing.
2. **[Decided]** A device picker with about 89 devices: phones, tablets, laptops/desktops, one smartwatch. Each device has CSS viewport width and height, device pixel ratio, User-Agent string, category, brand, and frame style.
3. **[Decided]** Rotate (portrait/landscape), zoom (scale the device to fit or to a chosen percentage), touch-style scrolling, and custom devices that the user creates, edits, deletes and that persist.
4. **[Decided]** Device frames drawn in original CSS/SVG.
5. **[Decided]** Works on any http/https URL including localhost.
6. **[Decided]** Free. No accounts, no backend, no analytics, no data leaves the browser.
7. **[Decided]** Publishable on the Chrome Web Store.

## 3. Non-goals (version 1)

- Screenshots, video recording, multi-device side-by-side view. These are planned later phases; the code should not block them, but nothing is built for them now.
- Firefox and Edge store releases.
- Cloud-hosted live devices.
- Paid tiers or licence checks.
- Downloadable mockup images.

## 4. Anti-goals

These make the project a failure even if it works:

- Using Mobile FIRST's name, logo, device mockup artwork, UI assets, copy, or source code. The store listing and UI must be clearly distinct.
- Copying their device catalogue wholesale. Device specifications are facts, but each one must be taken from manufacturer documentation or an independent source and the source recorded.
- Weakening the security of the user's normal browsing. Header changes must never apply outside the simulator's own frame.
- Collecting or transmitting any user data.
- Invented device specs. A device whose viewport, pixel ratio or User-Agent cannot be sourced is left out, and the shortfall against 89 is reported.

## 5. Constraints

- Manifest V3.
- **[Decided]** TypeScript + Vite, no UI framework. Unit tests with Vitest.
- Latest stable Chrome on desktop. Minimum supported Chrome version is **[My call]** whatever version first supports every API the build ends up using; the builder states it in the manifest and README.
- Brand voice for store listing and UI copy follows the owner's organisation rules: clear, practical, no hype words.

## 6. How it works

### 6.1 Engine — iframe in an extension page **[Decided]**

- Clicking the toolbar icon opens the extension's simulator page (`simulator.html`) **in the same tab**, passing the tab's current URL. **[My call]** — same tab matches the "switch this page to mobile view" mental model; exit navigates the tab back.
- The simulator page shows a toolbar/panel and a device frame containing an `<iframe>` sized to the device's CSS viewport. Zoom is a CSS transform on the frame wrapper, so the page inside still sees the true viewport width.
- Pages that cannot be simulated (`chrome://`, the Web Store, `file://` without permission, other extension pages) show a plain explanation instead of an empty frame.

### 6.2 Making sites load in the frame

- `declarativeNetRequest` **session rules** remove `X-Frame-Options` and the `Content-Security-Policy` `frame-ancestors` restriction, and set the `User-Agent` request header to the selected device's value.
- **Hard requirement:** every rule is scoped to the simulator's tab ID(s) and removed when the simulator tab closes or exits. Normal tabs are never affected. A test must prove a normal tab still receives the original headers.
- **[My call]** Rule scope by type:
  - Header-stripping rules (`X-Frame-Options`, CSP) apply to sub-frame document responses only. This includes nested third-party frames inside the simulated page (embeds, payment frames); that is accepted, since they were already frameable by their parent.
  - User-Agent and Client Hints rules apply to **all** request types made from the simulator tab (documents, scripts, XHR/fetch, images), so servers that sniff on API calls see a consistent device.
- **[Unverified]** Removing only the `frame-ancestors` directive while keeping the rest of a CSP is not something DNR header rules can do directly; the realistic choices are removing the whole CSP header for framed responses or leaving it. The builder must check current DNR capabilities and pick; removing the whole CSP for the simulated frame is acceptable if scoped as above, and must be disclosed in the store listing.
- **[Unverified]** User-Agent Client Hints headers (`Sec-CH-UA-Mobile`, `Sec-CH-UA-Platform`) should be set to match the device where DNR allows.

### 6.3 Making the page behave like the device

A content script injected only into frames inside the simulator (all frames, document start, main world where needed):

- Overrides `navigator.userAgent`, `navigator.platform`, `navigator.maxTouchPoints`, and related values to match the device.
- Translates mouse input into touch events and provides drag-to-scroll with inertia so scrolling feels like a phone.
- Hides desktop scrollbars inside the frame.
- Reports navigation (URL, title) to the simulator page so the address display and "exit to this URL" stay correct.

### 6.4 Known limits — to be stated in the UI help and store listing

All **[Unverified]** until the spike in section 9 confirms them:

1. Sites may appear logged out, because cookies with SameSite restrictions are not sent to a cross-site frame.
2. Sites with their own frame-busting script may refuse to load or navigate the top window.
3. `devicePixelRatio` and resolution media queries keep the host monitor's value; only viewport-size behaviour is faithful.
4. Rendering is Chrome's engine, not Safari's, whatever the User-Agent says.

When a frame fails to load, the simulator shows a clear message with an "open normally" action rather than a blank screen.

### 6.5 User interface

Original design, not a copy of the reference panel. **[My call]** on layout until the owner supplies screenshots of flows they want matched in behaviour:

- Centre: device frame with the page.
- Side panel: device list grouped by category and brand, with search, favourites and recently used.
- Top bar: current URL (editable, Enter navigates), back / forward / reload, rotate, zoom control, light/dark theme for the simulator chrome, exit.
- Custom device dialog: name, width, height, pixel ratio, User-Agent (with presets for iOS / Android / desktop), category.
- Keyboard: rotate and exit shortcuts.

Frames: a small set of parameterised CSS/SVG frame styles (notch, pill cut-out, punch-hole, home-button, tablet, laptop, monitor, watch, plain) with per-device corner radius and bezel values. No photographic mockups.

### 6.6 Data

- `devices.json` shipped in the extension: id, name, brand, category, width, height, pixel ratio, User-Agent, frame style and parameters, release year, **source URL for the spec**.
- **[My call]** Field meanings:
  - Width and height are the device screen's full CSS size in portrait (physical resolution divided by pixel ratio). Version 1 does not draw a mobile browser's address bar or toolbars; the page fills the screen area. A drawn status bar inside the frame is the builder's choice.
  - Pixel ratio is display-only information in version 1 (shown in the device details, reserved for screenshot export scale later). The content script does **not** override `window.devicePixelRatio`, to avoid a page seeing one value in script and another in media queries.
  - User-Agent: a string built from the current platform template (iOS Safari, Android Chrome, desktop) counts as sourced, not invented, because modern mobile User-Agents are largely generic rather than per-device. The template source is recorded.
- **[My call]** Acceptable spec sources: manufacturer pages for physical resolution and screen size, Chrome DevTools' built-in device list, and independent viewport databases. Two agreeing sources are preferred for viewport size; one is the minimum.
- **[My call]** Device selection: chosen for current market relevance across brands and categories (recent flagship and mid-range phones, foldables, common tablets, common laptop/desktop sizes, one watch), not by mirroring the reference catalogue. Target about 89; ship fewer if sourcing falls short.
- Accepted limit: an iframe always lays out at the frame's width, so a page with no `<meta name="viewport">` renders at device width instead of the ~980px scaled-down layout a real phone would use. This is listed with the known limits.
- `chrome.storage.local`: custom devices, favourites, recent devices, last used device, zoom, theme. No sync, no remote storage **[My call]**.

### 6.7 Permissions

Expected: `declarativeNetRequest` (or `declarativeNetRequestWithHostAccess`), `scripting`, `storage`, `activeTab`, and host access to `<all_urls>`. The builder should use the narrowest set that works and write a one-line justification for each for the store submission.

## 7. Publication requirements

- Original name, icon, screenshots and listing copy.
- Privacy policy stating no data is collected.
- Permission justifications, including plain disclosure that the extension removes framing restrictions for pages shown inside the simulator only.
- Expect an in-depth review because of broad host access and header modification. Role: the owner (or whoever holds the Web Store developer account) submits and handles reviewer questions.
- Name and trademark clearance is the owner's task before submission.

## 8. Testing

- Unit tests (Vitest): device catalogue validation (every device has all fields, a source, sane values, unique id), rotation and zoom maths, rule builder output (rules always carry tab scoping), storage logic for custom devices.
- Manual test checklist against a fixed list of sites: a static site, a React SPA, a localhost server, a site sending `X-Frame-Options: DENY`, a site with CSP `frame-ancestors`, a site with a login.
- Security check: with the simulator open in one tab, a second normal tab loading a header-protected site still receives its original headers.

## 9. Order of work

1. **Spike (throwaway):** minimal extension that frames the section 8 test sites with tab-scoped rules and UA override. Confirms or corrects every **[Unverified]** item.
   - **[Decided]** The spike is a stop point. The builder reports which sites failed and why, and the owner decides: ship with the documented limits, add a `chrome.debugger` fallback, or change engine. The builder does not switch engine or add a fallback on their own, and does not start step 2 until the owner has answered.
   - The owner approves the resulting changes to this document.
2. Core engine: simulator page, rules lifecycle, content script.
3. Device catalogue: research and sourcing, starting with the most used ~25, then the rest.
4. UI: panel, frames, custom devices, settings.
5. Hardening, test checklist, store assets and listing text.

## 10. Left to the builder

File layout, module boundaries, exact frame drawing, CSS approach, message protocol between simulator page, service worker and content script, inertia-scroll implementation, and the choice between injecting via manifest `content_scripts` or `chrome.scripting`.

## 11. Open items for the owner

- Name and trademark clearance for "FrameFit".
- Screenshots or access to the reference extension's panel, if specific interaction flows should be matched.
- Who holds the Chrome Web Store developer account.
