# Screenshots and Android Toolbar Hide — Plan

Owner's direction (2026-11-11): after the hardening fixes, build the most valuable features. Screenshots come first, as the reference product's most-used deliverable. Android Chrome's toolbar hide on scroll comes second, for realism alongside the iOS Safari collapse already built.

Labels: **[Verified]**, read in code or docs or tested; **[Inference]**, Chrome behaviour not yet tested.

## Feature S: Screenshots

**What the user gets.** A camera button on the right toolbar opens a small menu with three choices:
1. **Device with frame (PNG, transparent background).** The drawn device, cropped to its outline, with no stage background and no shadow. Use this for reports, slides and mockups.
2. **Screen only (PNG).** Just the screen: status bar, page and browser bars, cropped to the screen rectangle with rounded corners made transparent.
3. **Copy to clipboard.** The same image as choice 1, written with `navigator.clipboard.write` as `image/png`. If the clipboard is unavailable, say so in the toast.

The file name is `framefit-<device-id>-<host>-<yyyymmdd-hhmmss>.png`. Keep only `[a-z0-9.-]` in the host part.

**How it works:**
- The overlay sends `{ type: 'sim/capture' }`. The worker answers with `chrome.tabs.captureVisibleTab(windowId, { format: 'png' })` for the sender's tab's window.
  - Accept it only from frameId 0 of a tracked tab, and only when that tab is the active tab of its window, because the API captures the visible tab.
  - **[Verified in @types; confirm]** The `<all_urls>` host permission allows this capture without adding "activeTab". Check the current Chrome docs, and add `activeTab` only if it is required.
- Before capturing, the overlay:
  - hides its own toolbar, any open panel or popover, and the toast;
  - turns off the body's drop-shadow;
  - waits two animation frames.
  
  After capturing, it restores all of them.
- **Cropping.** Take the device element's bounding rect in CSS px, multiply by `window.devicePixelRatio` to get capture pixels, and draw that region onto a canvas.
- **Transparency for choice 1.** Serialise the device body SVG (the drawn body, plus the cut-out overlay layer) with XMLSerializer into an image, and draw it at the same size. Use it as an alpha mask with `globalCompositeOperation = 'destination-in'`, so only pixels inside the drawn device survive.
  - The body SVG must be self-contained (inline gradients) so it renders as an image. It is already built from our own elements.
- **Choice 2.** Crop to the screen element's rect, then mask with a rounded rectangle using the screen's radius.
- **Resolution.** The capture is at the current on-screen scale, so a small fit scale gives a smaller image. Add a "High resolution" checkbox to the menu, on by default. When on, temporarily set zoom to 100% if the device fits the window at 100%. Otherwise use the largest fitting scale, then restore.
- **Download.** Create a Blob, take an object URL, click a temporary `<a download>` element appended to the top document, then revoke the URL. No `downloads` permission is needed. **[Inference]** This works from the overlay's isolated world; verify it in the browser.
- **Feedback.** Use a toast: "Screenshot saved" or "Copied", or the error text.

**Constraints:**
- The overlay stays in its closed shadow root, with no innerHTML.
- The SVG is serialised with XMLSerializer, not innerHTML.
- No network.
- The capture never includes other tabs.

**Tests:**
- File-name builder.
- Crop maths (rect × dpr, clamped to the image bounds).
- Worker gating: only frameId 0 of a tracked and active tab.
- Toolbar has a "Screenshot" button with an accessible menu.
- The state machine hides and restores the UI around capture, and restores it on error.
- Canvas operations are unit-tested by stubbing the 2D context calls in jsdom. Visual correctness is checked by the controller in the browser.

**Docs:**
- Add "Screenshots" to the listing features.
- Explain the capture in permissions.md: it captures only the current tab, only on your click.
- Add manual checklist steps.

## Feature A: Android Chrome's toolbar hides on scroll

**Behaviour** (ScreenUi 'android', portrait and landscape):
- On scroll down, beyond the same 12px threshold as iOS, the Chrome top bar slides up out of view over about 200 ms. The status bar stays.
- On scroll up, or when reaching the top, it slides back.
- **[Inference]** Real Chrome changes the page's visible height when its toolbar hides. So when the bar hides, the iframe grows by the bar's height (56px), and shrinks back when the bar returns. The page receives a resize, as on a device.

**Implementation:**
- Reuse the existing `frame/scrolled` message and the `nextScrollState` logic.
- Generalise the state: `safariCollapsed` becomes `barsCollapsed`, used by both platforms. Update the reducer, the tests and screenUi.
- Geometry: `uiInsets` takes `collapsed`. For android, `top = statusBar + (collapsed ? 0 : 56)`. `pageViewport` follows.
- The stage resizes the iframe without recreating it.
- Respect reduced motion.

**Tests:**
- Insets with the bar collapsed and expanded.
- The stage keeps the same iframe element and changes its height.
- The Android bar gets a `collapsed` class.
- iOS behaviour is unchanged.

## Order and done-when
- Build S first, then A, on branch feat/screenshots, which branches from the hardening branch.
- Done when `npm run typecheck && npm test && npm run build` is clean, and the controller has captured a frame screenshot and a screen-only screenshot in Edge and opened the PNGs.
