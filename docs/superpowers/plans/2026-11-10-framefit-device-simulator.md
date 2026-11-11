# FrameFit Device Simulator Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A Manifest V3 Chrome extension that shows the current tab's page inside a drawn device frame at a chosen device's viewport and User-Agent, while the tab keeps the site's own URL.

**Architecture:** Toggling the toolbar icon installs tab-scoped `declarativeNetRequest` session rules, reloads the tab, and injects an overlay script into the top page. The overlay replaces the page's DOM with a dark stage holding a drawn device and an `<iframe>` of the same URL. Scripts inside the framed page override navigator values, turn mouse drags into touch scrolling, and report navigation to the overlay through the service worker.

**Tech Stack:** TypeScript, Vite, Vitest (jsdom), Chrome Manifest V3. No UI framework. No runtime dependencies.

**Spec:** `docs/superpowers/specs/2026-11-10-device-simulator-extension-design.md` — section 0 (the amendment) overrides sections 6.1, 6.2, 6.4, 6.5 where they differ.

**Reference implementation:** `spike/` is a working throwaway of this architecture (verified in Edge 157, see `spike/FINDINGS.md`). Read it for the proven mechanics — rule shapes, id allocation, iframe `name` config, sandbox attribute, takeover of the page DOM, message relay. Do not copy its structure or its unsourced device values; it has no tests and no types.

## Global Constraints

- Manifest V3 only. TypeScript `strict`. Vite build. Vitest tests. No UI framework, no runtime dependencies.
- Extension name is `FrameFit`, defined once in `src/shared/brand.ts` and once in `manifest.json`.
- No use of Mobile FIRST's name, logo, artwork, icons, badges, copy or code. All frames and icons are original CSS/SVG.
- The extension makes no network requests of its own. No analytics. Storage is `chrome.storage.local` and `chrome.storage.session` only.
- Every `declarativeNetRequest` rule is a session rule with a non-empty `tabIds` condition. No static or dynamic rules.
- Rule ids come from a per-tab base stored in `chrome.storage.session`. Never derive a rule id from a tab id.
- Service worker state lives in `chrome.storage.session`, never in module variables.
- The iframe's `name` (device config) is set before the iframe is attached to the document. The iframe is sandboxed without `allow-top-navigation`.
- Scripts that run in web pages do nothing unless the frame is a simulated frame.
- `window.devicePixelRatio` is never overridden.
- Every catalogue device has an `https://` `source` URL. A device that cannot be sourced is left out.
- All overlay UI lives in a shadow root and is styled with constructed stylesheets (`adoptedStyleSheets`), never inline `<style>` text or `innerHTML`.
- UI and listing copy: clear and practical. Never use "cutting-edge", "world-class", "next-gen", "innovative solutions".
- `minimum_chrome_version` is `"111"` (MAIN-world content scripts). Raise it if any API used needs more.
- Commit after each task.

## Review Focus

1. **Service worker restart while a tab is simulated** — tracking and rules survive; the next navigation still gets the overlay. Pinned in Task 5.
2. **Extension reloaded or updated while a tab is simulated** — `chrome.runtime` calls from the old overlay throw; Close must still return the user to a normal page. Pinned in Task 8.
3. **Custom device with bad values** (zero, negative, non-numeric, huge, empty name or User-Agent) and **corrupted stored data** — rejected with a message; a bad stored record never breaks the device list. Pinned in Tasks 2 and 6.
4. **Tab cannot be simulated** (`chrome://`, Web Store, `file://`, `about:blank`) on click, or a simulated tab navigates to such a page — no error, no half-applied state. Pinned in Tasks 3 and 5.
5. **Device larger than the window, or window resized** — fit-scale keeps the whole device visible; scale never reaches zero or NaN. Pinned in Task 3.

---

## File Structure

```
manifest.json                     extension manifest (copied to dist by build)
scripts/build.mjs                 runs one Vite library build per entry
vite.config.ts                    shared config, entry chosen by env
icons/                            original icon, 16/48/128
src/shared/brand.ts               NAME constant
src/shared/messages.ts            message types
src/devices/types.ts              Device and related types
src/devices/validate.ts           validateDevice, validateCatalogue
src/devices/userAgents.ts         UA templates per platform
src/devices/devices.json          shipped catalogue
src/sim/geometry.ts               screen, viewport, scale maths
src/sim/url.ts                    canSimulate
src/storage/settings.ts           custom devices, favourites, recents, prefs
src/background/rules.ts           pure DNR rule builder
src/background/lifecycle.ts       enable / applyDevice / disable over injected deps
src/background/index.ts           service worker wiring              -> dist/background.js
src/content/frameConfig.ts        parse the iframe-name config
src/content/touch.ts              mouse -> touch + drag scroll
src/content/main-world.ts         navigator overrides (MAIN world)    -> dist/main-world.js
src/content/frame.ts              isolated frame script               -> dist/frame.js
src/overlay/index.ts              overlay entry: takeover + wiring    -> dist/overlay.js
src/overlay/state.ts              SimState, Action, reduce
src/overlay/dom.ts                h(), svgIcon(), sheet()
src/overlay/icons.ts              original icon paths
src/overlay/stage.ts              stage, device, iframe, browser bar
src/overlay/deviceFrame.ts        frame styles per FrameStyle
src/overlay/toolbar.ts            right-edge toolbar, info and zoom popovers
src/overlay/panel.ts              device grid panel
src/overlay/deviceFilter.ts       grouping and search
src/overlay/customDialog.ts       custom device form
src/overlay/styles.ts             CSS text constants
tests/**                          Vitest files mirroring src/
docs/store/, docs/manual-test-checklist.md, docs/device-sources.md
```

---

### Task 0: Spike — DONE

Completed in-session. Findings in `spike/FINDINGS.md`; owner chose the in-page engine and the reference layout with original artwork.

---

### Task 1: Scaffold and build

**Files:** Create `package.json`, `tsconfig.json`, `vite.config.ts`, `scripts/build.mjs`, `manifest.json`, `.gitignore` (already has `node_modules`, `dist`, `.superpowers`), `icons/icon-16.png`, `icon-48.png`, `icon-128.png`, `src/shared/brand.ts`, minimal entries `src/background/index.ts`, `src/content/main-world.ts`, `src/content/frame.ts`, `src/overlay/index.ts`, `tests/brand.test.ts`, `tests/build.test.ts`.

**Interfaces — Produces:** `export const NAME = 'FrameFit'`. `npm run build` → loadable extension in `dist/` containing `manifest.json`, `background.js`, `main-world.js`, `frame.js`, `overlay.js`, `icons/`. `npm test` → `vitest run`. `npm run typecheck` → `tsc --noEmit`.

- [ ] **Step 1:** Dev dependencies only: `typescript`, `vite`, `vitest`, `jsdom`, `@types/chrome`, `@types/node`. `tsconfig.json`: `strict: true`, `target: ES2022`, `module: ESNext`, `moduleResolution: bundler`, `resolveJsonModule: true`, `types: ["chrome", "node"]`. Vitest environment `jsdom`.
- [ ] **Step 2:** `manifest.json`: `manifest_version: 3`, `name: "FrameFit"`, `version: "0.1.0"`, `description: "See any page on phone, tablet and desktop screens, inside a device frame."`, `minimum_chrome_version: "111"`, `action: {default_title: "FrameFit: toggle device view"}` (no popup), `icons`, `background: {service_worker: "background.js", type: "module"}`, `permissions: ["declarativeNetRequest", "storage", "scripting"]`, `host_permissions: ["<all_urls>"]`, `content_scripts`: `main-world.js` (`world: "MAIN"`) and `frame.js`, both `matches: ["http://*/*", "https://*/*"]`, `all_frames: true`, `run_at: "document_start"`. `overlay.js` is **not** a content script; the service worker injects it.
- [ ] **Step 3:** `scripts/build.mjs` empties `dist/`, then calls Vite's `build()` once per entry with `build.lib`: `background` as format `es`, the other three as `iife`; `emptyOutDir: false`; fixed output file names as above; no code splitting. Then copies `manifest.json` and `icons/`.
- [ ] **Step 4:** Icons: an original, simple black-and-white mark (a rounded rectangle outline suggesting a device). Generate the three PNGs with a small Node script using only built-ins, or commit hand-made files; do not add an image dependency.
- [ ] **Step 5: Tests.** `brand.test.ts`: `expect(NAME).toBe('FrameFit')`. `build.test.ts` (runs the build once in `beforeAll`): each of the five dist files exists; `main-world.js`, `frame.js`, `overlay.js` contain no `import ` or `export ` statements at top level; `dist/manifest.json` parses, its `name` equals `NAME`, and every file it references exists in `dist/`.
- [ ] **Step 6:** `npm run typecheck && npm test` → PASS. Commit `chore: scaffold FrameFit extension`.

---

### Task 2: Device types, validation, seed catalogue

**Files:** Create `src/devices/types.ts`, `src/devices/validate.ts`, `src/devices/userAgents.ts`, `src/devices/devices.json`; Test `tests/devices/validate.test.ts`, `tests/devices/catalogue.test.ts`.

**Interfaces — Produces:**

```ts
export type DeviceCategory = 'phone' | 'tablet' | 'desktop' | 'watch';
export type Platform = 'ios' | 'ipados' | 'android' | 'macos' | 'windows' | 'wearos' | 'watchos';
export type FrameStyle = 'island' | 'notch' | 'punch-hole' | 'home-button' | 'tablet' | 'laptop' | 'monitor' | 'watch' | 'plain';
export interface Device {
  id: string;            // kebab-case, unique
  name: string;
  brand: string;
  category: DeviceCategory;
  platform: Platform;
  width: number;         // full screen CSS px, portrait (desktop: landscape as sold)
  height: number;
  pixelRatio: number;    // display only
  userAgent: string;
  frame: { style: FrameStyle; radius: number; bezel: number; statusBar: number };
  year: number;
  source: string;        // https URL; 'custom' for user devices
  custom?: boolean;
}
export type ValidationResult = { ok: true; device: Device } | { ok: false; errors: string[] };
export function validateDevice(input: unknown): ValidationResult;
export function validateCatalogue(input: unknown): { devices: Device[]; errors: string[] };
export function userAgentFor(platform: Platform): string;   // userAgents.ts
```

Limits: `width`, `height` integers 100–4096; `pixelRatio` 0.5–5; `name` 1–60 chars after trim; `brand` 1–40; `userAgent` 1–512; `frame.radius` 0–200; `frame.bezel` 0–100; `frame.statusBar` 0–120; `year` integer 2000–2100; `source` an `https://` URL or exactly `'custom'`; `id` matches `/^[a-z0-9]+(-[a-z0-9]+)*$/`. `validateDevice` returns a new object containing only known fields.

- [ ] **Step 1: Failing tests** (`validate.test.ts`): a valid device → `ok: true`; each of these → `ok: false` with an error string containing the field name — `width: 0`, `width: -5`, `width: 'abc'`, `width: 390.5`, `height: 99999`, `pixelRatio: 0`, `name: '   '`, `userAgent: ''`, `category: 'fridge'`, `platform: 'symbian'`, `frame: null`, `frame.style: 'round'`, `source: 'http://x'`, `id: 'Has Space'`, input `null`, input `'string'`, input `[]`. Unknown extra fields are dropped from the returned device. `validateCatalogue`: one bad record among good ones → good ones in `devices`, one entry in `errors`; duplicate `id` → reported, second dropped; non-array input → `{devices: [], errors: [one message]}`.
- [ ] **Step 2:** Run → FAIL. **Step 3:** Implement `validate.ts` and `userAgents.ts` (one current template per platform; comment each with the URL it was taken from).
- [ ] **Step 4:** Seed `devices.json` with 6 sourced devices covering frame styles `island`, `punch-hole`, `home-button`, `tablet`, `laptop`, `monitor`. Sources: manufacturer pages, Chrome DevTools' device list, or independent viewport databases. Do not take values from `spike/overlay.js` (unsourced).
- [ ] **Step 5:** `catalogue.test.ts`: `validateCatalogue(devicesJson).errors` equals `[]`; every device's `source` starts with `https://`.
- [ ] **Step 6:** Run → PASS. Commit `feat: device model, validation, seed catalogue`.

---

### Task 3: Geometry and URL helpers

**Files:** Create `src/sim/geometry.ts`, `src/sim/url.ts`; Test `tests/sim/geometry.test.ts`, `tests/sim/url.test.ts`.

**Interfaces — Produces:**

```ts
export type Orientation = 'portrait' | 'landscape';
export const CHIN = 70;                               // home-button frames, portrait only
export interface Size { width: number; height: number }
export function canRotate(device: Device): boolean;                    // false for 'desktop'
export function screenSize(device: Device, o: Orientation): Size;      // full screen; swapped in landscape
export function statusBarHeight(device: Device, o: Orientation): number; // frame.statusBar in portrait, 0 in landscape
export function chinHeight(device: Device, o: Orientation): number;    // CHIN for 'home-button' in portrait, else 0
export function pageViewport(device: Device, o: Orientation): Size;    // screen minus status bar and chin
export function outerSize(device: Device, o: Orientation): Size;       // screen + 2*bezel
export function fitScale(outer: Size, available: Size, padding?: number): number;
export function clampZoom(z: unknown): number;                         // 0.25–2; non-finite or non-number → 1
export function canSimulate(url: string | undefined): boolean;         // url.ts
```

- [ ] **Step 1: Failing tests.**
  - Phone 393×852, `statusBar: 54`: `screenSize` portrait `{393,852}`, landscape `{852,393}`; `pageViewport` portrait `{393,798}`, landscape `{852,393}`.
  - `home-button` phone 375×667, `statusBar: 20`: `pageViewport` portrait `{375,577}`; landscape `{667,375}`.
  - `desktop` device: `canRotate` false; `screenSize(d,'landscape')` equals `screenSize(d,'portrait')`.
  - `outerSize` with `bezel: 11` on 393×852 → `{415,874}`.
  - `fitScale({width:800,height:1600},{width:1000,height:800},20)` → `0.475`; never above `1`; available `{0,0}` or negative → `0.25`; any NaN input → `0.25`; result always finite and ≥ `0.25`.
  - `clampZoom(NaN)` → `1`; `clampZoom('x')` → `1`; `clampZoom(0)` → `0.25`; `clampZoom(9)` → `2`.
  - `canSimulate`: true for `https://example.com/x`, `http://localhost:3000/`; false for `undefined`, `''`, `chrome://extensions`, `chrome-extension://abc/x.html`, `about:blank`, `file:///c:/a.html`, `javascript:alert(1)`, `https://chromewebstore.google.com/detail/x`, `https://chrome.google.com/webstore/detail/x`, `not a url`.
- [ ] **Step 2:** Run → FAIL. **Step 3:** Implement. **Step 4:** Run → PASS. Commit `feat: geometry and url helpers`.

---

### Task 4: DNR rule builder

**Files:** Create `src/background/rules.ts`; Test `tests/background/rules.test.ts`.

**Interfaces — Produces:**

```ts
export const RULES_PER_TAB = 3;
export type RuleIds = [number, number, number];
export function idsFromBase(base: number): RuleIds;          // [base, base+1, base+2]
export function buildRules(tabId: number, ids: RuleIds, device: Pick<Device, 'userAgent' | 'platform' | 'category'>): chrome.declarativeNetRequest.Rule[];
```

Rules, all `priority: 1`, all with `condition.tabIds: [tabId]`:
1. `modifyHeaders`, response headers `x-frame-options` and `content-security-policy` → `remove`; `resourceTypes: ['main_frame', 'sub_frame']`.
2. `modifyHeaders`, request header `user-agent` → `set` to `device.userAgent`; `resourceTypes`: `sub_frame, stylesheet, script, image, font, xmlhttprequest, media, websocket, ping, other`.
3. `modifyHeaders`, request headers `sec-ch-ua-mobile` (`?1` for phone/tablet/watch, `?0` for desktop) and `sec-ch-ua-platform` (with the double quotes: `"iOS"` for ios/ipados/watchos, `"Android"` for android/wearos, `"macOS"`, `"Windows"`); same `resourceTypes` as rule 2.

- [ ] **Step 1: Failing tests:** rule ids equal the `ids` passed; **every** rule has `condition.tabIds` deep-equal `[tabId]`; rule 1 has no request headers and its resource types are exactly `main_frame` and `sub_frame`; rules 2 and 3 never include `main_frame`; rule 2's value equals the device UA; rule 3 values for an android phone are `?1` and `"Android"`, for a macos desktop `?0` and `"macOS"`; `buildRules` throws for `tabId` negative, non-integer, or `-1`; throws when any id is non-integer, `< 1`, or `> 2147483647`; `idsFromBase(7)` → `[7,8,9]`.
- [ ] **Step 2:** Run → FAIL. **Step 3:** Implement. **Step 4:** Run → PASS. Commit `feat: tab-scoped DNR rule builder`.

---

### Task 5: Service worker — toggle, lifecycle, rules, relay

**Files:** Create `src/shared/messages.ts`, `src/background/lifecycle.ts`; Modify `src/background/index.ts`; Test `tests/background/lifecycle.test.ts`.

**Interfaces:**
- Consumes: `buildRules`, `idsFromBase`, `RULES_PER_TAB` (Task 4); `canSimulate` (Task 3); `Device`, `validateCatalogue`, `validateDevice` (Task 2); `createSettings` (Task 6 — this task runs after Task 6).
- Produces, in `messages.ts`:

```ts
export type ToWorker =
  | { type: 'sim/hello' }                               // overlay → reply { device: Device }
  | { type: 'sim/apply-device'; device: Device }        // overlay → reply { ok: boolean; error?: string }
  | { type: 'sim/exit'; url: string }                   // overlay
  | { type: 'sim/go'; action: 'back' | 'forward' | 'reload' }  // overlay → relayed to all frames of the tab
  | { type: 'frame/am-i-sim' }                          // frame script → reply { sim: boolean }
  | { type: 'frame/navigated'; url: string; title: string; top: boolean };  // frame script → relayed to frameId 0
export type ToOverlay = { type: 'frame/navigated'; url: string; title: string; top: boolean };
export type ToFrame = { type: 'sim/go'; action: 'back' | 'forward' | 'reload' };
```

- Produces, in `lifecycle.ts`:

```ts
export interface TabEntry { base: number; device: Device }
export interface SessionState { simTabs: Record<string, TabEntry>; nextBase: number }
export interface Deps {
  updateSessionRules(o: { addRules?: chrome.declarativeNetRequest.Rule[]; removeRuleIds?: number[] }): Promise<void>;
  getState(): Promise<Partial<SessionState> | undefined>;
  setState(s: SessionState): Promise<void>;
}
export function readState(deps: Deps): Promise<SessionState>;                      // tolerant of missing/garbage → { simTabs: {}, nextBase: 1 }
export function enable(deps: Deps, tabId: number, device: Device): Promise<void>;  // allocate base if new, set rules, track
export function disable(deps: Deps, tabId: number): Promise<boolean>;              // remove rules, untrack; false if not tracked
export function entryFor(deps: Deps, tabId: number): Promise<TabEntry | null>;
export function reconcile(deps: Deps, liveTabIds: number[]): Promise<number[]>;    // disable tracked tabs not in the list; returns removed ids
```

`enable` on an already tracked tab keeps its `base` and replaces its rules and device. `nextBase` only ever increases, by `RULES_PER_TAB`.

- [ ] **Step 1: Failing tests** with in-memory fake `Deps` that records calls:
  - `enable(7, d)` on empty state → state `{simTabs: {'7': {base: 1, device: d}}, nextBase: 4}`; `addRules` ids `[1,2,3]`; all rules carry `tabIds: [7]`.
  - `enable(7, d2)` again → base still `1`, `nextBase` still `4`, `removeRuleIds` `[1,2,3]`, device replaced.
  - `enable(8, d)` → base `4`. Large tab id `1674801485` → rule ids stay small (`≤ 10`).
  - `disable(7)` → `removeRuleIds` `[1,2,3]`, tab 8 untouched, returns `true`; `disable(99)` → `false`, no rule call, no throw.
  - **Restart:** a new `Deps` instance whose stored state is `{simTabs: {'7': {base: 1, device: d}}, nextBase: 4}` → `entryFor(7)` returns the entry and `disable(7)` works, with no prior `enable` in this instance.
  - `readState` with stored `undefined`, `{}`, `{simTabs: 'x', nextBase: 'y'}` → `{simTabs: {}, nextBase: 1}`.
  - `reconcile(deps, [8])` with tabs 7 and 8 tracked → removes 7 only, returns `[7]`.
  - If `updateSessionRules` rejects inside `enable`, the tab is **not** left tracked and the error propagates.
- [ ] **Step 2:** Run → FAIL. **Step 3:** Implement `lifecycle.ts`. **Step 4:** Run → PASS.
- [ ] **Step 5: Wire `index.ts`** (real `Deps` over `chrome.declarativeNetRequest` and `chrome.storage.session` key `ff`):
  - `chrome.action.onClicked(tab)`: no `tab.id` → return. If tracked → `disable`, `chrome.tabs.reload`. Else if `canSimulate(tab.url)` → pick the device (`prefs.lastDeviceId` looked up in catalogue + custom devices, falling back to the first `phone` in the catalogue), `enable`, `chrome.tabs.reload`. Else → do nothing.
  - `chrome.tabs.onUpdated`: when `info.status` is `'loading'` or `'complete'` and the tab is tracked and `canSimulate(tab.url)` → `chrome.scripting.executeScript({target: {tabId}, files: ['overlay.js']})`, swallowing errors. The overlay guards against double injection itself (Task 8).
  - `chrome.tabs.onRemoved` → `disable`. `chrome.runtime.onStartup` and `onInstalled` → `reconcile` with ids from `chrome.tabs.query({})`.
  - `chrome.runtime.onMessage`: ignore unless `sender.id === chrome.runtime.id` and `sender.tab?.id` is a number. `sim/*` messages are honoured only from `sender.frameId === 0` of a tracked tab. `sim/hello` → reply `{device}`. `sim/apply-device` → `validateDevice` first (reject invalid with `{ok:false}`), `enable`, persist `prefs.lastDeviceId`, reply. `sim/exit` → `disable`, then `tabs.update(tabId, {url})` if `canSimulate(url)` else `tabs.reload`. `sim/go` → `chrome.tabs.sendMessage(tabId, msg)`. `frame/am-i-sim` → reply `{sim: tracked}`. `frame/navigated` → `chrome.tabs.sendMessage(tabId, msg, {frameId: 0})`, swallowing errors. Async replies return `true` from the listener.
- [ ] **Step 6:** `npm run typecheck && npm test && npm run build` → PASS. Commit `feat: service worker lifecycle, rules and relay`.

---

### Task 6: Settings storage

**Files:** Create `src/storage/settings.ts`; Test `tests/storage/settings.test.ts`.

**Interfaces — Produces:**

```ts
export interface Prefs { lastDeviceId: string | null; zoom: number | 'fit'; theme: 'light' | 'dark'; orientation: Orientation; }
export interface Store { get(key: string): Promise<unknown>; set(key: string, value: unknown): Promise<void>; }
export const chromeLocalStore: Store;      // over chrome.storage.local
export function createSettings(store: Store): {
  getCustomDevices(): Promise<Device[]>;
  saveCustomDevice(input: unknown): Promise<ValidationResult>;   // create or replace by id; forces custom:true, source:'custom'
  deleteCustomDevice(id: string): Promise<void>;
  getFavourites(): Promise<string[]>;
  toggleFavourite(id: string): Promise<string[]>;
  getRecents(): Promise<string[]>;                                // newest first, max 8, unique
  pushRecent(id: string): Promise<string[]>;
  getPrefs(): Promise<Prefs>;
  setPrefs(patch: Partial<Prefs>): Promise<Prefs>;
};
export type Settings = ReturnType<typeof createSettings>;
```

Keys: `customDevices`, `favourites`, `recents`, `prefs`. Defaults: `{lastDeviceId: null, zoom: 'fit', theme: 'dark', orientation: 'portrait'}`. A custom device saved without an `id` gets `custom-` + 8 random lowercase alphanumerics; without a `frame` gets `{style: 'plain', radius: 24, bezel: 12, statusBar: 0}`; without `brand` gets `'Custom'`; without `year` gets the current year. Maximum 50 custom devices.

- [ ] **Step 1: Failing tests** with an in-memory `Store`:
  - Save valid custom → `ok`, listed, `custom === true`, `source === 'custom'`, id matches `/^custom-[a-z0-9]{8}$/`.
  - Save invalid (`width: 0`) → `ok: false`, nothing stored.
  - Save with an existing id → replaced, count unchanged. 51st new save → `ok: false` with an error containing `50`.
  - Delete removes it and removes its id from favourites and recents.
  - `toggleFavourite` twice → back to `[]`.
  - `pushRecent` 10 distinct ids → length 8, newest first; pushing an existing id moves it to front without duplicating.
  - **Corrupted data:** `customDevices` stored as `'garbage'` → `[]`; stored as `[validDevice, {width: 'x'}, null]` → one device, no throw; `prefs` stored as `{zoom: 'banana', theme: 7, orientation: 'sideways'}` → defaults for those fields; `prefs.zoom: 5` → `2` (clamped); `favourites` stored as `{}` → `[]`; `recents` stored as `[1, 'a', null]` → `['a']`.
- [ ] **Step 2:** Run → FAIL. **Step 3:** Implement. **Step 4:** Run → PASS. Commit `feat: settings storage`.

---

### Task 7: Frame scripts

**Files:** Create `src/content/frameConfig.ts`, `src/content/touch.ts`; Modify `src/content/main-world.ts`, `src/content/frame.ts`; Test `tests/content/frameConfig.test.ts`, `tests/content/touch.test.ts`.

**Interfaces:**
- Consumes: `ToWorker`, `ToFrame` (Task 5), `Platform` (Task 2).
- Produces:

```ts
export interface FrameConfig { ffUA: string; ffPlatform: Platform; ffTouch: boolean }
export function encodeFrameConfig(c: FrameConfig): string;            // JSON for the iframe name
export function parseFrameConfig(name: unknown): FrameConfig | null;  // null unless a JSON object with string ffUA (1–512 chars), known ffPlatform, boolean ffTouch
export function navigatorPlatformFor(p: Platform): string;            // ios 'iPhone', ipados 'iPad', android/wearos 'Linux armv81', macos 'MacIntel', windows 'Win32', watchos 'iPhone'
export function attachTouch(win: Window, opts?: { friction?: number }): () => void;   // returns detach
export const BRIDGE_MARKER = '__framefit_bridge__';
```

- [ ] **Step 1: Failing tests.**
  - `parseFrameConfig(encodeFrameConfig(c))` deep-equals `c`; returns `null` for `''`, `'hello'`, `'{}'`, `'[]'`, `'{"ffUA":5}'`, a 600-char `ffUA`, unknown platform, `undefined`, a number.
  - `attachTouch` (jsdom, fake timers): `mousedown`→`mousemove`→`mouseup` on an element dispatch `touchstart`, `touchmove`, `touchend` on that element with matching `clientX/clientY` (skip the assertion body if `TouchEvent` is undefined in jsdom, but then assert no throw); dragging the mouse **up** by 60px inside a scrollable container **increases** that container's `scrollTop` by 60 (content follows the finger); the `click` following a drag over 5px is cancelled (`defaultPrevented` and not seen by a bubbling listener); a press-release under 5px lets `click` through; `mousemove` with no button down dispatches nothing; `mousedown` on `input`, `textarea`, `select`, or inside `[contenteditable="true"]` does not start a drag; right-button `mousedown` does not start a drag; after `detach()`, none of the above happens.
- [ ] **Step 2:** Run → FAIL. **Step 3:** Implement `frameConfig.ts` and `touch.ts`. Scroll target: nearest ancestor with `overflow-y` auto/scroll and scrollable content, else `document.scrollingElement`. Inertia: after release keep scrolling by the last velocity, multiplied by `friction` (default `0.95`) each animation frame, stopping under 0.5px/frame or on the next `mousedown`.
- [ ] **Step 4: `main-world.ts`:** return unless `window !== window.top` and `parseFrameConfig(window.name)` is non-null. Define getters on `Navigator.prototype` for `userAgent`, `platform` (`navigatorPlatformFor`), `maxTouchPoints` (5 when `ffTouch`, else unchanged), `vendor` (`'Apple Computer, Inc.'` for ios/ipados/watchos/macos, `'Google Inc.'` otherwise). Wrap `history.pushState` / `replaceState` to post `{[BRIDGE_MARKER]: 'nav'}` to `window` after calling the original. Post `{[BRIDGE_MARKER]: 'ready'}` on `DOMContentLoaded` and `load`. Never touch `devicePixelRatio`. Any failure is swallowed; the page must keep working.
- [ ] **Step 5: `frame.ts`:** return if `window === window.top`. Ask `frame/am-i-sim` once; while waiting, queue. If not sim, do nothing further. If sim: `attachTouch(window)` when `matchMedia('(hover: hover)').matches` (i.e. the real input is a mouse); append a `<style>` hiding scrollbars; send `frame/navigated` (`top: window.parent === window.top`) on bridge `ready`/`nav` messages (accept only `event.source === window`), `pageshow`, `popstate`, `hashchange`; handle `sim/go` only when `top` (`history.back()`, `history.forward()`, `location.reload()`). All `chrome.runtime` calls are wrapped so an invalidated extension context does not throw into the page.
- [ ] **Step 6:** `npm run typecheck && npm test && npm run build` → PASS. Commit `feat: frame scripts for UA override, touch and navigation reports`.

---

### Task 8: Overlay — stage, device, iframe, toolbar

**Files:** Create `src/overlay/state.ts`, `src/overlay/dom.ts`, `src/overlay/icons.ts`, `src/overlay/styles.ts`, `src/overlay/stage.ts`, `src/overlay/toolbar.ts`; Modify `src/overlay/index.ts`; Test `tests/overlay/state.test.ts`, `tests/overlay/stage.test.ts`, `tests/overlay/toolbar.test.ts`.

**Interfaces:**
- Consumes: Tasks 2, 3, 5, 6, 7 (`encodeFrameConfig`).
- Produces:

```ts
// state.ts
export interface SimState { device: Device; orientation: Orientation; zoom: number | 'fit'; url: string; host: string; panelOpen: boolean; popover: 'none' | 'info' | 'zoom'; frameKey: number; }
export type Action =
  | { type: 'set-device'; device: Device } | { type: 'rotate' } | { type: 'set-zoom'; zoom: number | 'fit' }
  | { type: 'frame-navigated'; url: string } | { type: 'reload-frame' }
  | { type: 'toggle-panel' } | { type: 'close-panel' } | { type: 'toggle-popover'; popover: 'info' | 'zoom' };
export function initialState(device: Device, url: string, prefs: Prefs): SimState;
export function reduce(s: SimState, a: Action): SimState;
// dom.ts
export function h<K extends keyof HTMLElementTagNameMap>(tag: K, props?: Record<string, unknown>, kids?: (Node | null | undefined)[]): HTMLElementTagNameMap[K];
export function svgIcon(paths: string[], size?: number): SVGSVGElement;   // aria-hidden, stroke currentColor
export function sheet(css: string): CSSStyleSheet;
// stage.ts
export interface StageHandle { el: HTMLElement; update(s: SimState, available: Size): void; frame(): HTMLIFrameElement; }
export function createStage(dispatch: (a: Action) => void, onGo: (a: 'back' | 'forward' | 'reload') => void): StageHandle;
export const IFRAME_SANDBOX = 'allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox allow-modals allow-downloads allow-presentation allow-pointer-lock';
// toolbar.ts
export function createToolbar(dispatch: (a: Action) => void, onClose: () => void): { el: HTMLElement; update(s: SimState): void };
```

`frameKey` increments on `set-device` and `reload-frame`; the stage creates a **new** iframe whenever `frameKey` changes (name set before attach), and only resizes the existing one otherwise.

- [ ] **Step 1: Failing tests.**
  - `reduce`: `rotate` flips orientation and is a no-op when `canRotate` is false; `set-device` replaces the device, bumps `frameKey`, closes the panel, and resets orientation to portrait if the new device cannot rotate; `reload-frame` bumps `frameKey` only; `frame-navigated` sets `url` and `host` (host unchanged if the URL does not parse) and does **not** bump `frameKey`; `set-zoom` with `NaN` → `1`, with `'fit'` → `'fit'`; `toggle-panel` closes any popover; `toggle-popover` closes the panel and toggles the same popover off on second dispatch.
  - `createStage` (jsdom): after `update`, the iframe's `width`/`height` style equal `pageViewport`; its `name` parses with `parseFrameConfig` to the device's UA; its `sandbox` attribute equals `IFRAME_SANDBOX` and does not contain `allow-top-navigation`; its `src` equals `state.url`; a second `update` with the same `frameKey` and a new orientation keeps the **same** iframe element; an `update` with a higher `frameKey` yields a **different** iframe element whose `name` was set before it was connected (assert via a `MutationObserver` or by checking `name` at connection); the status bar is present in portrait and absent in landscape; the clock text matches `/\d{1,2}:\d{2}/`; clicking Back calls `onGo('back')`; clicking Reload dispatches `reload-frame`; the host label shows `state.host`.
  - `createToolbar`: buttons with accessible names `Close device view`, `Devices`, `Device details`, `Rotate`, `Zoom`, in that order; Rotate is `disabled` when `canRotate` is false; Devices has `aria-pressed="true"` when `panelOpen`; Close calls `onClose`; there is no screenshot or video button.
- [ ] **Step 2:** Run → FAIL. **Step 3:** Implement `state.ts`, `dom.ts`, `icons.ts` (original simple stroke icons), `styles.ts`, `stage.ts`, `toolbar.ts`. Layout follows spec section 0: dark stage `#262626`; device centred, scaled by `fitScale(outerSize, available)` when zoom is `'fit'` else `clampZoom(zoom)`, with the wrapper sized to the scaled box so it centres correctly; status bar with live clock (updates every 15s), signal, wifi, battery; floating browser bar near the bottom of the screen with Back, host label, Reload, More (More is inert in v1 and `aria-disabled`); toolbar at the right edge. Info popover lists name, brand, screen size, page viewport, pixel ratio with the note "Shown for reference. Not emulated.", User-Agent, and the three known limits in one sentence each. Zoom popover offers Fit, 50%, 75%, 100%, 125%, 150%.
- [ ] **Step 4:** Run → PASS.
- [ ] **Step 5: `index.ts`.** Guard: if `window.__framefitOverlay` is set, return; set it. Return if `window !== window.top`. Ask `sim/hello`; if it fails or returns no device, clear the guard and return (page stays normal). Load prefs via `createSettings(chromeLocalStore)`. On `DOMContentLoaded` (or now if already past it) take over: remember `document.title`, `document.documentElement.replaceChildren(head, body)`, restore the title, set `overflow: hidden` and the stage background on `<html>`, append a host `<div>` with an open shadow root holding stage and toolbar. Re-render on every dispatch and on window `resize`. Persist `zoom` and `orientation` to prefs when they change. On `set-device`: send `sim/apply-device` and wait for `{ok: true}` **before** bumping `frameKey` (rules must match the device before the frame loads); on `{ok:false}` keep the old device. Listen for `frame/navigated` with `top: true` → dispatch and set `document.title`. `Escape` closes the panel or popover. Keyboard: `Alt+R` rotate, `Alt+X` close.
- [ ] **Step 6: Close and invalidated context.** `onClose` sends `sim/exit` with `state.url`. Every `chrome.runtime.sendMessage` goes through one helper that catches errors; if the helper detects an invalidated context (throw, or `chrome.runtime?.id` undefined) during Close, it runs `location.reload()` instead, so the user always gets back to a normal page. Test this helper in `tests/overlay/state.test.ts` or a new `tests/overlay/runtime.test.ts`: with a `sendMessage` that throws, `safeSend` resolves to `null` and the `onFail` callback runs once.
- [ ] **Step 7:** `npm run typecheck && npm test && npm run build` → PASS. Commit `feat: overlay stage, device view and toolbar`.

---

### Task 9: Device panel and custom device dialog

**Files:** Create `src/overlay/deviceFilter.ts`, `src/overlay/panel.ts`, `src/overlay/customDialog.ts`; Modify `src/overlay/index.ts`, `src/overlay/styles.ts`; Test `tests/overlay/deviceFilter.test.ts`, `tests/overlay/panel.test.ts`, `tests/overlay/customDialog.test.ts`.

**Interfaces:**
- Consumes: `Settings` (Task 6), `validateDevice`, `userAgentFor` (Task 2), `Action`, `SimState`, `h` (Task 8).
- Produces:

```ts
export interface Group { key: string; label: string; devices: Device[] }
export function groupDevices(all: Device[], opts: { query: string; favourites: string[]; recents: string[] }): Group[];
export function createPanel(deps: { settings: Settings; catalogue: Device[]; dispatch(a: Action): void; openCustom(existing: Device | null): Promise<Device | null> }): { el: HTMLElement; update(s: SimState): Promise<void> };
export function openCustomDialog(root: ShadowRoot | HTMLElement, existing: Device | null, settings: Settings): Promise<Device | null>;
export function readForm(form: HTMLFormElement): Record<string, unknown>;
```

Group order and labels: `Favourites`, `Recent`, `Custom`, `Android Phones`, `iPhones`, `Tablets`, `Desktops`, `Watches`. Phones split by platform (`android` → Android Phones, `ios` → iPhones). Inside a group: by `year` descending, then `name` A–Z. Empty groups are omitted. Search matches `name` and `brand` case-insensitively, and a bare number against `width`; while a query is active, Favourites and Recent are hidden.

- [ ] **Step 1: Failing tests.**
  - `groupDevices`: order and labels as above; an android phone and an iphone land in different groups; query `'pix'` → only matches; query `'393'` matches by width; no matches → `[]`; a favourite id that no longer exists is ignored; whitespace-only query behaves as empty.
  - `createPanel` (jsdom, in-memory settings): renders one card `<button>` per device with the device name and `width × height`; the current device's card has `aria-current="true"`; clicking a card dispatches `set-device` with that device and calls `pushRecent`; the star control on a card toggles the favourite without dispatching `set-device`; typing in the search input filters cards; custom device cards show Edit and Delete controls, catalogue cards do not; Delete asks for confirmation inside the panel (no `window.confirm`) and removes the device only when confirmed; an "Add custom device" card calls `openCustom(null)`.
  - `openCustomDialog`: submitting width `0` shows an error message associated with the width field (`aria-describedby`) and does not resolve; submitting valid values resolves with a device whose `custom === true`; choosing the Android preset fills the User-Agent field with `userAgentFor('android')`; Cancel resolves `null`; editing an existing device pre-fills every field and keeps its `id`.
- [ ] **Step 2:** Run → FAIL. **Step 3:** Implement. Panel: white card grid as in spec section 0, anchored left of the toolbar, scrollable, closes on outside click and `Escape`. Dialog fields: name, width, height, pixel ratio (hint "Shown for reference. Not emulated."), category, platform preset, User-Agent. Use a `<dialog>` element inside the shadow root when `showModal` exists, else a plain positioned `<div role="dialog" aria-modal="true">`. **Step 4:** Run → PASS.
- [ ] **Step 5:** Wire into `index.ts`: catalogue = `validateCatalogue(devicesJson).devices`; panel visible when `panelOpen`. `npm run typecheck && npm test && npm run build` → PASS. Commit `feat: device panel and custom devices`.

---

### Task 10: Device frames

**Files:** Create `src/overlay/deviceFrame.ts`; Modify `src/overlay/stage.ts`, `src/overlay/styles.ts`; Test `tests/overlay/deviceFrame.test.ts`.

**Interfaces:**
- Consumes: `Device.frame`, `FrameStyle` (Task 2), geometry (Task 3), `h` (Task 8).
- Produces: `export function applyFrame(deviceEl: HTMLElement, screenEl: HTMLElement, device: Device, o: Orientation): void` — sets `data-frame`, `data-orientation`, CSS custom properties `--radius`, `--bezel`, and adds or removes decoration elements. Called by `stage.update`.

Original drawings only — do not trace or reference any vendor's or Mobile FIRST's mockup artwork. Generic shapes: `island` (floating pill with camera dot), `notch` (top centre notch), `punch-hole` (centre dot), `home-button` (flat screen corners, thick top band, chin with round button), `tablet` (even bezel), `laptop` (screen plus a base bar below), `monitor` (screen plus neck and foot), `watch` (rounded square plus strap stubs above and below), `plain` (rounded border). Phones get side-button stubs in portrait.

- [ ] **Step 1: Failing tests:** for each `FrameStyle`, `applyFrame` sets `data-frame` to that style and `--radius` / `--bezel` to the device's values with `px`; decoration elements are `aria-hidden="true"`; switching a device from `island` to `tablet` on the same elements leaves **no** island element behind; in landscape, phone cut-outs are not rendered and `data-orientation` is `landscape`; `laptop` and `monitor` add their base element and `outerSize`-independent decorations do not change the iframe size (iframe size still equals `pageViewport`); calling `applyFrame` twice with the same input leaves exactly one of each decoration.
- [ ] **Step 2:** Run → FAIL. **Step 3:** Implement; replace the stage's built-in frame drawing with `applyFrame`. **Step 4:** Run → PASS.
- [ ] **Step 5:** `npm run typecheck && npm test && npm run build` → PASS. Commit `feat: drawn device frames`.

---

### Task 11: Device catalogue research

**Files:** Modify `src/devices/devices.json`; Create `docs/device-sources.md`.

- [ ] **Step 1:** Draft the target list in `docs/device-sources.md`: about 70 phones (recent flagship and mid-range across Apple, Samsung, Google, Xiaomi, OnePlus, Motorola, Oppo, Vivo, Huawei, Honor, Nothing, Sony, Infinix/Tecno, plus foldables folded and unfolded), about 5 tablets, about 12 laptop/desktop sizes, 1 watch. Chosen for market relevance, not copied from any other product's list.
- [ ] **Step 2:** For each device find the CSS viewport and pixel ratio. Accepted sources: manufacturer pages (physical resolution; viewport = resolution ÷ pixel ratio), Chrome DevTools' device list, independent viewport databases. Record the URL(s) in `docs/device-sources.md` and one in the device's `source`. Prefer two agreeing sources; where two disagree, record both and use the manufacturer-derived value.
- [ ] **Step 3:** A device with no source is not added. Do not estimate. Do not fill gaps from memory. `userAgent` comes from `userAgentFor(platform)`. `frame` values (style, radius, bezel, statusBar) are drawing parameters chosen by eye per device family, not specs.
- [ ] **Step 4:** Add in batches of about 25; after each batch `npm test` must pass; commit `feat: device catalogue batch N`.
- [ ] **Step 5:** In `docs/device-sources.md`, state the final count against 89 and list every device dropped for lack of a source.

---

### Task 12: Hardening and store package

**Files:** Create `docs/manual-test-checklist.md`, `docs/store/listing.md`, `docs/store/privacy-policy.md`, `docs/store/permissions.md`, `README.md`; delete `spike/` except `FINDINGS.md`, moved to `docs/spike-findings.md`.

- [ ] **Step 1:** `manual-test-checklist.md`, each line with its expected result: static site; React SPA; local dev server; a site sending `X-Frame-Options: DENY`; a site with CSP `frame-ancestors`; a site with a login (stays logged in inside the frame); `chrome://extensions` (icon click does nothing, no error); two simulated tabs with different devices (each frame's Network panel shows its own User-Agent); service worker stopped mid-session then navigate; extension reloaded while a tab is simulated then Close; device switch; rotate; zoom; drag scroll on a carousel; custom device create/edit/delete persists across reload; keyboard-only use of toolbar and panel.
- [ ] **Step 2: Security check in the checklist:** with a simulated tab open, a header-protected site in a normal tab still shows `X-Frame-Options` / CSP in DevTools and sends the desktop User-Agent. After closing every simulated tab, `chrome.declarativeNetRequest.getSessionRules()` in the worker console returns `[]`.
- [ ] **Step 3:** `permissions.md`: one line of justification per permission, and the plain statement that framing restrictions and Content-Security-Policy headers are removed only in tabs where the user has turned the device view on, and restored when it is closed.
- [ ] **Step 4:** `listing.md`: short description, feature list, and the known limits (pixel ratio not emulated; rendering engine is Chrome's; pages without a viewport meta lay out at device width; scripts inside nested frames see the desktop User-Agent). `privacy-policy.md`: no data collected or transmitted; settings stay in the browser.
- [ ] **Step 5:** `README.md`: build, load unpacked, test, minimum Chrome version, architecture in ten lines.
- [ ] **Step 6:** `npm run typecheck && npm test && npm run build` → all pass. Commit `chore: store package and test checklist`.
