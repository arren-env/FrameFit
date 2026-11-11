# FrameFit

A Manifest V3 Chrome extension that shows the current page inside a device frame (phone, tablet, laptop, watch), at the device's viewport size and with its User-Agent. TypeScript, Vite, Vitest. No runtime dependencies.

Minimum Chrome version: 111 (set in `manifest.json`; covers registering a content script that runs in the page's own context, `world: 'MAIN'`).

## Build

```
npm install
npm run build
```

The build writes the extension to `dist/`.

## Load unpacked

1. Open `chrome://extensions` and turn on Developer mode.
2. Choose Load unpacked and select the `dist/` folder.
3. Open a normal web page and click the FrameFit icon.

## Test

```
npm run typecheck
npm test
```

Manual checks that need a real browser are in `docs/manual-test-checklist.md`.

## Architecture

- `src/background/`: service worker. Handles the icon click and messages. Installs tab-scoped session rules (`rules.ts`) that set the device's User-Agent and remove `X-Frame-Options` and Content-Security-Policy headers. State is kept in `chrome.storage.session`, not in memory.
- `src/overlay/`: injected into the tab when the device view is on. Replaces the page with a stage, draws the device frame, toolbar and device panel in a shadow root, and holds an iframe of the same URL.
- `src/content/`: content scripts. They are not declared in `manifest.json`: the service worker registers them only while the device view is on in at least one tab, and unregisters them when it is turned off in the last one. `main-world.ts` and `frame.ts` act only inside the simulated frame (User-Agent, platform, touch, navigation reports). `touch.ts` turns mouse drags into touch events.
- `src/devices/`: the device catalogue (`devices.json`), its types and validation. Sources are listed in `docs/device-sources.md`.
- `src/storage/`: custom devices, favourites, recents and preferences in `chrome.storage.local`.
- `src/sim/`, `src/shared/`: geometry and URL helpers, shared message types and the brand name.

Design notes are in `docs/superpowers/specs/`, the early spike results in `docs/spike-findings.md`, and the store text in `docs/store/`.

## Privacy

FrameFit makes no network requests of its own and collects nothing. See `docs/store/privacy-policy.md`.
