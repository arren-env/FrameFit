# Hardening — Plan

Source: the code audit and browser check of 2026-11-11. Owner's decision: fix the issues first, then build new features.

Labels: **[Verified]** = read in code or reproduced. **[Inference]** = Chrome behaviour not yet tested; implement the fix, but do not claim the behaviour was confirmed.

## H1. Content scripts only while device view is on (Important)
- **Problem [Verified]:** `main-world.js` and `frame.js` are declared in the manifest, so they run in every http(s) frame on every site.
  - Any site can detect the extension.
  - A site can switch on touch emulation, or spoof navigator values, inside frames it embeds.
  - It costs a little on normal browsing.
- **Fix:**
  - Remove `content_scripts` from manifest.json.
  - In the service worker, register both scripts with `chrome.scripting.registerContentScripts`:
    - ids `framefit-main` and `framefit-frame`;
    - matches `http://*/*`, `https://*/*`;
    - `allFrames: true`, `runAt: 'document_start'`;
    - `world: 'MAIN'` for main-world.js;
    - `persistAcrossSessions: false`.
  - Register them while at least one tab is tracked, and unregister when the last tracked tab is disabled.
  - Put the decision in a pure function, `scriptsWanted(trackedCount): boolean`, and an idempotent `syncContentScripts(deps)` that reads `getRegisteredContentScripts` and registers or unregisters as needed.
  - Call it after `enable`, `disable`, `reconcile` and the sweep, and at worker start.
  - Registration must finish before the tab reload that `enable` triggers.
- **Tests:** a fake Deps covers register on the first enable, no double register, unregister on the last disable, and worker start with tracked tabs present.
- **Docs:** update docs/store/permissions.md and the README so they say the scripts are injected only while device view is on in at least one tab.

## H2. A page must not be able to close or steer the view (Important)
- **Problem:**
  - **[Verified]** The keyboard shortcut handler in src/overlay/index.ts does not check `isTrusted`, so a script in the framed page can dispatch a synthetic Alt+X or Escape on the top window.
  - **[Verified]** The frame is same-origin with the top page, so the iframe sandbox cannot isolate it.
- **Fix:**
  - Ignore keyboard events where `isTrusted` is false.
  - Correct spec section 0 to replace "a framed page cannot navigate the tab out" with the accurate statement: the sandbox blocks top navigation by the page's own links and forms, but a same-origin page can still script the top document. The overlay's closed shadow root keeps its UI out of reach.
  - Add the same plain statement to docs/store/listing.md known limits.
- **Test:** a synthetic KeyboardEvent (`isTrusted` false) does not close or rotate.

## H3. Close must always close (Important)
- **Problem [Verified]:** `onClose` falls back to `exitFallback` only when sending throws. If the worker replies with nothing, because the tab is not tracked, Close does nothing.
- **Fix:**
  - Treat a null or undefined reply to `sim/exit` as a failure and run `exitFallback(state.url)`.
  - On window `pageshow` with `event.persisted` (restored from the back/forward cache), send `sim/hello` again. If there is no device in the reply, reload the page so the normal page returns. **[Inference]** Chrome's back/forward cache can restore the overlay document.
- **Tests:** a null reply triggers the fallback, and a persisted pageshow with no device triggers a reload.

## H4. Keep frame history across address-bar navigation (Important)
- **Problem [Verified]:** `navigate` and `set-device` both bump `frameKey`, so the iframe element is replaced and its history is lost.
- **Fix:**
  - Only `set-device` and `reload-frame` recreate the iframe.
  - `navigate` changes the existing iframe's `src`. Keep the `name` config: it persists for the same iframe element.
  - Add a separate counter, e.g. `navKey`, so the stage can tell a navigation from a re-render.
- **Test:** after `navigate`, the iframe element is the same and its `src` is the new URL. After `set-device` it is a new element.

## H5. Service-worker-served pages (Important, partly [Inference])
- **Problem [Inference]:** a navigation answered by the site's own service worker may not get the tab-scoped header rules. The original top page could then keep running, and the frame could be blocked.
- **Fix:** the overlay calls `window.stop()` before it takes over the top document. That stops loading of the original page's remaining resources and scripts not yet run. **[Inference]** It does not undo scripts that already ran.
- **Docs:** add a known limit to listing.md and permissions.md: sites that use a service worker may not display, or may keep running briefly, until the page is refreshed. Change the wording "do not run" to "are blocked from loading" where it overclaims.
- **Manual check** (owner, in Google Chrome): add a checklist step that visits github.com twice, simulates on the second visit, and records the result.

## Minor fixes
- **M1.** Catch and handle rejections in the toolbar-click listener (src/background/index.ts) and in the panel's `void` calls (src/overlay/panel.ts). On failure in the panel, show the existing toast.
- **M2.** Handle `chrome.tabs.onReplaced(added, removed)`: disable the removed tab's entry.
- **M3.** Remove dead code:
  - `ffScheme` and the colour-scheme override path (frameConfig, media.ts scheme branch), with its tests;
  - `prefs.theme` from Prefs and settings, keeping old stored values tolerated;
  - the "theme" line in docs/store/privacy-policy.md.
- **M4.** Use one touch rule. Export `isTouchDevice(device)` from src/devices or src/sim and use it in both lifecycle.ts and stage.ts.
- **M5.** iPhone Safari bar: remove the Forward button. Real iOS Safari's bottom bar shows back, the address and more, not forward. Keep Forward on the iPad top bar.
- **M6.** Add tests for message routing in src/background/index.ts. Extract a pure `route(msg, sender, entry)` decision function: what to do and whether it is allowed. Test the frameId and tracked-tab checks for every message type.

## Out of scope
- Loading each page twice (a design consequence of the in-page engine; listed as a known limit).
- The meta-refresh behaviour **[Inference]**.
- Bundle size.

## Done when
- `npm run typecheck && npm test && npm run build` is clean.
- The controller checks in Edge that device view still works on github.com, react.dev and wikipedia, and that turning it off removes the registered scripts.
