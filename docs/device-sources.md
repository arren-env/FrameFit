# FrameFit device sources

Every device below was checked against pages fetched while building this catalogue (Task 11). The first source listed is the one stored in the device's `source` field. Where several sources are listed, they agree on width, height and pixel ratio unless the Notes column says otherwise.

## Source key

| Key | Page | Used for |
|---|---|---|
| A | https://raw.githubusercontent.com/ChromeDevTools/devtools-frontend/main/front_end/models/emulation/EmulatedDevices.ts | Chrome DevTools device list: viewport and pixel ratio, no years |
| B | https://yesviz.com/devices.php | yesviz.com device table: viewport, pixel ratio, year (the table's own "Year" column) |
| C | https://www.ios-resolution.com/ | ios-resolution.com: Apple logical size, scale and release year |
| D | https://screensizechecker.com/devices/android-viewport-sizes | screensizechecker.com: viewport and pixel ratio, page marks values as unverified references, no years |
| E | https://yesviz.com/viewport/ | yesviz.com viewport page: viewport and pixel ratio, no years |
| F | https://blisk.io/devices | Blisk device list: viewport and pixel ratio, no years |
| S | https://gs.statcounter.com/screen-resolution-stats/desktop/worldwide | StatCounter desktop resolution share |

Years come from the page that states them (C for Apple, B for the rest). Keys B and E are two pages of the same site, so they are not fully independent. Entries marked "single source" were found on one page only and not contradicted by any other page fetched.

Method notes:
- Width and height are portrait CSS px for phones, tablets and the watch; landscape as sold for laptops and monitors. Foldables are listed unfolded where the source gives that state.
- Pixel ratio is display-only information in FrameFit. For the generic StatCounter sizes the page gives a resolution but no pixel ratio; 1 is an assumption, not a sourced value. (laptop-hidpi has a DevTools-sourced ratio of 2.)
- The six Generic sizes have no release year; their `year` field is omitted (shown as — below).
- Generic sizes: pixel ratio 1 is an ASSUMPTION, not a sourced value. It is display only and is not emulated.
- `frame` values are drawing parameters chosen per device family, not specs.
- Front design: the drawn body family. For Android phones the cut-out position (centred or top-left punch-hole, waterdrop, notch, none) is a visible claim, so each one cites a review page found by web search on 2026-11-10. The statement was read from the search result text for that page; the pages were not opened in full, because several review sites refuse automated fetches. Galaxy Z Flip 7 could not be confirmed and is marked unverified; it is drawn with the default centred punch-hole. Rows marked "weak" or "sources conflict" carry a lower level of confidence; the Galaxy Z Fold2 row rests on a single source. Apple, laptop, monitor and watch families are not sourced claims. Corner radius, bezel, colour and button positions are drawing parameters chosen by eye, not specs.
- `userAgent` is the string from `userAgentFor(platform)`.

## Phones

| Device | Width × Height | Pixel ratio | Year | Sources | Notes | Front design |
|---|---|---|---|---|---|---|
| iPhone 15 Pro | 393 × 852 | 3 | 2023 | [A](https://raw.githubusercontent.com/ChromeDevTools/devtools-frontend/main/front_end/models/emulation/EmulatedDevices.ts) [C](https://www.ios-resolution.com/) [B](https://yesviz.com/devices.php) | year from C | `iphone-pro` |
| Pixel 7 | 412 × 915 | 2.625 | 2022 | [A](https://raw.githubusercontent.com/ChromeDevTools/devtools-frontend/main/front_end/models/emulation/EmulatedDevices.ts) [B](https://yesviz.com/devices.php) [F](https://blisk.io/devices) [D](https://screensizechecker.com/devices/android-viewport-sizes) | year from B | `pixel`: centred punch-hole [source](https://nextpit.com/google-pixel-7-review) |
| iPhone SE | 375 × 667 | 2 | 2022 | [A](https://raw.githubusercontent.com/ChromeDevTools/devtools-frontend/main/front_end/models/emulation/EmulatedDevices.ts) [C](https://www.ios-resolution.com/) [B](https://yesviz.com/devices.php) | C lists it as iPhone SE (3rd gen), 2022 | `iphone-home` |
| iPhone 17 Pro Max | 440 × 956 | 3 | 2025 | [C](https://www.ios-resolution.com/) [B](https://yesviz.com/devices.php) |  | `iphone-pro` |
| iPhone 17 Pro | 402 × 874 | 3 | 2025 | [C](https://www.ios-resolution.com/) [B](https://yesviz.com/devices.php) |  | `iphone-pro` |
| iPhone Air | 420 × 912 | 3 | 2025 | [C](https://www.ios-resolution.com/) [B](https://yesviz.com/devices.php) |  | `iphone` |
| iPhone 17 | 402 × 874 | 3 | 2025 | [C](https://www.ios-resolution.com/) [B](https://yesviz.com/devices.php) |  | `iphone` |
| iPhone 16 Pro Max | 440 × 956 | 3 | 2024 | [C](https://www.ios-resolution.com/) [A](https://raw.githubusercontent.com/ChromeDevTools/devtools-frontend/main/front_end/models/emulation/EmulatedDevices.ts) [B](https://yesviz.com/devices.php) |  | `iphone-pro` |
| iPhone 16 Pro | 402 × 874 | 3 | 2024 | [C](https://www.ios-resolution.com/) [A](https://raw.githubusercontent.com/ChromeDevTools/devtools-frontend/main/front_end/models/emulation/EmulatedDevices.ts) [B](https://yesviz.com/devices.php) |  | `iphone-pro` |
| iPhone 16 Plus | 430 × 932 | 3 | 2024 | [C](https://www.ios-resolution.com/) [A](https://raw.githubusercontent.com/ChromeDevTools/devtools-frontend/main/front_end/models/emulation/EmulatedDevices.ts) [B](https://yesviz.com/devices.php) |  | `iphone` |
| iPhone 16 | 393 × 852 | 3 | 2024 | [C](https://www.ios-resolution.com/) [A](https://raw.githubusercontent.com/ChromeDevTools/devtools-frontend/main/front_end/models/emulation/EmulatedDevices.ts) [B](https://yesviz.com/devices.php) |  | `iphone` |
| iPhone 16e | 390 × 844 | 3 | 2025 | [C](https://www.ios-resolution.com/) [A](https://raw.githubusercontent.com/ChromeDevTools/devtools-frontend/main/front_end/models/emulation/EmulatedDevices.ts) |  | `iphone-notch` |
| iPhone 15 Pro Max | 430 × 932 | 3 | 2023 | [C](https://www.ios-resolution.com/) [A](https://raw.githubusercontent.com/ChromeDevTools/devtools-frontend/main/front_end/models/emulation/EmulatedDevices.ts) [B](https://yesviz.com/devices.php) |  | `iphone-pro` |
| iPhone 15 Plus | 430 × 932 | 3 | 2023 | [C](https://www.ios-resolution.com/) [A](https://raw.githubusercontent.com/ChromeDevTools/devtools-frontend/main/front_end/models/emulation/EmulatedDevices.ts) [B](https://yesviz.com/devices.php) |  | `iphone` |
| iPhone 15 | 393 × 852 | 3 | 2023 | [C](https://www.ios-resolution.com/) [A](https://raw.githubusercontent.com/ChromeDevTools/devtools-frontend/main/front_end/models/emulation/EmulatedDevices.ts) [B](https://yesviz.com/devices.php) |  | `iphone` |
| iPhone 14 Pro Max | 430 × 932 | 3 | 2022 | [C](https://www.ios-resolution.com/) [A](https://raw.githubusercontent.com/ChromeDevTools/devtools-frontend/main/front_end/models/emulation/EmulatedDevices.ts) [B](https://yesviz.com/devices.php) |  | `iphone-pro` |
| iPhone 14 Pro | 393 × 852 | 3 | 2022 | [C](https://www.ios-resolution.com/) [A](https://raw.githubusercontent.com/ChromeDevTools/devtools-frontend/main/front_end/models/emulation/EmulatedDevices.ts) [B](https://yesviz.com/devices.php) |  | `iphone-pro` |
| iPhone 14 Plus | 428 × 926 | 3 | 2022 | [C](https://www.ios-resolution.com/) [A](https://raw.githubusercontent.com/ChromeDevTools/devtools-frontend/main/front_end/models/emulation/EmulatedDevices.ts) [B](https://yesviz.com/devices.php) |  | `iphone-notch` |
| iPhone 14 | 390 × 844 | 3 | 2022 | [C](https://www.ios-resolution.com/) [A](https://raw.githubusercontent.com/ChromeDevTools/devtools-frontend/main/front_end/models/emulation/EmulatedDevices.ts) [B](https://yesviz.com/devices.php) |  | `iphone-notch` |
| iPhone 13 Pro Max | 428 × 926 | 3 | 2021 | [C](https://www.ios-resolution.com/) [B](https://yesviz.com/devices.php) |  | `iphone-notch` |
| iPhone 13 Pro | 390 × 844 | 3 | 2021 | [C](https://www.ios-resolution.com/) [B](https://yesviz.com/devices.php) |  | `iphone-notch` |
| iPhone 13 | 390 × 844 | 3 | 2021 | [C](https://www.ios-resolution.com/) [B](https://yesviz.com/devices.php) |  | `iphone-notch` |
| iPhone 12 Pro Max | 428 × 926 | 3 | 2020 | [C](https://www.ios-resolution.com/) [B](https://yesviz.com/devices.php) |  | `iphone-notch` |
| iPhone 12 Pro | 390 × 844 | 3 | 2020 | [C](https://www.ios-resolution.com/) [A](https://raw.githubusercontent.com/ChromeDevTools/devtools-frontend/main/front_end/models/emulation/EmulatedDevices.ts) [B](https://yesviz.com/devices.php) |  | `iphone-notch` |
| iPhone 12 | 390 × 844 | 3 | 2020 | [C](https://www.ios-resolution.com/) [B](https://yesviz.com/devices.php) |  | `iphone-notch` |
| iPhone 11 Pro Max | 414 × 896 | 3 | 2019 | [C](https://www.ios-resolution.com/) [B](https://yesviz.com/devices.php) |  | `iphone-notch` |
| iPhone 11 | 414 × 896 | 2 | 2019 | [C](https://www.ios-resolution.com/) [B](https://yesviz.com/devices.php) |  | `iphone-notch` |
| iPhone XR | 414 × 896 | 2 | 2018 | [C](https://www.ios-resolution.com/) [A](https://raw.githubusercontent.com/ChromeDevTools/devtools-frontend/main/front_end/models/emulation/EmulatedDevices.ts) [B](https://yesviz.com/devices.php) | year from C | `iphone-notch` |
| iPhone X | 375 × 812 | 3 | 2017 | [C](https://www.ios-resolution.com/) [B](https://yesviz.com/devices.php) | year from C | `iphone-notch` |
| iPhone 8 Plus | 414 × 736 | 3 | 2017 | [C](https://www.ios-resolution.com/) [B](https://yesviz.com/devices.php) | year from C | `iphone-home` |
| iPhone 8 | 375 × 667 | 2 | 2017 | [C](https://www.ios-resolution.com/) [B](https://yesviz.com/devices.php) | year from C | `iphone-home` |
| Galaxy S25 Ultra | 412 × 891 | 3.5 | 2025 | [B](https://yesviz.com/devices.php) [D](https://screensizechecker.com/devices/android-viewport-sizes) |  | `galaxy-ultra`: centred punch-hole [source](https://www.techradar.com/phones/samsung-galaxy-phones/samsung-galaxy-s25-ultra-review) |
| Galaxy S25+ | 412 × 891 | 3.5 | 2025 | [B](https://yesviz.com/devices.php) [D](https://screensizechecker.com/devices/android-viewport-sizes) |  | `galaxy-s`: centred punch-hole [source](https://www.fonearena.com/blog/450291/samsung-galaxy-s25-plus-review.html) |
| Galaxy S25 | 360 × 780 | 3 | 2025 | [B](https://yesviz.com/devices.php) [D](https://screensizechecker.com/devices/android-viewport-sizes) |  | `galaxy-s`: centred punch-hole [source](https://xatakaon.com/reviews/samsung-galaxy-s25-opinion-with-specs-and-price) |
| Galaxy S24 | 360 × 780 | 3 | 2024 | [B](https://yesviz.com/devices.php) [F](https://blisk.io/devices) [D](https://screensizechecker.com/devices/android-viewport-sizes) |  | `galaxy-s`: centred punch-hole [source](https://www.guidingtech.com/samsung-galaxy-s24-and-s24-plus-review/); weak: cited URL not confirmed to state the position (the cited page returned 404 when fetched on 2026-11-10) |
| Galaxy S23 | 360 × 780 | 3 | 2023 | [B](https://yesviz.com/devices.php) [F](https://blisk.io/devices) [D](https://screensizechecker.com/devices/android-viewport-sizes) |  | `galaxy-s`: centred punch-hole [source](https://www.techradar.com/reviews/samsung-galaxy-s23) |
| Galaxy A36 | 412 × 918 | 2.625 | 2025 | [B](https://yesviz.com/devices.php) | single source | `galaxy-a`: centred punch-hole [source](https://www.androidauthority.com/samsung-galaxy-a36-review-3542757) |
| Galaxy A54 | 412 × 892 | 2.625 | 2023 | [B](https://yesviz.com/devices.php) | single source | `galaxy-a`: centred punch-hole [source](https://www.sammobile.com/samsung/galaxy-a54-5g/review/) |
| Galaxy Z Fold 7 (unfolded) | 984 × 1092 | 2 | 2025 | [B](https://yesviz.com/devices.php) [E](https://yesviz.com/viewport/) | two pages of one site; unfolded state inferred from the size, the page does not label it | `galaxy-fold-open`: punch-hole at the top of the right half [source](https://www.expertreviews.co.uk/technology/phones/samsung-galaxy-z-fold-7-review) |
| Galaxy Z Flip 7 | 360 × 840 | 3 | 2025 | [B](https://yesviz.com/devices.php) [E](https://yesviz.com/viewport/) | two pages of one site | `galaxy-flip`: centred punch-hole (unverified: no fetched page states the position; centre is the default) |
| Galaxy Z Fold2 (unfolded) | 884 × 1104 | 2 | 2020 | [B](https://yesviz.com/devices.php) [E](https://yesviz.com/viewport/) | two pages of one site; unfolded state inferred from the size, the page does not label it | `galaxy-fold-open`: punch-hole at the top of the right half (single source) [source](https://www.yahoo.com/lifestyle/why-samsung-galaxy-z-fold2-140500101.html) |
| Pixel 9 Pro XL | 448 × 997 | 3 | 2024 | [B](https://yesviz.com/devices.php) [A](https://raw.githubusercontent.com/ChromeDevTools/devtools-frontend/main/front_end/models/emulation/EmulatedDevices.ts) |  | `pixel`: centred punch-hole [source](https://nextpit.com/google-pixel-9-pro-xl-review) |
| Pixel 8 Pro | 448 × 997 | 3 | 2023 | [B](https://yesviz.com/devices.php) [A](https://raw.githubusercontent.com/ChromeDevTools/devtools-frontend/main/front_end/models/emulation/EmulatedDevices.ts) | F lists 448x998 | `pixel`: centred punch-hole [source](https://m.gsmarena.com/google_pixel_8_pro-review-2629p2.php) |
| Pixel 8 | 412 × 915 | 2.625 | 2023 | [B](https://yesviz.com/devices.php) [A](https://raw.githubusercontent.com/ChromeDevTools/devtools-frontend/main/front_end/models/emulation/EmulatedDevices.ts) [F](https://blisk.io/devices) [D](https://screensizechecker.com/devices/android-viewport-sizes) |  | `pixel`: centred punch-hole [source](https://www.91mobiles.com/hub/google-pixel-8-review/) |
| Pixel 8a | 412 × 915 | 2.625 | 2024 | [B](https://yesviz.com/devices.php) [A](https://raw.githubusercontent.com/ChromeDevTools/devtools-frontend/main/front_end/models/emulation/EmulatedDevices.ts) |  | `pixel`: centred punch-hole [source](https://hothardware.com/reviews/google-pixel-8a-review); weak: cited URL not confirmed to state the position (the page returned 403 when fetched on 2026-11-10) |
| Pixel 7 Pro | 412 × 892 | 3.5 | 2022 | [B](https://yesviz.com/devices.php) [F](https://blisk.io/devices) [D](https://screensizechecker.com/devices/android-viewport-sizes) |  | `pixel`: centred punch-hole [source](https://www.thurrott.com/mobile/android/277490/google-pixel-7-pro-review) |
| Pixel 7a | 412 × 915 | 2.625 | 2023 | [B](https://yesviz.com/devices.php) [F](https://blisk.io/devices) |  | `pixel`: centred punch-hole [source](https://www.91mobiles.com/hub/google-pixel-7a-review/); weak: cited URL not confirmed to state the position (the Android Authority review, fetched on 2026-11-10, says only "punch-hole") |
| Pixel 6 | 412 × 915 | 2.625 | 2021 | [B](https://yesviz.com/devices.php) [F](https://blisk.io/devices) [D](https://screensizechecker.com/devices/android-viewport-sizes) |  | `pixel`: centred punch-hole [source](https://m.gsmarena.com/google_pixel_6-review-2350p2.php); sources conflict (T3 says top-left; GSMArena and SlashGear say centred) |
| Pixel 5 | 393 × 851 | 2.75 | 2020 | [B](https://yesviz.com/devices.php) [F](https://blisk.io/devices) |  | `pixel-hole-left`: top-left punch-hole [source](https://www.androidauthority.com/google-pixel-5-review-1166768/) |
| OnePlus 13 | 412 × 905 | 3.5 | 2025 | [B](https://yesviz.com/devices.php) | single source | `android-hole-centre`: centred punch-hole [source](https://hothardware.com/reviews/oneplus-13-review) |
| OnePlus 12 | 412 × 905 | 3.5 | 2024 | [B](https://yesviz.com/devices.php) | single source | `android-hole-centre`: centred punch-hole [source](https://www.androidauthority.com/oneplus-12-review-3413973/) |
| OnePlus Nord 4 | 360 × 924 | 3 | 2024 | [B](https://yesviz.com/devices.php) | single source | `android-hole-centre`: centred punch-hole [source](https://www.uswitch.com/mobiles/reviews/oneplus-nord-4/) |
| OnePlus 10 Pro | 412 × 919 | 3.5 | 2022 | [B](https://yesviz.com/devices.php) | single source | `android-hole-left`: top-left punch-hole [source](https://hothardware.com/reviews/oneplus-10-pro-review) |
| OnePlus 9 | 412 × 915 | 2.625 | 2021 | [B](https://yesviz.com/devices.php) | single source | `android-hole-left`: top-left punch-hole [source](https://www.androidpolice.com/2021/03/23/oneplus-9-review/) |
| Xiaomi Mi 10 | 393 × 851 | 2.75 | 2020 | [B](https://yesviz.com/devices.php) [E](https://yesviz.com/viewport/) | two pages of one site | `android-hole-left`: top-left punch-hole [source](https://www.androidcentral.com/xiaomi-mi-10-review) |
| Xiaomi Mi 10T Pro | 393 × 873 | 2.75 | 2020 | [B](https://yesviz.com/devices.php) [E](https://yesviz.com/viewport/) | two pages of one site | `android-hole-left`: top-left punch-hole [source](https://www.pocket-lint.com/phones/reviews/xiaomi/154183-xiaomi-mi-10t-pro-review) |
| Redmi Note 9 Pro | 393 × 873 | 2.75 | 2020 | [B](https://yesviz.com/devices.php) [E](https://yesviz.com/viewport/) | two pages of one site | `android-hole-centre`: centred punch-hole [source](https://www.91mobiles.com/hub/xiaomi-redmi-note-9-pro-review/) |
| Redmi Note 8 Pro | 393 × 851 | 2.75 | 2019 | [B](https://yesviz.com/devices.php) [E](https://yesviz.com/viewport/) | two pages of one site | `android-waterdrop`: waterdrop notch [source](https://www.techradar.com/reviews/xiaomi-redmi-note-8-pro) |
| Huawei Mate 30 Pro | 392 × 800 | 3 | 2019 | [B](https://yesviz.com/devices.php) [E](https://yesviz.com/viewport/) | two pages of one site | `android-notch-wide`: wide notch (3D face unlock) [source](https://pocket-lint.com/phones/reviews/huawei/149451-huawei-mate-30-pro-review) |
| Huawei Mate 20 Pro | 360 × 780 | 4 | 2018 | [B](https://yesviz.com/devices.php) [E](https://yesviz.com/viewport/) | two pages of one site | `android-notch-wide`: wide notch (3D face unlock) [source](https://www.slashgear.com/huawei-mate-20-pro-review-youll-wish-you-could-get-one-17553302) |
| Huawei Nova 7i | 360 × 770 | 3 | 2020 | [B](https://yesviz.com/devices.php) [E](https://yesviz.com/viewport/) | two pages of one site | `android-hole-left`: top-left punch-hole [source](https://www.pinoytechnoguide.com/reviews/huawei-nova-7i-review) |
| Honor 9X | 360 × 780 | 3 | 2019 | [B](https://yesviz.com/devices.php) [E](https://yesviz.com/viewport/) | two pages of one site | `android-no-cutout`: no cut-out (pop-up selfie camera) [source](https://www.techadvisor.com/review/smartphones/honor-9x-3776643) |
| Honor 8X | 360 × 780 | 3 | 2018 | [B](https://yesviz.com/devices.php) [E](https://yesviz.com/viewport/) | two pages of one site | `android-notch`: narrow notch [source](https://www.techradar.com/reviews/honor-8x) |
| vivo Y20 | 385 × 854 | 1.875 | 2020 | [B](https://yesviz.com/devices.php) [E](https://yesviz.com/viewport/) | two pages of one site | `android-waterdrop`: waterdrop notch [source](https://propakistani.pk/price/reviews/vivo-y20-review/) |

## Tablets

| Device | Width × Height | Pixel ratio | Year | Sources | Notes | Front design |
|---|---|---|---|---|---|---|
| iPad Pro 13-inch | 1032 × 1376 | 2 | 2024 | [A](https://raw.githubusercontent.com/ChromeDevTools/devtools-frontend/main/front_end/models/emulation/EmulatedDevices.ts) [C](https://www.ios-resolution.com/) [B](https://yesviz.com/devices.php) | year from C | `ipad-pro` |
| iPad Pro 11-inch (M4) | 834 × 1210 | 2 | 2024 | [C](https://www.ios-resolution.com/) [B](https://yesviz.com/devices.php) |  | `ipad-pro` |
| iPad Air 11-inch (M2) | 820 × 1180 | 2 | 2024 | [C](https://www.ios-resolution.com/) [B](https://yesviz.com/devices.php) |  | `ipad` |
| iPad mini (7th gen) | 744 × 1133 | 2 | 2024 | [C](https://www.ios-resolution.com/) [B](https://yesviz.com/devices.php) |  | `ipad-mini` |
| iPad (11th gen) | 820 × 1180 | 2 | 2025 | [C](https://www.ios-resolution.com/) [B](https://yesviz.com/devices.php) |  | `ipad` |

## Laptops and desktops

| Device | Width × Height | Pixel ratio | Year | Sources | Notes | Front design |
|---|---|---|---|---|---|---|
| Laptop (HiDPI) | 1440 × 900 | 2 | — | [A](https://raw.githubusercontent.com/ChromeDevTools/devtools-frontend/main/front_end/models/emulation/EmulatedDevices.ts) | DevTools "Laptop with HiDPI screen". A generic size has no release year, so year is omitted | `laptop` |
| Monitor (Full HD) | 1920 × 1080 | 1 | — | [S](https://gs.statcounter.com/screen-resolution-stats/desktop/worldwide) | StatCounter #1 desktop resolution (27.82%). Pixel ratio 1 is an ASSUMPTION, not a sourced value (display only, not emulated); no release year, so year is omitted | `monitor` |
| MacBook Air 13-inch (M4) | 1280 × 832 | 2 | 2025 | [B](https://yesviz.com/devices.php) | single source | `macbook-notch` |
| MacBook Air 15-inch (M4) | 1440 × 932 | 2 | 2025 | [B](https://yesviz.com/devices.php) | single source | `macbook-notch` |
| MacBook Pro 14-inch (M4) | 1512 × 982 | 2 | 2024 | [B](https://yesviz.com/devices.php) | single source | `macbook-notch` |
| MacBook Pro 16-inch (M4) | 1728 × 1117 | 2 | 2024 | [B](https://yesviz.com/devices.php) | single source | `macbook-notch` |
| MacBook Pro 16-inch (2019) | 1536 × 960 | 2 | 2019 | [B](https://yesviz.com/devices.php) | single source | `macbook` |
| MacBook Air 13-inch (2020) | 1280 × 800 | 2 | 2020 | [B](https://yesviz.com/devices.php) | single source | `macbook` |
| Laptop 1536 × 864 | 1536 × 864 | 1 | — | [S](https://gs.statcounter.com/screen-resolution-stats/desktop/worldwide) | StatCounter desktop resolution share; pixel ratio 1 is an ASSUMPTION, not a sourced value (display only, not emulated); no release year, so year is omitted; 9.13% | `laptop` |
| Laptop 1366 × 768 | 1366 × 768 | 1 | — | [S](https://gs.statcounter.com/screen-resolution-stats/desktop/worldwide) | StatCounter desktop resolution share; pixel ratio 1 is an ASSUMPTION, not a sourced value (display only, not emulated); no release year, so year is omitted; 7.48% | `laptop` |
| Display 1280 × 720 | 1280 × 720 | 1 | — | [S](https://gs.statcounter.com/screen-resolution-stats/desktop/worldwide) | StatCounter desktop resolution share; pixel ratio 1 is an ASSUMPTION, not a sourced value (display only, not emulated); no release year, so year is omitted; 4.44% | `laptop` |
| Monitor 2560 × 1440 | 2560 × 1440 | 1 | — | [S](https://gs.statcounter.com/screen-resolution-stats/desktop/worldwide) | StatCounter desktop resolution share; pixel ratio 1 is an ASSUMPTION, not a sourced value (display only, not emulated); no release year, so year is omitted; 3.79% | `monitor` |

## Watch

| Device | Width × Height | Pixel ratio | Year | Sources | Notes | Front design |
|---|---|---|---|---|---|---|
| Apple Watch Series 6 (44mm) | 184 × 224 | 2 | 2020 | [C](https://www.ios-resolution.com/) [B](https://yesviz.com/devices.php) | B lists 224x184 landscape | `apple-watch` |

## Count

82 devices against the target of 89 (64 phones, 5 tablets, 12 laptop/desktop sizes, 1 watch). The shortfall is deliberate: devices without a sourced viewport, pixel ratio and year were left out.

## Dropped — no source

Dropped because the fetched pages gave conflicting values, no release year, or nothing at all. Nothing was estimated or filled from memory.

**Conflicting values between fetched sources**
- Pixel 9 (A: 412 × 924; B: 360 × 808; D: 412 × 923), Pixel 10 (A 412 × 924; D 412 × 923), Pixel 9 Pro (A: 427 × 952; D: 410 × 914)
- Galaxy S24 Ultra, S24+, S23+, S22+ (D and F disagree on size and pixel ratio), Galaxy S21 Ultra, S20 Ultra (pixel ratio differs), Galaxy A55 (A: 360 × 800 at 2.25; B: 412 × 892 at 2.625)
- Galaxy Z Fold 6 and Z Fold 5 (A and D disagree), Pixel 9 Pro Fold (one source, state folded/unfolded not stated), Pixel 6 Pro (B: 412 × 892; D: 412 × 915)
- iPhone 13 mini and iPhone 12 mini (B: 360 × 780; C: 375 × 812)

**Single-source and no release year on any fetched page**
- Xiaomi 15 Pro, Oppo Find X8 Pro, vivo X200 Pro, Honor Magic7 Pro, Huawei Mate 70 Pro (D lists them as unverified references, no year)
- Motorola Moto G Power, Moto G4, Moto E5 Plus, Moto G8 (no year stated), Sony Xperia 1, Xperia 10, Xperia 5 (no year stated), Huawei P40 Pro, P30 Pro (no year stated)
- Galaxy S8+, S9, S10 (no year stated)

**Single-source, future-dated or unclear**
- Galaxy S26 series, iPhone 17e, iPhone 18 Pro and Pro Max, iPhone Duo (single source each; some rows are dated after what could be confirmed)

**No page fetched listed them**
- Oppo (any model other than Find X8 Pro above), Nothing (any model), Infinix, Tecno, Realme phones, Motorola Razr and Edge series, Sony Xperia 1 VI and later, Xiaomi 14 / 15 and Redmi Note 13 / 14, vivo X100 and V-series, Honor Magic6 and later, Huawei Pura and Mate 60/X-series, Galaxy Z Fold/Flip 3-6 folded states
- Tablets: Galaxy Tab S-series (A lists Tab S4 without a year), Surface Pro 10 (A, no year), Huawei MatePad Pro (E, no year)
- Watches other than Apple Watch Series 6: Galaxy Watch, Pixel Watch (no source fetched)
