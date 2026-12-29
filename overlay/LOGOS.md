# Karam Logo & Icon Inventory (`microsoft/vscode` tag `1.151.1`)

All logo, icon, watermark, and brand assets discovered across the entire upstream repository.
Every entry below has been replaced with the final **high-quality Karam logo** assets rendered from the user-supplied SVGs:

- **App Icon (dark squircle + ivory/gold K):** `karam-bg-yk37n4.svg` (rendered at `1024×1024` via headless Chromium + Lanczos resampling via Pillow)
- **Transparent UI Logo (dark theme):** `karam-transparent-wnjwqe.svg` (C2PA metadata stripped)
- **Transparent UI Logo (light theme):** `karam-transparent-dark-7im8gx.svg` (C2PA metadata stripped)
- **Editor Watermark (`Ctrl+N` / empty editor):** `karam-watermark-uip1aq.svg` (themed opacity/fill per color scheme)

## Linux App & RPM Icons

| Upstream Path | Format / Size | Used By | Status |
|---|---|---|---|
| `resources/linux/code.png` | PNG `1024x1024` | Window icon (`windows.ts`), `/usr/share/pixmaps/karam.png`, `.desktop` `Icon=karam`, Snap icon | Replaced (`karam-bg` 1024×1024 RGBA) |
| `resources/linux/rpm/code.xpm` | XPM `256x256` (64-color) | RPM spec `Icon: karam.xpm` (`SOURCES/karam.xpm`) | Replaced (`karam-bg` quantized XPM) |

## Workbench UI, Title Bar, Welcome & Onboarding Logos

| Upstream Path | Format / Size | Used By | Status |
|---|---|---|---|
| `src/vs/workbench/browser/media/code-icon.svg` | SVG (`340x340` viewBox) | Title bar `.window-appicon`, Welcome/Getting Started tab icon, Walkthrough icon, Onboarding icon, Banner icon, Update tooltip icon, Chat screenshot setup | Replaced (`karam-transparent` vector SVG) |

## Empty-Editor Watermark (`Ctrl+N` / Empty Group)

| Upstream Path | Format / Size | Used By | Status |
|---|---|---|---|
| `src/vs/workbench/browser/parts/editor/media/letterpress-dark.svg` | SVG `260x260` | Empty editor watermark (`vs-dark` theme, `editorgroupview.css`) | Replaced (`karam-watermark`, `#e9e6df` @ `0.16`) |
| `src/vs/workbench/browser/parts/editor/media/letterpress-light.svg` | SVG `260x260` | Empty editor watermark (light theme, `editorgroupview.css`) | Replaced (`karam-watermark`, `#0b0c0f` @ `0.12`) |
| `src/vs/workbench/browser/parts/editor/media/letterpress-hcDark.svg` | SVG `260x260` | Empty editor watermark (`hc-black` theme, `editorgroupview.css`) | Replaced (`karam-watermark`, `#ffd98f` @ `0.32`) |
| `src/vs/workbench/browser/parts/editor/media/letterpress-hcLight.svg` | SVG `260x260` | Empty editor watermark (`hc-light` theme, `editorgroupview.css`) | Replaced (`karam-watermark`, `#000000` @ `0.28`) |

## Server / Web Icons

| Upstream Path | Format / Size | Used By | Status |
|---|---|---|---|
| `resources/server/code-192.png` | PNG `192x192` | Web manifest `192x192` icon (`resources/server/manifest.json`) | Replaced (`karam-bg` 192×192 PNG) |
| `resources/server/code-512.png` | PNG `512x512` | Web manifest `512x512` icon (`resources/server/manifest.json`) | Replaced (`karam-bg` 512×512 PNG) |
| `resources/server/favicon.ico` | ICO `16/32/48/64` | Web / remote server browser tab favicon | Replaced (`karam-bg` multi-size ICO) |

## Sessions / Inline Logo Assets

| Upstream Path | Format / Size | Used By | Status |
|---|---|---|---|
| `src/vs/sessions/browser/media/vscode-icon.svg` | SVG | `src/vs/sessions/browser/media/openInVSCode.css` | Replaced (`karam-transparent` vector SVG) |
| `src/vs/sessions/browser/media/sessions-logo-dark.svg` | SVG | Sessions mobile/new-session & policy-blocked views (dark) | Replaced (`karam-transparent` vector SVG) |
| `src/vs/sessions/browser/media/sessions-logo-light.svg` | SVG | Sessions mobile/new-session & policy-blocked views (light) | Replaced (`karam-transparent-dark` vector SVG) |
| `src/vs/sessions/contrib/chat/browser/media/letterpress-sessions-dark.svg` | SVG `128x128` | Sessions empty-chat watermark (dark) | Replaced (`karam-watermark`, `#e9e6df` @ `0.18`) |
| `src/vs/sessions/contrib/chat/browser/media/letterpress-sessions-light.svg` | SVG `128x128` | Sessions empty-chat watermark (light) | Replaced (`karam-watermark`, `#0b0c0f` @ `0.14`) |
| `src/vs/sessions/contrib/aquarium/browser/vscodeLogoPath.ts` | TypeScript SVG path | Inline silhouette rendered as fish `<symbol>` in sessions aquarium | Replaced (Karam geometric K silhouette) |

## About Dialog

| Component | Notes |
|---|---|
| `src/vs/workbench/common/dialogs.ts` (`showAboutDialog`) | Renders text-only title/details using `product.nameLong` (`Karam`) and version. On Linux the window icon comes from `resources/linux/code.png` (replaced above). |

## Built-in Auth Extension Icons

| Upstream Path | Format / Size | Used By | Status |
|---|---|---|---|
| `extensions/github-authentication/media/code-icon.svg` | SVG | GitHub auth redirect page icon | Replaced (`karam-transparent` vector SVG) |
| `extensions/github-authentication/media/favicon.ico` | ICO `16/32/48/64` | GitHub auth redirect page favicon | Replaced (`karam-bg` multi-size ICO) |
| `extensions/github-authentication/media/icon.png` | PNG `256x256` | GitHub auth redirect page PNG icon | Replaced (`karam-bg` 256×256 PNG) |
| `extensions/microsoft-authentication/media/favicon.ico` | ICO `16/32/48/64` | Microsoft auth redirect page favicon | Replaced (`karam-bg` multi-size ICO) |
| `extensions/microsoft-authentication/media/icon.png` | PNG `256x256` | Microsoft auth redirect page PNG icon | Replaced (`karam-bg` 256×256 PNG) |

## Cross-Platform App & Installer Logos (macOS / Windows)

| Upstream Path | Format / Size | Used By | Status |
|---|---|---|---|
| `resources/darwin/code.icns` | ICNS `16–1024px` | macOS application icon | Replaced (`karam-bg` multi-size ICNS) |
| `resources/win32/code.ico` | ICO `16–256px` | Windows application icon | Replaced (`karam-bg` multi-size ICO) |
| `resources/win32/sessions.ico` | ICO `16–256px` | Windows sessions window icon | Replaced (`karam-bg` multi-size ICO) |
| `resources/win32/code_70x70.png` | PNG `70x70` | Windows Start tile small | Replaced (`karam-bg` 70×70 PNG) |
| `resources/win32/code_150x150.png` | PNG `150x150` | Windows Start tile medium | Replaced (`karam-bg` 150×150 PNG) |
| `resources/win32/inno-big-{100..250}.bmp` | BMP `164×314`–`410×797` | Windows Inno Setup wizard banners | Replaced (`karam-bg` centered on `#0b0c0f`) |
| `resources/win32/inno-small-{100..250}.bmp` | BMP `55×55`–`138×140` | Windows Inno Setup small banners | Replaced (`karam-bg` centered on `#0b0c0f`) |
