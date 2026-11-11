# Realistic Device Frames and Platform Screen UI — Plan

**Goal:** Replace the generic frames with detailed, original SVG drawings per device family, and draw platform-correct screen UI (iOS / Android / iPadOS) with a page viewport that matches a real phone.

**Decided by the owner (2026-11-10):**
- Frames are original SVG drawn per model family. No photographs, no press images, no copying of any product's mockups.
- Screen UI matches the platform. iPhone shows the iOS status bar and Safari's floating bottom bar. Android shows its status bar, a Chrome top bar and a gesture bar. iPad shows the iPadOS status bar and a Safari top bar.
- The page viewport shrinks for the bars, like on a real phone.
- About 20 families cover all 82 devices. Each device chooses its family and has its own size and colour.
- Approved look: the throwaway mockup with an iPhone Pro (metal edge, Dynamic Island, side buttons) and a Galaxy S Ultra (flat titanium edge, centre punch-hole). The visual reference implementation is `docs/superpowers/plans/2026-11-10-frames-mockup.html`.

**Constraints:** All existing Global Constraints in `2026-11-10-framefit-device-simulator.md` still apply:
- The overlay UI stays in a closed shadow root.
- Styling uses constructed stylesheets. SVG must be built with `createElementNS`, never with `innerHTML`.
- No network and no images.

## Task A — Platform screen UI and viewport

**Files:**
- Modify: `src/devices/types.ts`, `src/devices/validate.ts`, `src/sim/geometry.ts`, `src/overlay/stage.ts`, `src/overlay/styles.ts`.
- Create: `src/overlay/screenUi.ts`.
- Tests: the matching files under `tests/`.

**Interfaces:**
- `export type ScreenUi = 'ios' | 'ios-home' | 'ipados' | 'android' | 'none'`.
- `export function screenUiFor(device): ScreenUi` in geometry.ts:
  - ios phones with `frame.style` `home-button` → `ios-home`;
  - other ios phones → `ios`;
  - ipados → `ipados`;
  - android and wearos phones and tablets → `android`;
  - desktop, watch and custom devices whose style is `plain` → `none`.
- `export interface Insets { top: number; bottom: number }`.
- `export function uiInsets(device, o): Insets` returns the px the page loses at the top and bottom:

  | ScreenUi | Portrait | Landscape |
  |---|---|---|
  | `ios` | top = `frame.statusBar`, bottom = 0 (Safari's bar floats over the page) | top 0, bottom 0 |
  | `ios-home` | top = `frame.statusBar` (20), bottom = 0 | 0, 0 |
  | `ipados` | top = 24 (status bar) + 50 (Safari top bar) = 74, bottom 0 | same |
  | `android` | top = `frame.statusBar` + 56 (Chrome top bar), bottom = 24 (gesture bar) | top = 56, bottom = 0 |
  | `none` | 0, 0 | 0, 0 |

- `pageViewport` becomes `screen − insets` and drops the old `CHIN` subtraction. A home-button iPhone's chin is now part of the drawn body, outside the screen.
- `chinHeight` and `CHIN` are removed, and every reader is updated.

**Screen UI elements**, built in `screenUi.ts` and laid out over or around the iframe by `stage.ts`. Match the approved mockup:
- **iOS status bar:**
  - Time "9:41" in the left ear, using the live clock (keep the existing clock).
  - Signal, Wi-Fi and a battery glyph on the right.
  - Font is semibold, 17px on island and notch phones, 15px on `ios-home`.
- **Safari floating bar** (`ios` and `ios-home`): back button, URL pill showing the host with a reload icon, and a "more" button. Glass background, sitting about 26px above the bottom.
- **Home indicator** (`ios` only): a 140×5 pill, 8px from the bottom.
- **Android status bar:**
  - Time on the left in the platform UI font, about 14px.
  - Wi-Fi, signal and "battery %" on the right.
  - White background in light mode.
- **Chrome top bar**, 56px:
  - Home icon, then an omnibox pill showing the host, then a tab-count square, then a vertical "more" menu.
  - Clicking the home icon does nothing in v1 and is marked `aria-disabled`.
  - The omnibox is display only.
- **Gesture bar:** 24px with a 108×4 pill.
- **iPadOS status bar:** 24px, with time and date on the left and the icons on the right.
- **iPadOS Safari top bar:** 50px, with back and forward buttons, a centred URL pill showing the host, and a reload icon.
- Existing behaviour is kept and moves onto the new controls:
  - Back sends `sim/go back` (and Forward sends `forward` on iPadOS).
  - Reload dispatches `reload-frame`.
  - The host label updates on `frame-navigated`.
- **Landscape:**
  - `ios`: no status bar and no home indicator. Safari's bar is a compact floating pill at the bottom.
  - `android`: Chrome top bar only.

**Tests:**
- `uiInsets` and `pageViewport` return the values in the table above for one device of each `ScreenUi`, in both orientations.
- `screenUiFor` maps one device per branch correctly.
- Stage, in jsdom:
  - Android shows the Chrome bar and the gesture bar, and no Safari bar.
  - iOS shows the Safari bar and no Chrome bar.
  - iPad shows the Safari top bar.
  - The iframe size equals `pageViewport`, and the `allow` and `name` behaviour is unchanged.
  - The Back and Reload controls still work on every platform.

## Task B — Device body families

**Files:**
- Create: `src/overlay/bodies/` with one module per family group, plus `index.ts` exporting `drawBody`.
- Modify: `src/devices/types.ts`, `src/devices/validate.ts`, `src/devices/devices.json`, `src/overlay/deviceFrame.ts`, `src/overlay/stage.ts`, `src/overlay/styles.ts`.
- Tests: the matching files under `tests/`.

**Data model:**
- `frame` gains:
  - `family: FrameFamily`;
  - `color?: string`, a CSS colour for the metal or edge, matched against `/^#[0-9a-f]{6}$/i`.
- `FrameFamily` is a string union. Its starting set is listed below; adjust it if a group needs splitting:
  - Apple phones: `iphone-pro`, `iphone`, `iphone-notch`, `iphone-home`.
  - Pixel: `pixel`, `pixel-hole-left`.
  - Samsung: `galaxy-ultra`, `galaxy-s`, `galaxy-a`, `galaxy-flip`, `galaxy-fold-open`.
  - Other Android: `android-hole-left`, `android-hole-centre`, `android-waterdrop`, `android-notch-wide`, `android-no-cutout`.
  - Apple tablets and computers: `ipad-pro`, `ipad`, `macbook-notch`, `macbook`.
  - Generic and watch: `laptop`, `monitor`, `apple-watch`.
  - Custom devices: `plain`.
- `style` is kept for the existing layout code, or derived from the family. Pick one approach and keep the two consistent.
- The validator accepts only known families and validates `color`.
- A custom device with no family defaults to `plain`.

**Drawing (`drawBody(device, orientation): { svg: SVGSVGElement; screen: { x, y, width, height, radius }; extent }`).** Follow the approved mockup's method:
- An outer metal edge: a rounded rect with a linear gradient built from `frame.color`, lighter and darker stops generated from it, plus a 1.5px inner highlight stroke.
- A black glass bezel inset.
- The screen opening.
- The cut-out drawn over the screen: Dynamic Island 126×37 with a lens; iPhone notch with speaker and camera; punch-hole centre or top-left with its diameter; waterdrop; wide notch; or none.
- Side buttons drawn as small gradient rects outside the body, at positions typical of the family. Left side for iPhone action and volume buttons; right side for power, plus the camera-control button on iPhone 16 and later Pro and base models.
- The `iphone-home` body has a thick top band with speaker and camera, a chin with a round home button, and flat screen corners.
- `galaxy-ultra` has squarer corners.
- Laptops draw a lid with the screen, a webcam dot (and the notch on `macbook-notch`), and a base. Monitors draw a stand. The watch draws a crown and side button.
- The returned `extent` replaces the CSS-percentage `decorationExtent` coupling. The fit calculation in `stage.ts` uses the real drawn bounds.
- In landscape, rotate the drawing so buttons and cut-outs move to the correct edges. The status bar and other platform UI follow Task A.
- Corner radius, bezel thickness and cut-out sizes are drawing parameters chosen by eye from public product photos. They are not specs and need no sources. Do not trace images, and do not use any image files.

**Catalogue assignment:**
- Give every one of the 82 devices a `family` and a `color` (a typical finish colour for that model, such as natural titanium or black).
- Cut-out position is a visible claim, so for each Android model take it from a page you fetch (spec or review pages state "centred punch-hole" or "top-left punch-hole"). Record the URL in `docs/device-sources.md`, in a new "Front design" column.
- If a model's front design cannot be confirmed, use `android-hole-centre` and mark it "unverified" in the doc.

**Tests:**
- `drawBody` returns an SVG and a screen rect for every family in both orientations, and each screen rect's width and height equal the device's `screenSize`.
- Cut-out elements exist for families that have one and are absent for `android-no-cutout`.
- `extent` is non-negative, and is larger for `laptop` and `monitor` than for phones.
- Every catalogue device has a known family and a valid colour.
- No SVG is created with `innerHTML` (assert through a source grep test, or the existing build test).

**Verification (controller):** build, then screenshot one device per family in Edge, in both orientations.
