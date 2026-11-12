// src/devices/devices.json
var devices_default = /*#__PURE__*/ JSON.parse("[{\"id\":\"iphone-15-pro\",\"name\":\"iPhone 15 Pro\",\"brand\":\"Apple\",\"category\":\"phone\",\"platform\":\"ios\",\"width\":393,\"height\":852,\"pixelRatio\":3,\"userAgent\":\"Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.2 Mobile/15E148 Safari/604.1\",\"frame\":{\"family\":\"iphone-pro\",\"color\":\"#a7a29a\",\"radius\":55,\"bezel\":7,\"statusBar\":54},\"year\":2023,\"source\":\"https://raw.githubusercontent.com/ChromeDevTools/devtools-frontend/main/front_end/models/emulation/EmulatedDevices.ts\"},{\"id\":\"pixel-7\",\"name\":\"Pixel 7\",\"brand\":\"Google\",\"category\":\"phone\",\"platform\":\"android\",\"width\":412,\"height\":915,\"pixelRatio\":2.625,\"userAgent\":\"Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36\",\"frame\":{\"family\":\"pixel\",\"color\":\"#3a3b3d\",\"radius\":40,\"bezel\":9,\"statusBar\":36},\"year\":2022,\"source\":\"https://raw.githubusercontent.com/ChromeDevTools/devtools-frontend/main/front_end/models/emulation/EmulatedDevices.ts\"},{\"id\":\"iphone-se\",\"name\":\"iPhone SE\",\"brand\":\"Apple\",\"category\":\"phone\",\"platform\":\"ios\",\"width\":375,\"height\":667,\"pixelRatio\":2,\"userAgent\":\"Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.2 Mobile/15E148 Safari/604.1\",\"frame\":{\"family\":\"iphone-home\",\"color\":\"#34373c\",\"radius\":0,\"bezel\":22,\"statusBar\":20},\"year\":2022,\"source\":\"https://raw.githubusercontent.com/ChromeDevTools/devtools-frontend/main/front_end/models/emulation/EmulatedDevices.ts\"},{\"id\":\"ipad-pro-13\",\"name\":\"iPad Pro 13-inch\",\"brand\":\"Apple\",\"category\":\"tablet\",\"platform\":\"ipados\",\"width\":1032,\"height\":1376,\"pixelRatio\":2,\"userAgent\":\"Mozilla/5.0 (iPad; CPU OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.2 Mobile/15E148 Safari/604.1\",\"frame\":{\"family\":\"ipad-pro\",\"color\":\"#2e2e30\",\"radius\":18,\"bezel\":16,\"statusBar\":24},\"year\":2024,\"source\":\"https://raw.githubusercontent.com/ChromeDevTools/devtools-frontend/main/front_end/models/emulation/EmulatedDevices.ts\"},{\"id\":\"laptop-hidpi\",\"name\":\"Laptop (HiDPI)\",\"brand\":\"Generic\",\"category\":\"desktop\",\"platform\":\"macos\",\"width\":1440,\"height\":900,\"pixelRatio\":2,\"userAgent\":\"Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.2 Safari/605.1.15\",\"frame\":{\"family\":\"laptop\",\"color\":\"#c9cacc\",\"radius\":6,\"bezel\":14,\"statusBar\":0},\"source\":\"https://raw.githubusercontent.com/ChromeDevTools/devtools-frontend/main/front_end/models/emulation/EmulatedDevices.ts\"},{\"id\":\"monitor-full-hd\",\"name\":\"Monitor (Full HD)\",\"brand\":\"Generic\",\"category\":\"desktop\",\"platform\":\"windows\",\"width\":1920,\"height\":1080,\"pixelRatio\":1,\"userAgent\":\"Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36\",\"frame\":{\"family\":\"monitor\",\"color\":\"#2a2a2c\",\"radius\":4,\"bezel\":10,\"statusBar\":0},\"source\":\"https://gs.statcounter.com/screen-resolution-stats/desktop/worldwide\"},{\"id\":\"iphone-duo-folded\",\"name\":\"iPhone Duo (folded)\",\"brand\":\"Apple\",\"category\":\"phone\",\"platform\":\"ios\",\"width\":466,\"height\":678,\"pixelRatio\":3,\"frame\":{\"family\":\"iphone-duo-folded\",\"color\":\"#c9c6c0\",\"radius\":55,\"bezel\":9,\"statusBar\":49},\"year\":2026,\"source\":\"https://www.apple.com/iphone-duo/specs/\",\"userAgent\":\"Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.2 Mobile/15E148 Safari/604.1\"},{\"id\":\"iphone-duo-unfolded\",\"name\":\"iPhone Duo (unfolded)\",\"brand\":\"Apple\",\"category\":\"phone\",\"platform\":\"ios\",\"width\":951,\"height\":669,\"pixelRatio\":3,\"frame\":{\"family\":\"iphone-duo-open\",\"color\":\"#c9c6c0\",\"radius\":40,\"bezel\":6,\"statusBar\":49},\"year\":2026,\"source\":\"https://www.apple.com/iphone-duo/specs/\",\"userAgent\":\"Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.2 Mobile/15E148 Safari/604.1\"},{\"id\":\"iphone-18-pro-max\",\"name\":\"iPhone 18 Pro Max\",\"brand\":\"Apple\",\"category\":\"phone\",\"platform\":\"ios\",\"width\":440,\"height\":956,\"pixelRatio\":3,\"frame\":{\"family\":\"iphone-pro\",\"color\":\"#5a2a33\",\"radius\":62,\"bezel\":6,\"statusBar\":54},\"year\":2026,\"source\":\"https://www.apple.com/iphone-18-pro/specs/\",\"userAgent\":\"Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.2 Mobile/15E148 Safari/604.1\"},{\"id\":\"iphone-18-pro\",\"name\":\"iPhone 18 Pro\",\"brand\":\"Apple\",\"category\":\"phone\",\"platform\":\"ios\",\"width\":402,\"height\":874,\"pixelRatio\":3,\"frame\":{\"family\":\"iphone-pro\",\"color\":\"#c8d6de\",\"radius\":62,\"bezel\":6,\"statusBar\":54},\"year\":2026,\"source\":\"https://www.apple.com/iphone-18-pro/specs/\",\"userAgent\":\"Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.2 Mobile/15E148 Safari/604.1\"},{\"id\":\"iphone-17-pro-max\",\"name\":\"iPhone 17 Pro Max\",\"brand\":\"Apple\",\"category\":\"phone\",\"platform\":\"ios\",\"width\":440,\"height\":956,\"pixelRatio\":3,\"userAgent\":\"Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.2 Mobile/15E148 Safari/604.1\",\"frame\":{\"family\":\"iphone-pro\",\"color\":\"#3a4a63\",\"radius\":62,\"bezel\":6,\"statusBar\":54},\"year\":2025,\"source\":\"https://www.ios-resolution.com/\"},{\"id\":\"iphone-17-pro\",\"name\":\"iPhone 17 Pro\",\"brand\":\"Apple\",\"category\":\"phone\",\"platform\":\"ios\",\"width\":402,\"height\":874,\"pixelRatio\":3,\"userAgent\":\"Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.2 Mobile/15E148 Safari/604.1\",\"frame\":{\"family\":\"iphone-pro\",\"color\":\"#d3d5d7\",\"radius\":62,\"bezel\":6,\"statusBar\":54},\"year\":2025,\"source\":\"https://www.ios-resolution.com/\"},{\"id\":\"iphone-air\",\"name\":\"iPhone Air\",\"brand\":\"Apple\",\"category\":\"phone\",\"platform\":\"ios\",\"width\":420,\"height\":912,\"pixelRatio\":3,\"userAgent\":\"Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.2 Mobile/15E148 Safari/604.1\",\"frame\":{\"family\":\"iphone\",\"color\":\"#c9d6e2\",\"radius\":62,\"bezel\":7,\"statusBar\":54},\"year\":2025,\"source\":\"https://www.ios-resolution.com/\"},{\"id\":\"iphone-17\",\"name\":\"iPhone 17\",\"brand\":\"Apple\",\"category\":\"phone\",\"platform\":\"ios\",\"width\":402,\"height\":874,\"pixelRatio\":3,\"userAgent\":\"Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.2 Mobile/15E148 Safari/604.1\",\"frame\":{\"family\":\"iphone\",\"color\":\"#bcaed3\",\"radius\":62,\"bezel\":7,\"statusBar\":54},\"year\":2025,\"source\":\"https://www.ios-resolution.com/\"},{\"id\":\"iphone-16-pro-max\",\"name\":\"iPhone 16 Pro Max\",\"brand\":\"Apple\",\"category\":\"phone\",\"platform\":\"ios\",\"width\":440,\"height\":956,\"pixelRatio\":3,\"userAgent\":\"Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.2 Mobile/15E148 Safari/604.1\",\"frame\":{\"family\":\"iphone-pro\",\"color\":\"#bfa892\",\"radius\":62,\"bezel\":6,\"statusBar\":54},\"year\":2024,\"source\":\"https://www.ios-resolution.com/\"},{\"id\":\"iphone-16-pro\",\"name\":\"iPhone 16 Pro\",\"brand\":\"Apple\",\"category\":\"phone\",\"platform\":\"ios\",\"width\":402,\"height\":874,\"pixelRatio\":3,\"userAgent\":\"Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.2 Mobile/15E148 Safari/604.1\",\"frame\":{\"family\":\"iphone-pro\",\"color\":\"#aca69e\",\"radius\":62,\"bezel\":6,\"statusBar\":54},\"year\":2024,\"source\":\"https://www.ios-resolution.com/\"},{\"id\":\"iphone-16-plus\",\"name\":\"iPhone 16 Plus\",\"brand\":\"Apple\",\"category\":\"phone\",\"platform\":\"ios\",\"width\":430,\"height\":932,\"pixelRatio\":3,\"userAgent\":\"Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.2 Mobile/15E148 Safari/604.1\",\"frame\":{\"family\":\"iphone\",\"color\":\"#6fa59f\",\"radius\":55,\"bezel\":8,\"statusBar\":54},\"year\":2024,\"source\":\"https://www.ios-resolution.com/\"},{\"id\":\"iphone-16\",\"name\":\"iPhone 16\",\"brand\":\"Apple\",\"category\":\"phone\",\"platform\":\"ios\",\"width\":393,\"height\":852,\"pixelRatio\":3,\"userAgent\":\"Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.2 Mobile/15E148 Safari/604.1\",\"frame\":{\"family\":\"iphone\",\"color\":\"#6f80d2\",\"radius\":55,\"bezel\":8,\"statusBar\":54},\"year\":2024,\"source\":\"https://www.ios-resolution.com/\"},{\"id\":\"iphone-16e\",\"name\":\"iPhone 16e\",\"brand\":\"Apple\",\"category\":\"phone\",\"platform\":\"ios\",\"width\":390,\"height\":844,\"pixelRatio\":3,\"userAgent\":\"Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.2 Mobile/15E148 Safari/604.1\",\"frame\":{\"family\":\"iphone-notch\",\"color\":\"#e9e7e3\",\"radius\":47,\"bezel\":9,\"statusBar\":44},\"year\":2025,\"source\":\"https://www.ios-resolution.com/\"},{\"id\":\"iphone-15-pro-max\",\"name\":\"iPhone 15 Pro Max\",\"brand\":\"Apple\",\"category\":\"phone\",\"platform\":\"ios\",\"width\":430,\"height\":932,\"pixelRatio\":3,\"userAgent\":\"Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.2 Mobile/15E148 Safari/604.1\",\"frame\":{\"family\":\"iphone-pro\",\"color\":\"#3f4756\",\"radius\":55,\"bezel\":7,\"statusBar\":54},\"year\":2023,\"source\":\"https://www.ios-resolution.com/\"},{\"id\":\"iphone-15-plus\",\"name\":\"iPhone 15 Plus\",\"brand\":\"Apple\",\"category\":\"phone\",\"platform\":\"ios\",\"width\":430,\"height\":932,\"pixelRatio\":3,\"userAgent\":\"Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.2 Mobile/15E148 Safari/604.1\",\"frame\":{\"family\":\"iphone\",\"color\":\"#36383b\",\"radius\":55,\"bezel\":8,\"statusBar\":54},\"year\":2023,\"source\":\"https://www.ios-resolution.com/\"},{\"id\":\"iphone-15\",\"name\":\"iPhone 15\",\"brand\":\"Apple\",\"category\":\"phone\",\"platform\":\"ios\",\"width\":393,\"height\":852,\"pixelRatio\":3,\"userAgent\":\"Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.2 Mobile/15E148 Safari/604.1\",\"frame\":{\"family\":\"iphone\",\"color\":\"#e6c9cc\",\"radius\":55,\"bezel\":8,\"statusBar\":54},\"year\":2023,\"source\":\"https://www.ios-resolution.com/\"},{\"id\":\"iphone-14-pro-max\",\"name\":\"iPhone 14 Pro Max\",\"brand\":\"Apple\",\"category\":\"phone\",\"platform\":\"ios\",\"width\":430,\"height\":932,\"pixelRatio\":3,\"userAgent\":\"Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.2 Mobile/15E148 Safari/604.1\",\"frame\":{\"family\":\"iphone-pro\",\"color\":\"#3b3a3c\",\"radius\":55,\"bezel\":8,\"statusBar\":54},\"year\":2022,\"source\":\"https://www.ios-resolution.com/\"},{\"id\":\"iphone-14-pro\",\"name\":\"iPhone 14 Pro\",\"brand\":\"Apple\",\"category\":\"phone\",\"platform\":\"ios\",\"width\":393,\"height\":852,\"pixelRatio\":3,\"userAgent\":\"Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.2 Mobile/15E148 Safari/604.1\",\"frame\":{\"family\":\"iphone-pro\",\"color\":\"#5a4f63\",\"radius\":55,\"bezel\":8,\"statusBar\":54},\"year\":2022,\"source\":\"https://www.ios-resolution.com/\"},{\"id\":\"iphone-14-plus\",\"name\":\"iPhone 14 Plus\",\"brand\":\"Apple\",\"category\":\"phone\",\"platform\":\"ios\",\"width\":428,\"height\":926,\"pixelRatio\":3,\"userAgent\":\"Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.2 Mobile/15E148 Safari/604.1\",\"frame\":{\"family\":\"iphone-notch\",\"color\":\"#c9bed8\",\"radius\":53,\"bezel\":9,\"statusBar\":44},\"year\":2022,\"source\":\"https://www.ios-resolution.com/\"},{\"id\":\"iphone-14\",\"name\":\"iPhone 14\",\"brand\":\"Apple\",\"category\":\"phone\",\"platform\":\"ios\",\"width\":390,\"height\":844,\"pixelRatio\":3,\"userAgent\":\"Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.2 Mobile/15E148 Safari/604.1\",\"frame\":{\"family\":\"iphone-notch\",\"color\":\"#2f3337\",\"radius\":47,\"bezel\":9,\"statusBar\":44},\"year\":2022,\"source\":\"https://www.ios-resolution.com/\"},{\"id\":\"iphone-13-pro-max\",\"name\":\"iPhone 13 Pro Max\",\"brand\":\"Apple\",\"category\":\"phone\",\"platform\":\"ios\",\"width\":428,\"height\":926,\"pixelRatio\":3,\"userAgent\":\"Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.2 Mobile/15E148 Safari/604.1\",\"frame\":{\"family\":\"iphone-notch\",\"color\":\"#9fb3c8\",\"radius\":53,\"bezel\":9,\"statusBar\":44},\"year\":2021,\"source\":\"https://www.ios-resolution.com/\"},{\"id\":\"iphone-13-pro\",\"name\":\"iPhone 13 Pro\",\"brand\":\"Apple\",\"category\":\"phone\",\"platform\":\"ios\",\"width\":390,\"height\":844,\"pixelRatio\":3,\"userAgent\":\"Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.2 Mobile/15E148 Safari/604.1\",\"frame\":{\"family\":\"iphone-notch\",\"color\":\"#4b4a48\",\"radius\":47,\"bezel\":9,\"statusBar\":44},\"year\":2021,\"source\":\"https://www.ios-resolution.com/\"},{\"id\":\"iphone-13\",\"name\":\"iPhone 13\",\"brand\":\"Apple\",\"category\":\"phone\",\"platform\":\"ios\",\"width\":390,\"height\":844,\"pixelRatio\":3,\"userAgent\":\"Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.2 Mobile/15E148 Safari/604.1\",\"frame\":{\"family\":\"iphone-notch\",\"color\":\"#2f3337\",\"radius\":47,\"bezel\":9,\"statusBar\":44},\"year\":2021,\"source\":\"https://www.ios-resolution.com/\"},{\"id\":\"iphone-12-pro-max\",\"name\":\"iPhone 12 Pro Max\",\"brand\":\"Apple\",\"category\":\"phone\",\"platform\":\"ios\",\"width\":428,\"height\":926,\"pixelRatio\":3,\"userAgent\":\"Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.2 Mobile/15E148 Safari/604.1\",\"frame\":{\"family\":\"iphone-notch\",\"color\":\"#2e4a5a\",\"radius\":53,\"bezel\":9,\"statusBar\":44},\"year\":2020,\"source\":\"https://www.ios-resolution.com/\"},{\"id\":\"iphone-12-pro\",\"name\":\"iPhone 12 Pro\",\"brand\":\"Apple\",\"category\":\"phone\",\"platform\":\"ios\",\"width\":390,\"height\":844,\"pixelRatio\":3,\"userAgent\":\"Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.2 Mobile/15E148 Safari/604.1\",\"frame\":{\"family\":\"iphone-notch\",\"color\":\"#e3cfae\",\"radius\":47,\"bezel\":9,\"statusBar\":44},\"year\":2020,\"source\":\"https://www.ios-resolution.com/\"},{\"id\":\"iphone-12\",\"name\":\"iPhone 12\",\"brand\":\"Apple\",\"category\":\"phone\",\"platform\":\"ios\",\"width\":390,\"height\":844,\"pixelRatio\":3,\"userAgent\":\"Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.2 Mobile/15E148 Safari/604.1\",\"frame\":{\"family\":\"iphone-notch\",\"color\":\"#2b4a6f\",\"radius\":47,\"bezel\":9,\"statusBar\":44},\"year\":2020,\"source\":\"https://www.ios-resolution.com/\"},{\"id\":\"iphone-11-pro-max\",\"name\":\"iPhone 11 Pro Max\",\"brand\":\"Apple\",\"category\":\"phone\",\"platform\":\"ios\",\"width\":414,\"height\":896,\"pixelRatio\":3,\"userAgent\":\"Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.2 Mobile/15E148 Safari/604.1\",\"frame\":{\"family\":\"iphone-notch\",\"color\":\"#4d5b53\",\"radius\":39,\"bezel\":9,\"statusBar\":44},\"year\":2019,\"source\":\"https://www.ios-resolution.com/\"},{\"id\":\"iphone-11\",\"name\":\"iPhone 11\",\"brand\":\"Apple\",\"category\":\"phone\",\"platform\":\"ios\",\"width\":414,\"height\":896,\"pixelRatio\":2,\"userAgent\":\"Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.2 Mobile/15E148 Safari/604.1\",\"frame\":{\"family\":\"iphone-notch\",\"color\":\"#2f3032\",\"radius\":41,\"bezel\":12,\"statusBar\":44},\"year\":2019,\"source\":\"https://www.ios-resolution.com/\"},{\"id\":\"iphone-xr\",\"name\":\"iPhone XR\",\"brand\":\"Apple\",\"category\":\"phone\",\"platform\":\"ios\",\"width\":414,\"height\":896,\"pixelRatio\":2,\"userAgent\":\"Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.7 Mobile/15E148 Safari/604.1\",\"frame\":{\"family\":\"iphone-notch\",\"color\":\"#a8232c\",\"radius\":41,\"bezel\":12,\"statusBar\":44},\"year\":2018,\"source\":\"https://www.ios-resolution.com/\"},{\"id\":\"iphone-x\",\"name\":\"iPhone X\",\"brand\":\"Apple\",\"category\":\"phone\",\"platform\":\"ios\",\"width\":375,\"height\":812,\"pixelRatio\":3,\"userAgent\":\"Mozilla/5.0 (iPhone; CPU iPhone OS 16_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.7 Mobile/15E148 Safari/604.1\",\"frame\":{\"family\":\"iphone-notch\",\"color\":\"#d4d4d2\",\"radius\":39,\"bezel\":9,\"statusBar\":44},\"year\":2017,\"source\":\"https://www.ios-resolution.com/\"},{\"id\":\"iphone-8-plus\",\"name\":\"iPhone 8 Plus\",\"brand\":\"Apple\",\"category\":\"phone\",\"platform\":\"ios\",\"width\":414,\"height\":736,\"pixelRatio\":3,\"userAgent\":\"Mozilla/5.0 (iPhone; CPU iPhone OS 16_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.7 Mobile/15E148 Safari/604.1\",\"frame\":{\"family\":\"iphone-home\",\"color\":\"#d8d9db\",\"radius\":0,\"bezel\":22,\"statusBar\":20},\"year\":2017,\"source\":\"https://www.ios-resolution.com/\"},{\"id\":\"iphone-8\",\"name\":\"iPhone 8\",\"brand\":\"Apple\",\"category\":\"phone\",\"platform\":\"ios\",\"width\":375,\"height\":667,\"pixelRatio\":2,\"userAgent\":\"Mozilla/5.0 (iPhone; CPU iPhone OS 16_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.7 Mobile/15E148 Safari/604.1\",\"frame\":{\"family\":\"iphone-home\",\"color\":\"#6d6e70\",\"radius\":0,\"bezel\":22,\"statusBar\":20},\"year\":2017,\"source\":\"https://www.ios-resolution.com/\"},{\"id\":\"galaxy-s25-ultra\",\"name\":\"Galaxy S25 Ultra\",\"brand\":\"Samsung\",\"category\":\"phone\",\"platform\":\"android\",\"width\":412,\"height\":891,\"pixelRatio\":3.5,\"userAgent\":\"Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36\",\"frame\":{\"family\":\"galaxy-ultra\",\"color\":\"#8e9aa8\",\"radius\":14,\"bezel\":6,\"statusBar\":36},\"year\":2025,\"source\":\"https://yesviz.com/devices.php\"},{\"id\":\"galaxy-s25-plus\",\"name\":\"Galaxy S25+\",\"brand\":\"Samsung\",\"category\":\"phone\",\"platform\":\"android\",\"width\":412,\"height\":891,\"pixelRatio\":3.5,\"userAgent\":\"Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36\",\"frame\":{\"family\":\"galaxy-s\",\"color\":\"#2f3a52\",\"radius\":40,\"bezel\":7,\"statusBar\":36},\"year\":2025,\"source\":\"https://yesviz.com/devices.php\"},{\"id\":\"galaxy-s25\",\"name\":\"Galaxy S25\",\"brand\":\"Samsung\",\"category\":\"phone\",\"platform\":\"android\",\"width\":360,\"height\":780,\"pixelRatio\":3,\"userAgent\":\"Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36\",\"frame\":{\"family\":\"galaxy-s\",\"color\":\"#b8c7d6\",\"radius\":40,\"bezel\":7,\"statusBar\":36},\"year\":2025,\"source\":\"https://yesviz.com/devices.php\"},{\"id\":\"galaxy-s24\",\"name\":\"Galaxy S24\",\"brand\":\"Samsung\",\"category\":\"phone\",\"platform\":\"android\",\"width\":360,\"height\":780,\"pixelRatio\":3,\"userAgent\":\"Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36\",\"frame\":{\"family\":\"galaxy-s\",\"color\":\"#2d2e30\",\"radius\":40,\"bezel\":7,\"statusBar\":36},\"year\":2024,\"source\":\"https://yesviz.com/devices.php\"},{\"id\":\"galaxy-s23\",\"name\":\"Galaxy S23\",\"brand\":\"Samsung\",\"category\":\"phone\",\"platform\":\"android\",\"width\":360,\"height\":780,\"pixelRatio\":3,\"userAgent\":\"Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36\",\"frame\":{\"family\":\"galaxy-s\",\"color\":\"#2b2b2d\",\"radius\":38,\"bezel\":7,\"statusBar\":36},\"year\":2023,\"source\":\"https://yesviz.com/devices.php\"},{\"id\":\"galaxy-a36\",\"name\":\"Galaxy A36\",\"brand\":\"Samsung\",\"category\":\"phone\",\"platform\":\"android\",\"width\":412,\"height\":918,\"pixelRatio\":2.625,\"userAgent\":\"Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36\",\"frame\":{\"family\":\"galaxy-a\",\"color\":\"#2d2d30\",\"radius\":34,\"bezel\":10,\"statusBar\":36},\"year\":2025,\"source\":\"https://yesviz.com/devices.php\"},{\"id\":\"galaxy-a54\",\"name\":\"Galaxy A54\",\"brand\":\"Samsung\",\"category\":\"phone\",\"platform\":\"android\",\"width\":412,\"height\":892,\"pixelRatio\":2.625,\"userAgent\":\"Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36\",\"frame\":{\"family\":\"galaxy-a\",\"color\":\"#3a3b3f\",\"radius\":34,\"bezel\":10,\"statusBar\":36},\"year\":2023,\"source\":\"https://yesviz.com/devices.php\"},{\"id\":\"galaxy-z-fold-8-ultra-folded\",\"name\":\"Galaxy Z Fold8 Ultra (folded)\",\"brand\":\"Samsung\",\"category\":\"phone\",\"platform\":\"android\",\"width\":411,\"height\":960,\"pixelRatio\":2.625,\"frame\":{\"family\":\"galaxy-fold-cover\",\"color\":\"#5e5a72\",\"radius\":26,\"bezel\":6,\"statusBar\":32},\"year\":2026,\"source\":\"https://news.samsung.com/uk/galaxy-unpacked-july-2026-a-first-look-at-galaxy-z-fold8-ultra-galaxy-z-fold8-and-galaxy-z-flip8\",\"userAgent\":\"Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36\"},{\"id\":\"galaxy-z-fold-8-ultra-unfolded\",\"name\":\"Galaxy Z Fold8 Ultra (unfolded)\",\"brand\":\"Samsung\",\"category\":\"phone\",\"platform\":\"android\",\"width\":859,\"height\":954,\"pixelRatio\":2.625,\"frame\":{\"family\":\"galaxy-fold-open\",\"color\":\"#5e5a72\",\"radius\":18,\"bezel\":8,\"statusBar\":24},\"year\":2026,\"source\":\"https://news.samsung.com/uk/galaxy-unpacked-july-2026-a-first-look-at-galaxy-z-fold8-ultra-galaxy-z-fold8-and-galaxy-z-flip8\",\"userAgent\":\"Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36\"},{\"id\":\"galaxy-z-fold-8-folded\",\"name\":\"Galaxy Z Fold8 (folded)\",\"brand\":\"Samsung\",\"category\":\"phone\",\"platform\":\"android\",\"width\":475,\"height\":751,\"pixelRatio\":2.625,\"frame\":{\"family\":\"galaxy-fold-cover\",\"color\":\"#3c3e44\",\"radius\":26,\"bezel\":6,\"statusBar\":32},\"year\":2026,\"source\":\"https://news.samsung.com/uk/galaxy-unpacked-july-2026-a-first-look-at-galaxy-z-fold8-ultra-galaxy-z-fold8-and-galaxy-z-flip8\",\"userAgent\":\"Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36\"},{\"id\":\"galaxy-z-fold-8-unfolded\",\"name\":\"Galaxy Z Fold8 (unfolded)\",\"brand\":\"Samsung\",\"category\":\"phone\",\"platform\":\"android\",\"width\":933,\"height\":704,\"pixelRatio\":2.625,\"frame\":{\"family\":\"galaxy-fold-open\",\"color\":\"#3c3e44\",\"radius\":18,\"bezel\":8,\"statusBar\":24},\"year\":2026,\"source\":\"https://news.samsung.com/uk/galaxy-unpacked-july-2026-a-first-look-at-galaxy-z-fold8-ultra-galaxy-z-fold8-and-galaxy-z-flip8\",\"userAgent\":\"Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36\"},{\"id\":\"galaxy-z-flip-8\",\"name\":\"Galaxy Z Flip8\",\"brand\":\"Samsung\",\"category\":\"phone\",\"platform\":\"android\",\"width\":411,\"height\":960,\"pixelRatio\":2.625,\"frame\":{\"family\":\"galaxy-flip\",\"color\":\"#e5bfc8\",\"radius\":30,\"bezel\":7,\"statusBar\":32},\"year\":2026,\"source\":\"https://news.samsung.com/uk/galaxy-unpacked-july-2026-a-first-look-at-galaxy-z-fold8-ultra-galaxy-z-fold8-and-galaxy-z-flip8\",\"userAgent\":\"Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36\"},{\"id\":\"galaxy-z-flip-8-cover\",\"name\":\"Galaxy Z Flip8 (cover)\",\"brand\":\"Samsung\",\"category\":\"phone\",\"platform\":\"android\",\"width\":361,\"height\":399,\"pixelRatio\":2.625,\"frame\":{\"family\":\"galaxy-flip-cover\",\"color\":\"#e5bfc8\",\"radius\":40,\"bezel\":5,\"statusBar\":28},\"year\":2026,\"source\":\"https://news.samsung.com/uk/galaxy-unpacked-july-2026-a-first-look-at-galaxy-z-fold8-ultra-galaxy-z-fold8-and-galaxy-z-flip8\",\"userAgent\":\"Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36\"},{\"id\":\"galaxy-z-fold-7-unfolded\",\"name\":\"Galaxy Z Fold 7 (unfolded)\",\"brand\":\"Samsung\",\"category\":\"phone\",\"platform\":\"android\",\"width\":984,\"height\":1092,\"pixelRatio\":2,\"userAgent\":\"Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36\",\"frame\":{\"family\":\"galaxy-fold-open\",\"color\":\"#a7acb2\",\"radius\":18,\"bezel\":8,\"statusBar\":24},\"year\":2025,\"source\":\"https://yesviz.com/devices.php\"},{\"id\":\"galaxy-z-flip-7\",\"name\":\"Galaxy Z Flip 7\",\"brand\":\"Samsung\",\"category\":\"phone\",\"platform\":\"android\",\"width\":360,\"height\":840,\"pixelRatio\":3,\"userAgent\":\"Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36\",\"frame\":{\"family\":\"galaxy-flip\",\"color\":\"#2d3d5c\",\"radius\":30,\"bezel\":7,\"statusBar\":36},\"year\":2025,\"source\":\"https://yesviz.com/devices.php\"},{\"id\":\"galaxy-z-fold-2-unfolded\",\"name\":\"Galaxy Z Fold2 (unfolded)\",\"brand\":\"Samsung\",\"category\":\"phone\",\"platform\":\"android\",\"width\":884,\"height\":1104,\"pixelRatio\":2,\"userAgent\":\"Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36\",\"frame\":{\"family\":\"galaxy-fold-open\",\"color\":\"#b79c83\",\"radius\":18,\"bezel\":8,\"statusBar\":24},\"year\":2020,\"source\":\"https://yesviz.com/devices.php\"},{\"id\":\"pixel-9-pro-xl\",\"name\":\"Pixel 9 Pro XL\",\"brand\":\"Google\",\"category\":\"phone\",\"platform\":\"android\",\"width\":448,\"height\":997,\"pixelRatio\":3,\"userAgent\":\"Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36\",\"frame\":{\"family\":\"pixel\",\"color\":\"#3a3b3d\",\"radius\":48,\"bezel\":7,\"statusBar\":36},\"year\":2024,\"source\":\"https://yesviz.com/devices.php\"},{\"id\":\"pixel-8-pro\",\"name\":\"Pixel 8 Pro\",\"brand\":\"Google\",\"category\":\"phone\",\"platform\":\"android\",\"width\":448,\"height\":997,\"pixelRatio\":3,\"userAgent\":\"Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36\",\"frame\":{\"family\":\"pixel\",\"color\":\"#a9c3d8\",\"radius\":44,\"bezel\":7,\"statusBar\":36},\"year\":2023,\"source\":\"https://yesviz.com/devices.php\"},{\"id\":\"pixel-8\",\"name\":\"Pixel 8\",\"brand\":\"Google\",\"category\":\"phone\",\"platform\":\"android\",\"width\":412,\"height\":915,\"pixelRatio\":2.625,\"userAgent\":\"Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36\",\"frame\":{\"family\":\"pixel\",\"color\":\"#2e2f31\",\"radius\":44,\"bezel\":9,\"statusBar\":36},\"year\":2023,\"source\":\"https://yesviz.com/devices.php\"},{\"id\":\"pixel-8a\",\"name\":\"Pixel 8a\",\"brand\":\"Google\",\"category\":\"phone\",\"platform\":\"android\",\"width\":412,\"height\":915,\"pixelRatio\":2.625,\"userAgent\":\"Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36\",\"frame\":{\"family\":\"pixel\",\"color\":\"#b7d1b2\",\"radius\":40,\"bezel\":12,\"statusBar\":36},\"year\":2024,\"source\":\"https://yesviz.com/devices.php\"},{\"id\":\"pixel-7-pro\",\"name\":\"Pixel 7 Pro\",\"brand\":\"Google\",\"category\":\"phone\",\"platform\":\"android\",\"width\":412,\"height\":892,\"pixelRatio\":3.5,\"userAgent\":\"Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36\",\"frame\":{\"family\":\"pixel\",\"color\":\"#8a8b7c\",\"radius\":40,\"bezel\":7,\"statusBar\":36},\"year\":2022,\"source\":\"https://yesviz.com/devices.php\"},{\"id\":\"pixel-7a\",\"name\":\"Pixel 7a\",\"brand\":\"Google\",\"category\":\"phone\",\"platform\":\"android\",\"width\":412,\"height\":915,\"pixelRatio\":2.625,\"userAgent\":\"Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36\",\"frame\":{\"family\":\"pixel\",\"color\":\"#3d3f42\",\"radius\":36,\"bezel\":12,\"statusBar\":36},\"year\":2023,\"source\":\"https://yesviz.com/devices.php\"},{\"id\":\"pixel-6\",\"name\":\"Pixel 6\",\"brand\":\"Google\",\"category\":\"phone\",\"platform\":\"android\",\"width\":412,\"height\":915,\"pixelRatio\":2.625,\"userAgent\":\"Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36\",\"frame\":{\"family\":\"pixel\",\"color\":\"#393a3c\",\"radius\":40,\"bezel\":9,\"statusBar\":36},\"year\":2021,\"source\":\"https://yesviz.com/devices.php\"},{\"id\":\"pixel-5\",\"name\":\"Pixel 5\",\"brand\":\"Google\",\"category\":\"phone\",\"platform\":\"android\",\"width\":393,\"height\":851,\"pixelRatio\":2.75,\"userAgent\":\"Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36\",\"frame\":{\"family\":\"pixel-hole-left\",\"color\":\"#2c2c2c\",\"radius\":30,\"bezel\":8,\"statusBar\":36},\"year\":2020,\"source\":\"https://yesviz.com/devices.php\"},{\"id\":\"oneplus-13\",\"name\":\"OnePlus 13\",\"brand\":\"OnePlus\",\"category\":\"phone\",\"platform\":\"android\",\"width\":412,\"height\":905,\"pixelRatio\":3.5,\"userAgent\":\"Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36\",\"frame\":{\"family\":\"android-hole-centre\",\"color\":\"#252628\",\"radius\":36,\"bezel\":7,\"statusBar\":36},\"year\":2025,\"source\":\"https://yesviz.com/devices.php\"},{\"id\":\"oneplus-12\",\"name\":\"OnePlus 12\",\"brand\":\"OnePlus\",\"category\":\"phone\",\"platform\":\"android\",\"width\":412,\"height\":905,\"pixelRatio\":3.5,\"userAgent\":\"Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36\",\"frame\":{\"family\":\"android-hole-centre\",\"color\":\"#2f4a44\",\"radius\":36,\"bezel\":7,\"statusBar\":36},\"year\":2024,\"source\":\"https://yesviz.com/devices.php\"},{\"id\":\"oneplus-nord-4\",\"name\":\"OnePlus Nord 4\",\"brand\":\"OnePlus\",\"category\":\"phone\",\"platform\":\"android\",\"width\":360,\"height\":924,\"pixelRatio\":3,\"userAgent\":\"Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36\",\"frame\":{\"family\":\"android-hole-centre\",\"color\":\"#2b2c30\",\"radius\":36,\"bezel\":8,\"statusBar\":36},\"year\":2024,\"source\":\"https://yesviz.com/devices.php\"},{\"id\":\"oneplus-10-pro\",\"name\":\"OnePlus 10 Pro\",\"brand\":\"OnePlus\",\"category\":\"phone\",\"platform\":\"android\",\"width\":412,\"height\":919,\"pixelRatio\":3.5,\"userAgent\":\"Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36\",\"frame\":{\"family\":\"android-hole-left\",\"color\":\"#2b2b2d\",\"radius\":34,\"bezel\":6,\"statusBar\":36},\"year\":2022,\"source\":\"https://yesviz.com/devices.php\"},{\"id\":\"oneplus-9\",\"name\":\"OnePlus 9\",\"brand\":\"OnePlus\",\"category\":\"phone\",\"platform\":\"android\",\"width\":412,\"height\":915,\"pixelRatio\":2.625,\"userAgent\":\"Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36\",\"frame\":{\"family\":\"android-hole-left\",\"color\":\"#b9d3dc\",\"radius\":34,\"bezel\":7,\"statusBar\":36},\"year\":2021,\"source\":\"https://yesviz.com/devices.php\"},{\"id\":\"xiaomi-mi-10\",\"name\":\"Xiaomi Mi 10\",\"brand\":\"Xiaomi\",\"category\":\"phone\",\"platform\":\"android\",\"width\":393,\"height\":851,\"pixelRatio\":2.75,\"userAgent\":\"Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36\",\"frame\":{\"family\":\"android-hole-left\",\"color\":\"#6b8a86\",\"radius\":34,\"bezel\":6,\"statusBar\":36},\"year\":2020,\"source\":\"https://yesviz.com/devices.php\"},{\"id\":\"xiaomi-mi-10t-pro\",\"name\":\"Xiaomi Mi 10T Pro\",\"brand\":\"Xiaomi\",\"category\":\"phone\",\"platform\":\"android\",\"width\":393,\"height\":873,\"pixelRatio\":2.75,\"userAgent\":\"Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36\",\"frame\":{\"family\":\"android-hole-left\",\"color\":\"#2a2b2e\",\"radius\":30,\"bezel\":8,\"statusBar\":36},\"year\":2020,\"source\":\"https://yesviz.com/devices.php\"},{\"id\":\"xiaomi-redmi-note-9-pro\",\"name\":\"Redmi Note 9 Pro\",\"brand\":\"Xiaomi\",\"category\":\"phone\",\"platform\":\"android\",\"width\":393,\"height\":873,\"pixelRatio\":2.75,\"userAgent\":\"Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36\",\"frame\":{\"family\":\"android-hole-centre\",\"color\":\"#3a3d42\",\"radius\":30,\"bezel\":9,\"statusBar\":36},\"year\":2020,\"source\":\"https://yesviz.com/devices.php\"},{\"id\":\"xiaomi-redmi-note-8-pro\",\"name\":\"Redmi Note 8 Pro\",\"brand\":\"Xiaomi\",\"category\":\"phone\",\"platform\":\"android\",\"width\":393,\"height\":851,\"pixelRatio\":2.75,\"userAgent\":\"Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36\",\"frame\":{\"family\":\"android-waterdrop\",\"color\":\"#4a4d52\",\"radius\":26,\"bezel\":9,\"statusBar\":36},\"year\":2019,\"source\":\"https://yesviz.com/devices.php\"},{\"id\":\"huawei-mate-30-pro\",\"name\":\"Huawei Mate 30 Pro\",\"brand\":\"Huawei\",\"category\":\"phone\",\"platform\":\"android\",\"width\":392,\"height\":800,\"pixelRatio\":3,\"userAgent\":\"Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36\",\"frame\":{\"family\":\"android-notch-wide\",\"color\":\"#c7c9cc\",\"radius\":34,\"bezel\":4,\"statusBar\":36},\"year\":2019,\"source\":\"https://yesviz.com/devices.php\"},{\"id\":\"huawei-mate-20-pro\",\"name\":\"Huawei Mate 20 Pro\",\"brand\":\"Huawei\",\"category\":\"phone\",\"platform\":\"android\",\"width\":360,\"height\":780,\"pixelRatio\":4,\"userAgent\":\"Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36\",\"frame\":{\"family\":\"android-notch-wide\",\"color\":\"#4b3d6b\",\"radius\":34,\"bezel\":6,\"statusBar\":36},\"year\":2018,\"source\":\"https://yesviz.com/devices.php\"},{\"id\":\"huawei-nova-7i\",\"name\":\"Huawei Nova 7i\",\"brand\":\"Huawei\",\"category\":\"phone\",\"platform\":\"android\",\"width\":360,\"height\":770,\"pixelRatio\":3,\"userAgent\":\"Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36\",\"frame\":{\"family\":\"android-hole-left\",\"color\":\"#2a2a2c\",\"radius\":30,\"bezel\":9,\"statusBar\":36},\"year\":2020,\"source\":\"https://yesviz.com/devices.php\"},{\"id\":\"honor-9x\",\"name\":\"Honor 9X\",\"brand\":\"Honor\",\"category\":\"phone\",\"platform\":\"android\",\"width\":360,\"height\":780,\"pixelRatio\":3,\"userAgent\":\"Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36\",\"frame\":{\"family\":\"android-no-cutout\",\"color\":\"#2b2c2f\",\"radius\":26,\"bezel\":8,\"statusBar\":36},\"year\":2019,\"source\":\"https://yesviz.com/devices.php\"},{\"id\":\"honor-8x\",\"name\":\"Honor 8X\",\"brand\":\"Honor\",\"category\":\"phone\",\"platform\":\"android\",\"width\":360,\"height\":780,\"pixelRatio\":3,\"userAgent\":\"Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36\",\"frame\":{\"family\":\"android-notch\",\"color\":\"#2d4f8e\",\"radius\":26,\"bezel\":8,\"statusBar\":36},\"year\":2018,\"source\":\"https://yesviz.com/devices.php\"},{\"id\":\"vivo-y20\",\"name\":\"vivo Y20\",\"brand\":\"vivo\",\"category\":\"phone\",\"platform\":\"android\",\"width\":385,\"height\":854,\"pixelRatio\":1.875,\"userAgent\":\"Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36\",\"frame\":{\"family\":\"android-waterdrop\",\"color\":\"#2c2c30\",\"radius\":26,\"bezel\":9,\"statusBar\":36},\"year\":2020,\"source\":\"https://yesviz.com/devices.php\"},{\"id\":\"ipad-pro-11-m4\",\"name\":\"iPad Pro 11-inch (M4)\",\"brand\":\"Apple\",\"category\":\"tablet\",\"platform\":\"ipados\",\"width\":834,\"height\":1210,\"pixelRatio\":2,\"userAgent\":\"Mozilla/5.0 (iPad; CPU OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.2 Mobile/15E148 Safari/604.1\",\"frame\":{\"family\":\"ipad-pro\",\"color\":\"#d6d7d9\",\"radius\":18,\"bezel\":16,\"statusBar\":24},\"year\":2024,\"source\":\"https://www.ios-resolution.com/\"},{\"id\":\"ipad-air-11-m2\",\"name\":\"iPad Air 11-inch (M2)\",\"brand\":\"Apple\",\"category\":\"tablet\",\"platform\":\"ipados\",\"width\":820,\"height\":1180,\"pixelRatio\":2,\"userAgent\":\"Mozilla/5.0 (iPad; CPU OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.2 Mobile/15E148 Safari/604.1\",\"frame\":{\"family\":\"ipad\",\"color\":\"#9fb1c6\",\"radius\":18,\"bezel\":20,\"statusBar\":24},\"year\":2024,\"source\":\"https://www.ios-resolution.com/\"},{\"id\":\"ipad-mini-7\",\"name\":\"iPad mini (7th gen)\",\"brand\":\"Apple\",\"category\":\"tablet\",\"platform\":\"ipados\",\"width\":744,\"height\":1133,\"pixelRatio\":2,\"userAgent\":\"Mozilla/5.0 (iPad; CPU OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.2 Mobile/15E148 Safari/604.1\",\"frame\":{\"family\":\"ipad-mini\",\"color\":\"#ded6c8\",\"radius\":20,\"bezel\":18,\"statusBar\":24},\"year\":2024,\"source\":\"https://www.ios-resolution.com/\"},{\"id\":\"ipad-11th-gen\",\"name\":\"iPad (11th gen)\",\"brand\":\"Apple\",\"category\":\"tablet\",\"platform\":\"ipados\",\"width\":820,\"height\":1180,\"pixelRatio\":2,\"userAgent\":\"Mozilla/5.0 (iPad; CPU OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.2 Mobile/15E148 Safari/604.1\",\"frame\":{\"family\":\"ipad\",\"color\":\"#d9dadc\",\"radius\":18,\"bezel\":20,\"statusBar\":24},\"year\":2025,\"source\":\"https://www.ios-resolution.com/\"},{\"id\":\"macbook-air-13-m4\",\"name\":\"MacBook Air 13-inch (M4)\",\"brand\":\"Apple\",\"category\":\"desktop\",\"platform\":\"macos\",\"width\":1280,\"height\":832,\"pixelRatio\":2,\"userAgent\":\"Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.2 Safari/605.1.15\",\"frame\":{\"family\":\"macbook-notch\",\"color\":\"#c7d3dc\",\"radius\":10,\"bezel\":14,\"statusBar\":0},\"year\":2025,\"source\":\"https://yesviz.com/devices.php\"},{\"id\":\"macbook-air-15-m4\",\"name\":\"MacBook Air 15-inch (M4)\",\"brand\":\"Apple\",\"category\":\"desktop\",\"platform\":\"macos\",\"width\":1440,\"height\":932,\"pixelRatio\":2,\"userAgent\":\"Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.2 Safari/605.1.15\",\"frame\":{\"family\":\"macbook-notch\",\"color\":\"#2e3440\",\"radius\":10,\"bezel\":14,\"statusBar\":0},\"year\":2025,\"source\":\"https://yesviz.com/devices.php\"},{\"id\":\"macbook-pro-14-m4\",\"name\":\"MacBook Pro 14-inch (M4)\",\"brand\":\"Apple\",\"category\":\"desktop\",\"platform\":\"macos\",\"width\":1512,\"height\":982,\"pixelRatio\":2,\"userAgent\":\"Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.2 Safari/605.1.15\",\"frame\":{\"family\":\"macbook-notch\",\"color\":\"#2f2f31\",\"radius\":10,\"bezel\":14,\"statusBar\":0},\"year\":2024,\"source\":\"https://yesviz.com/devices.php\"},{\"id\":\"macbook-pro-16-m4\",\"name\":\"MacBook Pro 16-inch (M4)\",\"brand\":\"Apple\",\"category\":\"desktop\",\"platform\":\"macos\",\"width\":1728,\"height\":1117,\"pixelRatio\":2,\"userAgent\":\"Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.2 Safari/605.1.15\",\"frame\":{\"family\":\"macbook-notch\",\"color\":\"#d3d4d6\",\"radius\":10,\"bezel\":14,\"statusBar\":0},\"year\":2024,\"source\":\"https://yesviz.com/devices.php\"},{\"id\":\"macbook-pro-16-2019\",\"name\":\"MacBook Pro 16-inch (2019)\",\"brand\":\"Apple\",\"category\":\"desktop\",\"platform\":\"macos\",\"width\":1536,\"height\":960,\"pixelRatio\":2,\"userAgent\":\"Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.2 Safari/605.1.15\",\"frame\":{\"family\":\"macbook\",\"color\":\"#8e8f92\",\"radius\":6,\"bezel\":22,\"statusBar\":0},\"year\":2019,\"source\":\"https://yesviz.com/devices.php\"},{\"id\":\"macbook-air-13-2020\",\"name\":\"MacBook Air 13-inch (2020)\",\"brand\":\"Apple\",\"category\":\"desktop\",\"platform\":\"macos\",\"width\":1280,\"height\":800,\"pixelRatio\":2,\"userAgent\":\"Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.2 Safari/605.1.15\",\"frame\":{\"family\":\"macbook\",\"color\":\"#e2cdb8\",\"radius\":6,\"bezel\":28,\"statusBar\":0},\"year\":2020,\"source\":\"https://yesviz.com/devices.php\"},{\"id\":\"apple-studio-display\",\"name\":\"Studio Display\",\"brand\":\"Apple\",\"category\":\"desktop\",\"platform\":\"macos\",\"width\":2560,\"height\":1440,\"pixelRatio\":2,\"userAgent\":\"Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.2 Safari/605.1.15\",\"frame\":{\"family\":\"studio-display\",\"color\":\"#c9cacd\",\"radius\":6,\"bezel\":51,\"statusBar\":0},\"year\":2026,\"source\":\"https://www.apple.com/studio-display/specs/\"},{\"id\":\"apple-studio-display-xdr\",\"name\":\"Studio Display XDR\",\"brand\":\"Apple\",\"category\":\"desktop\",\"platform\":\"macos\",\"width\":2560,\"height\":1440,\"pixelRatio\":2,\"userAgent\":\"Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.2 Safari/605.1.15\",\"frame\":{\"family\":\"studio-display-xdr\",\"color\":\"#c9cacd\",\"radius\":6,\"bezel\":51,\"statusBar\":0},\"year\":2026,\"source\":\"https://www.apple.com/studio-display-xdr/specs/\"},{\"id\":\"laptop-1536x864\",\"name\":\"Laptop 1536 × 864\",\"brand\":\"Generic\",\"category\":\"desktop\",\"platform\":\"windows\",\"width\":1536,\"height\":864,\"pixelRatio\":1,\"userAgent\":\"Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36\",\"frame\":{\"family\":\"laptop\",\"color\":\"#3a3b3e\",\"radius\":4,\"bezel\":16,\"statusBar\":0},\"source\":\"https://gs.statcounter.com/screen-resolution-stats/desktop/worldwide\"},{\"id\":\"laptop-1366x768\",\"name\":\"Laptop 1366 × 768\",\"brand\":\"Generic\",\"category\":\"desktop\",\"platform\":\"windows\",\"width\":1366,\"height\":768,\"pixelRatio\":1,\"userAgent\":\"Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36\",\"frame\":{\"family\":\"laptop\",\"color\":\"#3a3b3e\",\"radius\":4,\"bezel\":18,\"statusBar\":0},\"source\":\"https://gs.statcounter.com/screen-resolution-stats/desktop/worldwide\"},{\"id\":\"display-1280x720\",\"name\":\"Display 1280 × 720\",\"brand\":\"Generic\",\"category\":\"desktop\",\"platform\":\"windows\",\"width\":1280,\"height\":720,\"pixelRatio\":1,\"userAgent\":\"Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36\",\"frame\":{\"family\":\"laptop\",\"color\":\"#3a3b3e\",\"radius\":4,\"bezel\":18,\"statusBar\":0},\"source\":\"https://gs.statcounter.com/screen-resolution-stats/desktop/worldwide\"},{\"id\":\"monitor-2560x1440\",\"name\":\"Monitor 2560 × 1440\",\"brand\":\"Generic\",\"category\":\"desktop\",\"platform\":\"windows\",\"width\":2560,\"height\":1440,\"pixelRatio\":1,\"userAgent\":\"Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36\",\"frame\":{\"family\":\"monitor\",\"color\":\"#2a2a2c\",\"radius\":4,\"bezel\":10,\"statusBar\":0},\"source\":\"https://gs.statcounter.com/screen-resolution-stats/desktop/worldwide\"},{\"id\":\"apple-watch-series-6-44mm\",\"name\":\"Apple Watch Series 6 (44mm)\",\"brand\":\"Apple\",\"category\":\"watch\",\"platform\":\"watchos\",\"width\":184,\"height\":224,\"pixelRatio\":2,\"userAgent\":\"Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.2 Mobile/15E148 Safari/604.1\",\"frame\":{\"family\":\"apple-watch\",\"color\":\"#6b6c6e\",\"radius\":40,\"bezel\":12,\"statusBar\":0},\"year\":2020,\"source\":\"https://www.ios-resolution.com/\"}]");
// src/devices/families.ts
var TABLE = {
	"iphone-pro": {
		style: "island",
		color: "#a7a29a"
	},
	iphone: {
		style: "island",
		color: "#2f3135"
	},
	"iphone-notch": {
		style: "notch",
		color: "#2f3337"
	},
	"iphone-duo-folded": {
		style: "island",
		color: "#c9c6c0"
	},
	"iphone-duo-open": {
		style: "no-cutout",
		color: "#c9c6c0"
	},
	"iphone-home": {
		style: "home-button",
		color: "#34373c"
	},
	pixel: {
		style: "punch-hole",
		color: "#3a3b3d"
	},
	"pixel-hole-left": {
		style: "punch-hole",
		color: "#2c2c2c"
	},
	"galaxy-ultra": {
		style: "punch-hole",
		color: "#8e9aa8"
	},
	"galaxy-s": {
		style: "punch-hole",
		color: "#2d2e30"
	},
	"galaxy-a": {
		style: "punch-hole",
		color: "#3a3b3f"
	},
	"galaxy-flip": {
		style: "punch-hole",
		color: "#2d3d5c"
	},
	"galaxy-fold-open": {
		style: "tablet",
		color: "#a7acb2"
	},
	"android-hole-left": {
		style: "punch-hole",
		color: "#2b2b2d"
	},
	"android-hole-centre": {
		style: "punch-hole",
		color: "#2b2c30"
	},
	"android-waterdrop": {
		style: "notch",
		color: "#2c2c30"
	},
	"android-notch": {
		style: "notch",
		color: "#2d3442"
	},
	"android-notch-wide": {
		style: "notch",
		color: "#c7c9cc"
	},
	"galaxy-fold-cover": {
		style: "punch-hole",
		color: "#3b3d42"
	},
	"galaxy-flip-cover": {
		style: "punch-hole",
		color: "#2d3d5c"
	},
	"android-no-cutout": {
		style: "no-cutout",
		color: "#2b2c2f"
	},
	"ipad-pro": {
		style: "tablet",
		color: "#2e2e30"
	},
	ipad: {
		style: "tablet",
		color: "#d9dadc"
	},
	"ipad-mini": {
		style: "tablet",
		color: "#ded6c8"
	},
	"macbook-notch": {
		style: "laptop",
		color: "#2f2f31"
	},
	macbook: {
		style: "laptop",
		color: "#8e8f92"
	},
	laptop: {
		style: "laptop",
		color: "#3a3b3e"
	},
	monitor: {
		style: "monitor",
		color: "#2a2a2c"
	},
	"studio-display": {
		style: "monitor",
		color: "#c9cacd"
	},
	"studio-display-xdr": {
		style: "monitor",
		color: "#c9cacd"
	},
	"apple-watch": {
		style: "watch",
		color: "#6b6c6e"
	},
	plain: {
		style: "plain",
		color: "#1b1b1b"
	}
};
var FAMILIES = Object.keys(TABLE);
function styleForFamily(f) {
	return TABLE[f].style;
}
var COLOR_RE = /^#[0-9a-f]{6}$/i;
// src/devices/validate.ts
var CATEGORIES = [
	"phone",
	"tablet",
	"desktop",
	"watch"
];
var PLATFORMS = [
	"ios",
	"ipados",
	"android",
	"macos",
	"windows",
	"wearos",
	"watchos"
];
var FRAME_STYLES = [
	"island",
	"notch",
	"punch-hole",
	"home-button",
	"tablet",
	"laptop",
	"monitor",
	"watch",
	"no-cutout",
	"plain"
];
var ID_RE = /^[a-z0-9]+(-[a-z0-9]+)*$/;
var LEGACY_FAMILY = {
	island: "iphone",
	notch: "iphone-notch",
	"punch-hole": "android-hole-centre",
	"home-button": "iphone-home",
	tablet: "ipad",
	laptop: "laptop",
	monitor: "monitor",
	watch: "apple-watch",
	plain: "plain"
};
function isRecord$3(v) {
	return typeof v === "object" && v !== null && !Array.isArray(v);
}
function str(v, field, min, max, errors, trim = false) {
	if (typeof v !== "string") {
		errors.push(`${field} must be a string`);
		return "";
	}
	const s = trim ? v.trim() : v;
	if (s.length < min || s.length > max) errors.push(`${field} must be ${min}-${max} characters`);
	return s;
}
function num(v, field, min, max, integer, errors) {
	if (typeof v !== "number" || !Number.isFinite(v)) {
		errors.push(`${field} must be a number`);
		return 0;
	}
	if (integer && !Number.isInteger(v)) errors.push(`${field} must be an integer`);
	if (v < min || v > max) errors.push(`${field} must be between ${min} and ${max}`);
	return v;
}
function oneOf(v, field, allowed, errors) {
	if (typeof v !== "string" || !allowed.includes(v)) {
		errors.push(`${field} must be one of: ${allowed.join(", ")}`);
		return allowed[0];
	}
	return v;
}
function validateDevice(input) {
	if (!isRecord$3(input)) return {
		ok: false,
		errors: ["device must be an object"]
	};
	const errors = [];
	const id = str(input.id, "id", 1, 200, errors);
	if (typeof input.id === "string" && !ID_RE.test(input.id)) errors.push("id must be kebab-case (a-z, 0-9, hyphens)");
	const name = str(input.name, "name", 1, 60, errors, true);
	const brand = str(input.brand, "brand", 1, 40, errors, true);
	const category = oneOf(input.category, "category", CATEGORIES, errors);
	const platform = oneOf(input.platform, "platform", PLATFORMS, errors);
	const width = num(input.width, "width", 100, 4096, true, errors);
	const height = num(input.height, "height", 100, 4096, true, errors);
	const pixelRatio = num(input.pixelRatio, "pixelRatio", .5, 5, false, errors);
	const userAgent = str(input.userAgent, "userAgent", 1, 512, errors);
	const year = input.year === void 0 ? void 0 : num(input.year, "year", 2e3, 2100, true, errors);
	let frame = {
		family: "plain",
		style: "plain",
		radius: 0,
		bezel: 0,
		statusBar: 0
	};
	if (!isRecord$3(input.frame)) errors.push("frame must be an object");
	else {
		const f = input.frame;
		const family = f.family === void 0 && input.custom === true ? (typeof f.style === "string" ? LEGACY_FAMILY[f.style] : void 0) ?? "plain" : oneOf(f.family, "frame.family", FAMILIES, errors);
		const style = styleForFamily(family);
		if (f.style !== void 0) {
			if (oneOf(f.style, "frame.style", FRAME_STYLES, errors) !== style && FRAME_STYLES.includes(f.style)) errors.push(`frame.style must be "${style}" for family ${family}`);
		}
		frame = {
			family,
			style,
			radius: num(f.radius, "frame.radius", 0, 200, false, errors),
			bezel: num(f.bezel, "frame.bezel", 0, 100, false, errors),
			statusBar: num(f.statusBar, "frame.statusBar", 0, 120, false, errors)
		};
		if (f.color !== void 0) {
			if (typeof f.color === "string" && COLOR_RE.test(f.color)) frame.color = f.color.toLowerCase();
			else errors.push("frame.color must be a #rrggbb colour");
		}
	}
	let source = "";
	if (typeof input.source !== "string") errors.push("source must be a string");
	else if (input.source === "custom" || input.source.startsWith("https://")) source = input.source;
	else errors.push("source must be an https:// URL or 'custom'");
	if (errors.length > 0) return {
		ok: false,
		errors
	};
	const device = {
		id,
		name,
		brand,
		category,
		platform,
		width,
		height,
		pixelRatio,
		userAgent,
		frame,
		source
	};
	if (year !== void 0) device.year = year;
	if (input.custom === true) device.custom = true;
	return {
		ok: true,
		device
	};
}
function validateCatalogue(input) {
	if (!Array.isArray(input)) return {
		devices: [],
		errors: ["catalogue must be an array"]
	};
	const devices = [];
	const errors = [];
	const seen = /* @__PURE__ */ new Set();
	input.forEach((item, i) => {
		const r = validateDevice(item);
		if (!r.ok) {
			errors.push(`device #${i}: ${r.errors.join("; ")}`);
			return;
		}
		if (seen.has(r.device.id)) {
			errors.push(`device #${i}: duplicate id "${r.device.id}"`);
			return;
		}
		seen.add(r.device.id);
		devices.push(r.device);
	});
	return {
		devices,
		errors
	};
}
// src/sim/url.ts
var STORE_HOSTS = /* @__PURE__ */ new Set(["chromewebstore.google.com", "chrome.google.com"]);
function canSimulate(url) {
	if (!url) return false;
	let u;
	try {
		u = new URL(url);
	} catch {
		return false;
	}
	if (u.protocol !== "http:" && u.protocol !== "https:") return false;
	if (STORE_HOSTS.has(u.hostname)) return false;
	return true;
}
// src/sim/geometry.ts
var TOUCH_CATEGORIES = /* @__PURE__ */ new Set([
	"phone",
	"tablet",
	"watch"
]);
function isTouchDevice(device) {
	return TOUCH_CATEGORIES.has(device.category);
}
function clampZoom(z) {
	if (typeof z !== "number" || !Number.isFinite(z)) return 1;
	return Math.min(2, Math.max(.25, z));
}
// src/storage/settings.ts
var chromeLocalStore = {
	async get(key) {
		return (await chrome.storage.local.get(key))[key];
	},
	async set(key, value) {
		await chrome.storage.local.set({ [key]: value });
	}
};
var KEY_DEVICES = "customDevices";
var KEY_FAVOURITES = "favourites";
var KEY_RECENTS = "recents";
var KEY_PREFS = "prefs";
var MAX_CUSTOM = 50;
var MAX_RECENTS = 8;
var DEFAULT_PREFS = {
	lastDeviceId: null,
	zoom: "fit",
	orientation: "portrait",
	scheme: null,
	frameless: false
};
function isRecord$2(v) {
	return typeof v === "object" && v !== null && !Array.isArray(v);
}
function stringList(v) {
	return Array.isArray(v) ? v.filter((x) => typeof x === "string") : [];
}
function normalisePrefs(raw) {
	const p = isRecord$2(raw) ? raw : {};
	return {
		lastDeviceId: typeof p.lastDeviceId === "string" ? p.lastDeviceId : DEFAULT_PREFS.lastDeviceId,
		zoom: p.zoom === "fit" ? "fit" : typeof p.zoom === "number" ? clampZoom(p.zoom) : DEFAULT_PREFS.zoom,
		orientation: p.orientation === "portrait" || p.orientation === "landscape" ? p.orientation : DEFAULT_PREFS.orientation,
		scheme: p.scheme === "light" || p.scheme === "dark" ? p.scheme : DEFAULT_PREFS.scheme,
		frameless: p.frameless === true
	};
}
function randomId() {
	const chars = "abcdefghijklmnopqrstuvwxyz0123456789";
	let s = "";
	for (let i = 0; i < 8; i++) s += chars[Math.floor(Math.random() * 36)];
	return `custom-${s}`;
}
function createSettings(store) {
	async function readDevices() {
		const raw = await store.get(KEY_DEVICES);
		if (!Array.isArray(raw)) return [];
		const out = [];
		for (const item of raw) {
			const r = validateDevice(item);
			if (r.ok) out.push(r.device);
		}
		return out;
	}
	async function readFavourites() {
		return stringList(await store.get(KEY_FAVOURITES));
	}
	async function readRecents() {
		return stringList(await store.get(KEY_RECENTS));
	}
	return {
		getCustomDevices: readDevices,
		async saveCustomDevice(input) {
			let candidate = input;
			if (isRecord$2(input)) {
				const copy = { ...input };
				if (copy.id === void 0) copy.id = randomId();
				if (copy.frame === void 0) copy.frame = {
					family: "plain",
					radius: 24,
					bezel: 12,
					statusBar: 0
				};
				if (copy.brand === void 0) copy.brand = "Custom";
				if (copy.year === void 0) copy.year = (/* @__PURE__ */ new Date()).getFullYear();
				copy.custom = true;
				copy.source = "custom";
				candidate = copy;
			}
			const result = validateDevice(candidate);
			if (!result.ok) return result;
			const devices = await readDevices();
			const index = devices.findIndex((d) => d.id === result.device.id);
			if (index === -1 && devices.length >= MAX_CUSTOM) return {
				ok: false,
				errors: [`You can save at most ${MAX_CUSTOM} custom devices`]
			};
			if (index === -1) devices.push(result.device);
			else devices[index] = result.device;
			await store.set(KEY_DEVICES, devices);
			return result;
		},
		async deleteCustomDevice(id) {
			const devices = await readDevices();
			await store.set(KEY_DEVICES, devices.filter((d) => d.id !== id));
			await store.set(KEY_FAVOURITES, (await readFavourites()).filter((x) => x !== id));
			await store.set(KEY_RECENTS, (await readRecents()).filter((x) => x !== id));
		},
		getFavourites: readFavourites,
		async toggleFavourite(id) {
			const favs = await readFavourites();
			const next = favs.includes(id) ? favs.filter((x) => x !== id) : [...favs, id];
			await store.set(KEY_FAVOURITES, next);
			return next;
		},
		getRecents: readRecents,
		async pushRecent(id) {
			const next = [id, ...(await readRecents()).filter((x) => x !== id)].slice(0, MAX_RECENTS);
			await store.set(KEY_RECENTS, next);
			return next;
		},
		async getPrefs() {
			return normalisePrefs(await store.get(KEY_PREFS));
		},
		async setPrefs(patch) {
			const next = normalisePrefs({
				...normalisePrefs(await store.get(KEY_PREFS)),
				...patch
			});
			await store.set(KEY_PREFS, next);
			return next;
		}
	};
}
// src/devices/userAgents.ts
var CHROME_FULL = "140.0.0.0";
var iphoneUa = (os, version) => `Mozilla/5.0 (iPhone; CPU iPhone OS ${os} like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/${version} Mobile/15E148 Safari/604.1`;
iphoneUa("18_7", "27.2");
iphoneUa("18_7", "18.7");
iphoneUa("16_7", "16.7");
// src/devices/clientHints.ts
var CHROME_MAJOR = CHROME_FULL.split(".")[0];
var GREASE = {
	brand: "Not)A;Brand",
	version: "24"
};
var APPLE = /* @__PURE__ */ new Set([
	"ios",
	"ipados",
	"macos",
	"watchos"
]);
function freezeBrands(brands) {
	return Object.freeze(brands.map((b) => Object.freeze({ ...b })));
}
function chromeBrands() {
	return freezeBrands([
		{
			brand: "Chromium",
			version: CHROME_MAJOR
		},
		{
			brand: "Google Chrome",
			version: CHROME_MAJOR
		},
		GREASE
	]);
}
function chromeFullVersionList() {
	return freezeBrands([
		{
			brand: "Chromium",
			version: CHROME_FULL
		},
		{
			brand: "Google Chrome",
			version: CHROME_FULL
		},
		{
			brand: GREASE.brand,
			version: `${GREASE.version}.0.0.0`
		}
	]);
}
function formatBrandList(brands) {
	return brands.map((b) => `"${b.brand}";v="${b.version}"`).join(", ");
}
function hintProfile(platform, category) {
	if (APPLE.has(platform)) return null;
	const mobile = category !== "desktop";
	if (platform === "windows") return {
		mobile: false,
		platform: "Windows",
		platformVersion: "15.0.0",
		model: "",
		brands: chromeBrands(),
		fullVersionList: chromeFullVersionList()
	};
	return {
		mobile,
		platform: "Android",
		platformVersion: "10.0.0",
		model: "",
		brands: chromeBrands(),
		fullVersionList: chromeFullVersionList()
	};
}
var CLIENT_HINT_HEADERS = [
	"sec-ch-ua",
	"sec-ch-ua-mobile",
	"sec-ch-ua-platform",
	"sec-ch-ua-full-version-list",
	"sec-ch-ua-platform-version",
	"sec-ch-ua-model"
];
var MAX_RULE_ID = 2147483647;
var MODIFY_HEADERS = "modifyHeaders";
var REMOVE = "remove";
var SET = "set";
var types = (...t) => t;
var MAIN_TYPES = types("main_frame");
var SUBFRAME_TYPES = types("sub_frame");
var TOP_PAGE_CSP = "script-src 'none'; object-src 'none'";
var SUB_TYPES = types("sub_frame", "stylesheet", "script", "image", "font", "xmlhttprequest", "media", "websocket", "ping", "other");
function idsFromBase(base) {
	return [
		base,
		base + 1,
		base + 2,
		base + 3
	];
}
function buildRules(tabId, ids, device) {
	if (!Number.isInteger(tabId) || tabId < 0) throw new Error(`Invalid tabId: ${tabId}`);
	if (!Array.isArray(ids) || ids.length !== 4) throw new Error(`Expected 4 rule ids`);
	for (const id of ids) if (!Number.isInteger(id) || id < 1 || id > MAX_RULE_ID) throw new Error(`Invalid rule id: ${id}`);
	const hints = hintProfile(device.platform, device.category);
	const requestHints = hints ? [
		{
			header: "sec-ch-ua",
			operation: SET,
			value: formatBrandList(hints.brands)
		},
		{
			header: "sec-ch-ua-mobile",
			operation: SET,
			value: hints.mobile ? "?1" : "?0"
		},
		{
			header: "sec-ch-ua-platform",
			operation: SET,
			value: `"${hints.platform}"`
		},
		{
			header: "sec-ch-ua-full-version-list",
			operation: SET,
			value: formatBrandList(hints.fullVersionList)
		},
		{
			header: "sec-ch-ua-platform-version",
			operation: SET,
			value: `"${hints.platformVersion}"`
		},
		{
			header: "sec-ch-ua-model",
			operation: SET,
			value: `"${hints.model}"`
		}
	] : CLIENT_HINT_HEADERS.map((header) => ({
		header,
		operation: REMOVE
	}));
	return [
		{
			id: ids[0],
			priority: 1,
			action: {
				type: MODIFY_HEADERS,
				responseHeaders: [{
					header: "x-frame-options",
					operation: REMOVE
				}, {
					header: "content-security-policy",
					operation: SET,
					value: TOP_PAGE_CSP
				}]
			},
			condition: {
				tabIds: [tabId],
				resourceTypes: MAIN_TYPES
			}
		},
		{
			id: ids[1],
			priority: 1,
			action: {
				type: MODIFY_HEADERS,
				responseHeaders: [{
					header: "x-frame-options",
					operation: REMOVE
				}, {
					header: "content-security-policy",
					operation: REMOVE
				}]
			},
			condition: {
				tabIds: [tabId],
				resourceTypes: SUBFRAME_TYPES
			}
		},
		{
			id: ids[2],
			priority: 1,
			action: {
				type: MODIFY_HEADERS,
				requestHeaders: [{
					header: "user-agent",
					operation: SET,
					value: device.userAgent
				}]
			},
			condition: {
				tabIds: [tabId],
				resourceTypes: SUB_TYPES
			}
		},
		{
			id: ids[3],
			priority: 1,
			action: {
				type: MODIFY_HEADERS,
				requestHeaders: requestHints
			},
			condition: {
				tabIds: [tabId],
				resourceTypes: SUB_TYPES
			}
		}
	];
}
// src/background/lifecycle.ts
function isRecord$1(v) {
	return typeof v === "object" && v !== null && !Array.isArray(v);
}
function toEntry(v) {
	if (!isRecord$1(v) || !Number.isInteger(v.base) || v.base < 1 || !isRecord$1(v.device)) return null;
	const entry = {
		base: v.base,
		device: v.device
	};
	if (typeof v.lastUrl === "string" && canSimulate(v.lastUrl)) entry.lastUrl = v.lastUrl;
	return entry;
}
async function readState(deps) {
	const raw = await deps.getState();
	const simTabs = {};
	let nextBase = 1;
	if (isRecord$1(raw)) {
		if (isRecord$1(raw.simTabs)) for (const [k, v] of Object.entries(raw.simTabs)) {
			const entry = toEntry(v);
			if (entry) simTabs[k] = entry;
		}
		if (Number.isInteger(raw.nextBase) && raw.nextBase >= 1) nextBase = raw.nextBase;
	}
	for (const e of Object.values(simTabs)) nextBase = Math.max(nextBase, e.base + 4);
	return {
		simTabs,
		nextBase
	};
}
var queue = Promise.resolve();
function serialised(fn) {
	const run = queue.then(fn, fn);
	queue = run.catch(() => void 0);
	return run;
}
function enable(deps, tabId, device) {
	return serialised(() => applyDevice(deps, tabId, device, false)).then(() => void 0);
}
function enableIfTracked(deps, tabId, device) {
	return serialised(() => applyDevice(deps, tabId, device, true));
}
async function applyDevice(deps, tabId, device, onlyIfTracked) {
	const state = await readState(deps);
	const key = String(tabId);
	const existing = state.simTabs[key];
	if (onlyIfTracked && !existing) return false;
	const base = existing ? existing.base : state.nextBase;
	const ids = idsFromBase(base);
	const addRules = buildRules(tabId, ids, device);
	await deps.updateSessionRules({
		removeRuleIds: [...ids],
		addRules
	});
	const previous = existing?.device;
	state.simTabs[key] = existing ? {
		...existing,
		base,
		device
	} : {
		base,
		device
	};
	if (!existing) state.nextBase = base + 4;
	try {
		await deps.setState(state);
	} catch (e) {
		if (!existing) await deps.updateSessionRules({ removeRuleIds: [...ids] }).catch(() => void 0);
		else if (previous) await deps.updateSessionRules({
			removeRuleIds: [...ids],
			addRules: buildRules(tabId, ids, previous)
		}).catch(() => void 0);
		throw e;
	}
	return true;
}
function disable(deps, tabId) {
	return serialised(async () => {
		const state = await readState(deps);
		const key = String(tabId);
		const entry = state.simTabs[key];
		if (!entry) return false;
		await deps.updateSessionRules({ removeRuleIds: [...idsFromBase(entry.base)] });
		delete state.simTabs[key];
		await deps.setState(state);
		return true;
	});
}
async function entryFor(deps, tabId) {
	return (await readState(deps)).simTabs[String(tabId)] ?? null;
}
async function reconcile(deps, liveTabIds) {
	const live = new Set(liveTabIds.map(String));
	const state = await readState(deps);
	const removed = [];
	for (const key of Object.keys(state.simTabs)) {
		if (live.has(key)) continue;
		if (await disable(deps, Number(key))) removed.push(Number(key));
	}
	return removed;
}
function sweepOrphanRules(deps) {
	return serialised(async () => {
		const rules = await deps.getSessionRules();
		const state = await readState(deps);
		const orphans = [];
		for (const r of rules) {
			const tabId = r.condition?.tabIds?.[0];
			const entry = typeof tabId === "number" ? state.simTabs[String(tabId)] : void 0;
			if (!entry || r.id < entry.base || r.id >= entry.base + 4) orphans.push(r.id);
		}
		if (orphans.length > 0) await deps.updateSessionRules({ removeRuleIds: orphans });
		return orphans;
	});
}
var CONTENT_SCRIPTS = [{
	id: "framefit-main",
	js: ["main-world.js"],
	matches: ["http://*/*", "https://*/*"],
	allFrames: true,
	runAt: "document_start",
	world: "MAIN",
	persistAcrossSessions: false
}, {
	id: "framefit-frame",
	js: ["frame.js"],
	matches: ["http://*/*", "https://*/*"],
	allFrames: true,
	runAt: "document_start",
	persistAcrossSessions: false
}];
var SCRIPT_IDS = CONTENT_SCRIPTS.map((s) => s.id);
function scriptsWanted(trackedCount) {
	return trackedCount > 0;
}
function syncContentScripts(deps) {
	return serialised(async () => {
		const state = await readState(deps);
		const present = new Set((await deps.getRegisteredContentScripts({ ids: SCRIPT_IDS })).map((s) => s.id));
		if (scriptsWanted(Object.keys(state.simTabs).length)) {
			const missing = CONTENT_SCRIPTS.filter((s) => !present.has(s.id));
			if (missing.length > 0) await deps.registerContentScripts(missing.map((s) => ({ ...s })));
		} else {
			const ids = SCRIPT_IDS.filter((id) => present.has(id));
			if (ids.length > 0) await deps.unregisterContentScripts({ ids });
		}
	});
}
function setLastUrl(deps, tabId, url) {
	return serialised(async () => {
		if (!canSimulate(url)) return false;
		const state = await readState(deps);
		const entry = state.simTabs[String(tabId)];
		if (!entry) return false;
		entry.lastUrl = url;
		await deps.setState(state);
		return true;
	});
}
function exitTarget(entry, messageUrl) {
	if (entry.lastUrl) return entry.lastUrl;
	if (messageUrl !== void 0 && canSimulate(messageUrl)) return messageUrl;
	return null;
}
function amISimReply(entry) {
	return {
		sim: entry !== null,
		touch: entry !== null && isTouchDevice(entry.device)
	};
}
var HEX_COLOUR = /^#(?:[0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i;
var RGB_COLOUR = /^rgba?\(\d{1,3}(?:\.\d+)?, ?\d{1,3}(?:\.\d+)?, ?\d{1,3}(?:\.\d+)?(?:, ?(?:\d*\.)?\d+)?\)$/;
function sanitizeTheme(color) {
	if (typeof color !== "string" || color.length > 40) return null;
	return HEX_COLOUR.test(color) || RGB_COLOUR.test(color) ? color : null;
}
function themeRelay(msg) {
	if (!isRecord$1(msg)) return null;
	const color = sanitizeTheme(msg.color);
	const source = msg.source;
	if (color === null || source !== "meta" && source !== "background") return null;
	return {
		type: "frame/theme",
		color,
		source
	};
}
// src/content/viewport.ts
var MIN_WIDTH = 200;
var MAX_WIDTH = 5e3;
function clampLayoutWidth(n) {
	if (typeof n !== "number" || !Number.isFinite(n)) return null;
	return Math.min(MAX_WIDTH, Math.max(MIN_WIDTH, Math.round(n)));
}
// src/background/route.ts
var NOT_VISIBLE = "Show this tab to take a screenshot.";
var IGNORE = { kind: "ignore" };
function isRecord(v) {
	return typeof v === "object" && v !== null && !Array.isArray(v);
}
function route(msg, sender, entry) {
	if (!isRecord(msg) || typeof msg.type !== "string") return IGNORE;
	const { frameId } = sender;
	if (msg.type === "frame/am-i-sim") return {
		kind: "reply",
		reply: amISimReply(entry)
	};
	if (msg.type.startsWith("frame/")) {
		if (!entry || typeof frameId !== "number" || frameId === 0) return IGNORE;
		switch (msg.type) {
			case "frame/navigated": {
				if (typeof msg.url !== "string" || msg.top !== true) return IGNORE;
				const title = typeof msg.title === "string" ? msg.title : "";
				return {
					kind: "relay-top",
					message: {
						type: "frame/navigated",
						url: msg.url,
						title,
						top: true
					},
					lastUrl: msg.url
				};
			}
			case "frame/scrolled":
				if (msg.dir !== "up" && msg.dir !== "down") return IGNORE;
				return {
					kind: "relay-top",
					message: {
						type: "frame/scrolled",
						dir: msg.dir,
						atTop: msg.atTop === true
					}
				};
			case "frame/viewport": {
				if (msg.width !== null && typeof msg.width !== "number") return IGNORE;
				const width = msg.width === null ? null : clampLayoutWidth(msg.width);
				if (msg.width !== null && width === null) return IGNORE;
				return {
					kind: "relay-top",
					message: {
						type: "frame/viewport",
						width
					}
				};
			}
			case "frame/theme": {
				const relay = themeRelay(msg);
				return relay ? {
					kind: "relay-top",
					message: relay
				} : IGNORE;
			}
		}
		return IGNORE;
	}
	if (!entry || frameId !== 0) return IGNORE;
	switch (msg.type) {
		case "sim/hello": return {
			kind: "reply",
			reply: { device: entry.device }
		};
		case "sim/apply-device": return {
			kind: "apply-device",
			device: msg.device
		};
		case "sim/exit": return typeof msg.url === "string" ? {
			kind: "exit",
			url: msg.url
		} : { kind: "exit" };
		case "sim/go":
			if (msg.action !== "back" && msg.action !== "forward" && msg.action !== "reload") return IGNORE;
			return {
				kind: "go",
				message: {
					type: "sim/go",
					action: msg.action
				}
			};
		case "sim/request-bypass": return { kind: "request-bypass" };
		case "sim/open-tab": return typeof msg.url === "string" && canSimulate(msg.url) ? {
			kind: "open-tab",
			url: msg.url
		} : IGNORE;
		case "sim/capture": {
			const windowId = sender.tab?.windowId;
			if (sender.tab?.active !== true || typeof windowId !== "number") return {
				kind: "reply",
				reply: {
					ok: false,
					error: NOT_VISIBLE
				}
			};
			return {
				kind: "capture",
				windowId
			};
		}
	}
	return IGNORE;
}
// src/background/swBypass.ts
var PROTOCOL = "1.3";
async function bypassServiceWorkers(api, tabId) {
	const target = { tabId };
	let attachedNow = true;
	try {
		await api.attach(target, PROTOCOL);
	} catch {
		attachedNow = false;
	}
	try {
		await api.sendCommand(target, "Network.enable");
		await api.sendCommand(target, "Network.setBypassServiceWorker", { bypass: true });
		return true;
	} catch {
		if (attachedNow) await api.detach(target).catch(() => void 0);
		return false;
	}
}
async function releaseServiceWorkers(api, tabId) {
	await api.detach({ tabId }).catch(() => void 0);
}
var BYPASS_LOST = "Debugging was turned off, so this site’s service worker is active again. If the page stops loading, close and reopen device view.";
function detachNotice(reason) {
	return reason === "target_closed" ? null : BYPASS_LOST;
}
function strayTabs(targets, tracked) {
	const out = [];
	for (const t of targets) if (t.attached && typeof t.tabId === "number" && !tracked.has(t.tabId)) out.push(t.tabId);
	return out;
}
var DEBUGGER_PERMISSION = { permissions: ["debugger"] };
var CONSENT_PAGE = "consent.html";
// src/background/index.ts
var SESSION_KEY = "ff";
var HIDE_CSS = "html{visibility:hidden!important}";
var BADGE_NO = "#a33b32";
async function paintBadge(tabId, text) {
	try {
		await chrome.action.setBadgeText({
			tabId,
			text
		});
		await chrome.action.setBadgeBackgroundColor({
			tabId,
			color: BADGE_NO
		});
	} catch {}
}
var iconSet = (name) => Object.fromEntries([
	16,
	24,
	32
].map((n) => [String(n), `icons/${name}-${n}.png`]));
async function paintIcon(tabId, on) {
	try {
		await chrome.action.setIcon({
			tabId,
			path: iconSet(on ? "icon-close" : "icon")
		});
	} catch {}
}
async function hidePage(tabId) {
	try {
		await chrome.scripting.insertCSS({
			target: { tabId },
			css: HIDE_CSS
		});
	} catch {}
}
async function unhidePage(tabId) {
	for (let i = 0; i < 8; i++) try {
		await chrome.scripting.removeCSS({
			target: { tabId },
			css: HIDE_CSS
		});
	} catch {
		return;
	}
}
var debuggerApi = {
	attach: async (target, version) => chrome.debugger.attach(target, version),
	detach: async (target) => chrome.debugger.detach(target),
	sendCommand: async (target, method, params) => chrome.debugger.sendCommand(target, method, params)
};
async function hasDebugger() {
	try {
		return await chrome.permissions.contains(DEBUGGER_PERMISSION) === true;
	} catch {
		return false;
	}
}
async function pageUsesServiceWorker(tabId) {
	try {
		const [r] = await chrome.scripting.executeScript({
			target: { tabId },
			func: () => Boolean(navigator.serviceWorker?.controller)
		});
		return r?.result === true;
	} catch {
		return false;
	}
}
async function bypassAndReload(tabId) {
	watchDetach();
	const on = await bypassServiceWorkers(debuggerApi, tabId);
	await chrome.tabs.reload(tabId).catch(() => void 0);
	return on;
}
var deps = {
	updateSessionRules: (o) => chrome.declarativeNetRequest.updateSessionRules(o),
	getSessionRules: () => chrome.declarativeNetRequest.getSessionRules(),
	async getState() {
		return (await chrome.storage.session.get(SESSION_KEY))[SESSION_KEY];
	},
	async setState(s) {
		await chrome.storage.session.set({ [SESSION_KEY]: s });
	},
	getRegisteredContentScripts: (filter) => chrome.scripting.getRegisteredContentScripts(filter),
	registerContentScripts: (scripts) => chrome.scripting.registerContentScripts(scripts),
	unregisterContentScripts: (filter) => chrome.scripting.unregisterContentScripts(filter)
};
var syncScripts = () => syncContentScripts(deps).catch(() => void 0);
var settings = createSettings(chromeLocalStore);
var catalogue = validateCatalogue(devices_default).devices;
async function pickDevice() {
	const prefs = await settings.getPrefs();
	if (prefs.lastDeviceId) {
		const id = prefs.lastDeviceId;
		const found = catalogue.find((d) => d.id === id) ?? (await settings.getCustomDevices()).find((d) => d.id === id);
		if (found) return found;
	}
	return catalogue.find((d) => d.category === "phone") ?? null;
}
async function reconcileWithTabs() {
	await reconcile(deps, (await chrome.tabs.query({})).map((t) => t.id).filter((id) => typeof id === "number"));
	await syncScripts();
	await releaseStrayDebuggers();
}
async function releaseStrayDebuggers() {
	try {
		const state = await deps.getState();
		const tracked = new Set(Object.keys(state?.simTabs ?? {}).map(Number));
		const targets = await chrome.debugger.getTargets();
		for (const tabId of strayTabs(targets, tracked)) {
			if (await entryFor(deps, tabId)) continue;
			await releaseServiceWorkers(debuggerApi, tabId);
		}
	} catch {}
}
sweepOrphanRules(deps).catch(() => void 0).then(syncScripts).then(releaseStrayDebuggers);
async function forget(tabId) {
	await releaseServiceWorkers(debuggerApi, tabId);
	await disable(deps, tabId).catch(() => void 0);
	await syncScripts();
}
async function leave(tabId, entry, messageUrl) {
	await disable(deps, tabId);
	await releaseServiceWorkers(debuggerApi, tabId);
	await syncScripts();
	await paintBadge(tabId, "");
	await paintIcon(tabId, false);
	await unhidePage(tabId);
	try {
		await chrome.action.setTitle({
			tabId,
			title: "FrameFit: show device view"
		});
	} catch {}
	const url = exitTarget(entry, messageUrl);
	if (url) await chrome.tabs.update(tabId, { url });
	else await chrome.tabs.reload(tabId);
}
async function toggle(tab) {
	if (tab.id === void 0) return;
	const entry = await entryFor(deps, tab.id);
	if (entry) await leave(tab.id, entry);
	else if (canSimulate(tab.url)) {
		const device = await pickDevice();
		if (!device) {
			await paintBadge(tab.id, "!");
			return;
		}
		await enable(deps, tab.id, device);
		try {
			await syncContentScripts(deps);
		} catch (e) {
			await forget(tab.id);
			throw e;
		}
		await paintBadge(tab.id, "");
		await paintIcon(tab.id, true);
		try {
			await chrome.action.setTitle({
				tabId: tab.id,
				title: "FrameFit: close device view"
			});
		} catch {}
		if (await hasDebugger() && await pageUsesServiceWorker(tab.id)) {
			watchDetach();
			await bypassServiceWorkers(debuggerApi, tab.id);
		}
		await chrome.tabs.reload(tab.id);
	} else {
		await paintBadge(tab.id, "!");
		try {
			await chrome.action.setTitle({
				tabId: tab.id,
				title: "FrameFit cannot show this page"
			});
		} catch {}
	}
}
chrome.action.onClicked.addListener((tab) => toggle(tab).catch(async () => {
	if (tab.id !== void 0) await paintBadge(tab.id, "!");
}));
chrome.commands.onCommand.addListener((command) => {
	(async () => {
		const [tab] = await chrome.tabs.query({
			active: true,
			lastFocusedWindow: true
		});
		if (tab?.id === void 0) return;
		const entry = await entryFor(deps, tab.id);
		if (!entry) return;
		if (command === "exit") await leave(tab.id, entry);
		else if (command === "rotate") await chrome.tabs.sendMessage(tab.id, {
			type: "sim/command",
			command: "rotate"
		}).catch(() => void 0);
	})().catch(() => void 0);
});
chrome.tabs.onUpdated.addListener(async (tabId, info, tab) => {
	if (info.status !== "loading" && info.status !== "complete") return;
	if (!canSimulate(tab.url) || !await entryFor(deps, tabId)) return;
	try {
		if (info.status === "loading") await hidePage(tabId);
		await chrome.scripting.executeScript({
			target: {
				tabId,
				allFrames: false
			},
			files: ["overlay.js"],
			injectImmediately: true
		});
	} catch {}
});
var detachWatched = false;
function watchDetach() {
	if (detachWatched || !chrome.debugger?.onDetach) return;
	detachWatched = true;
	chrome.debugger.onDetach.addListener((source, reason) => {
		const tabId = source.tabId;
		if (typeof tabId !== "number") return;
		(async () => {
			if (!await entryFor(deps, tabId)) return;
			const text = detachNotice(reason);
			if (text) await chrome.tabs.sendMessage(tabId, {
				type: "sim/notice",
				text
			}, { frameId: 0 }).catch(() => void 0);
		})();
	});
}
try {
	watchDetach();
	chrome.permissions.onAdded.addListener(() => watchDetach());
} catch {}
chrome.tabs.onRemoved.addListener((tabId) => {
	forget(tabId);
	unhidePage(tabId);
});
chrome.tabs.onReplaced.addListener((_added, removed) => {
	forget(removed);
});
chrome.runtime.onStartup.addListener(() => {
	reconcileWithTabs().catch(() => void 0);
});
chrome.runtime.onInstalled.addListener(() => {
	reconcileWithTabs().catch(() => void 0);
});
async function capture(tabId, windowId) {
	try {
		const tab = await chrome.tabs.get(tabId);
		if (!tab.active || tab.windowId !== windowId) return {
			ok: false,
			error: "Show this tab to take a screenshot."
		};
		const dataUrl = await chrome.tabs.captureVisibleTab(windowId, { format: "png" });
		const [now] = await chrome.tabs.query({
			active: true,
			windowId
		});
		if (now?.id !== tabId) return {
			ok: false,
			error: "The tab changed during the screenshot. Try again."
		};
		return {
			ok: true,
			dataUrl
		};
	} catch (e) {
		return {
			ok: false,
			error: e instanceof Error ? e.message : "Could not capture the tab."
		};
	}
}
async function handle(msg, tabId, sender, respond) {
	const entry = await entryFor(deps, tabId);
	const r = route(msg, sender, entry);
	switch (r.kind) {
		case "ignore": return;
		case "reply": return r.reply;
		case "relay-top":
			if (r.lastUrl !== void 0) await setLastUrl(deps, tabId, r.lastUrl).catch(() => false);
			await chrome.tabs.sendMessage(tabId, r.message, { frameId: 0 }).catch(() => void 0);
			return;
		case "apply-device": {
			const v = validateDevice(r.device);
			if (!v.ok) return {
				ok: false,
				error: v.errors.join("; ")
			};
			try {
				if (!await enableIfTracked(deps, tabId, v.device)) return {
					ok: false,
					error: "Device view is off in this tab."
				};
				await syncScripts();
				await settings.setPrefs({ lastDeviceId: v.device.id });
				return { ok: true };
			} catch (e) {
				return {
					ok: false,
					error: e instanceof Error ? e.message : String(e)
				};
			}
		}
		case "exit":
			respond({ ok: true });
			if (entry) await leave(tabId, entry, r.url);
			return;
		case "go":
			await chrome.tabs.sendMessage(tabId, r.message).catch(() => void 0);
			return;
		case "capture": return capture(tabId, r.windowId);
		case "request-bypass": {
			if (!entry) return { ok: false };
			if (await hasDebugger()) {
				respond({
					ok: true,
					asked: false
				});
				await bypassAndReload(tabId);
				return;
			}
			const here = await chrome.tabs.get(tabId).catch(() => null);
			await chrome.tabs.create({
				url: chrome.runtime.getURL(`${CONSENT_PAGE}?tab=${tabId}`),
				...here ? {
					index: here.index + 1,
					windowId: here.windowId
				} : {}
			}).catch(() => void 0);
			return {
				ok: true,
				asked: true
			};
		}
		case "open-tab": {
			const here = await chrome.tabs.get(tabId).catch(() => null);
			await chrome.tabs.create({
				url: r.url,
				...here ? {
					index: here.index + 1,
					windowId: here.windowId
				} : {}
			}).catch(() => void 0);
			return;
		}
	}
}
async function consentAnswer(msg, pageTabId) {
	if (typeof msg !== "object" || msg === null) return;
	const m = msg;
	if (m.type !== "consent/granted" && m.type !== "consent/declined") return;
	const tabId = m.tabId;
	if (typeof tabId !== "number" || !Number.isInteger(tabId)) return;
	const tracked = await entryFor(deps, tabId);
	if (tracked && m.type === "consent/granted" && await hasDebugger()) await bypassAndReload(tabId);
	if (tracked) await chrome.tabs.update(tabId, { active: true }).catch(() => void 0);
	if (typeof pageTabId === "number") await chrome.tabs.remove(pageTabId).catch(() => void 0);
}
chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
	if (sender.id === chrome.runtime.id && sender.url?.startsWith(chrome.runtime.getURL("consent.html"))) {
		sendResponse({ ok: true });
		consentAnswer(msg, sender.tab?.id).catch(() => void 0);
		return;
	}
	const tabId = sender.tab?.id;
	if (sender.id !== chrome.runtime.id || typeof tabId !== "number") return;
	if (typeof msg !== "object" || msg === null || typeof msg.type !== "string") return;
	let replied = false;
	const respond = (r) => {
		if (replied) return;
		replied = true;
		sendResponse(r);
	};
	handle(msg, tabId, {
		frameId: sender.frameId,
		tab: {
			active: sender.tab?.active,
			windowId: sender.tab?.windowId
		}
	}, respond).then((r) => respond(r), () => respond(void 0));
	return true;
});
