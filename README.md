# Karam Editor

Apna custom dark code editor **Karam** (`karam` CLI) — **mihir-ax** ke dwara `microsoft/vscode` (Code - OSS) stable release se built.

- **Branding:** Unique `Karam` / `karam` / `.karam` / `karam://` (existing VS Code ya uski settings ko bilkul touch nahi karta)
- **Privacy:** Telemetry off, Microsoft URLs/Copilot config hataya hua
- **Extensions:** Open VSX (`open-vsx.org`) connected
- **Features:**
  - **Intro (din me ek baar):** Smooth single-stroke cursive `karam` animation, amber underline, aur random Hinglish dev quote (repeat nahi hote jab tak saare 107 lines na aa jaayein). Click ya `Esc` se skip kar sakte ho.
  - **Screensaver:** Top bar me menu bar ke bagal me amber `✦` button, **`Ctrl + Alt + K`** shortcut, ya Command Palette (`Karam: Open Screensaver`). Flowing amber glow, 24s gentle drift, har 12s me rotating quote, aur bottom me wave karta `by mihir-ax`. Koi bhi key ya click se band hota hai.
  - **Replay Intro:** Command Palette -> `Karam: Replay Intro`

## Folder Structure

```text
karam-editor/
  vscode/    # Upstream clone (disposable, gitignored)
  overlay/   # product.json, LOGOS.md, placeholder icons, karam contrib code
  patches/   # Tiny upstream patches (sirf 1 line contrib register)
  build.sh   # Overlay + patch apply karke dev ya rpm build banata hai
  update.sh  # Naya stable release tag fetch karke build.sh chalata hai
```

## Build & Run

```bash
# Dev build compile karne ke liye
./build.sh dev

# Dev build launch karne ke liye
./vscode/scripts/code.sh

# RPM package banane ke liye
./build.sh rpm

# Fedora pe install karne ke liye
sudo dnf install ./karam-*.x86_64.rpm

# Latest stable VS Code tag pe update + rebuild
./update.sh
```

## Notes

- Node aur package manager `vscode/.nvmrc` aur `vscode/package.json` se match hona chahiye (`1.151.1` ke liye Node `24.22.3` aur `pnpm@12.26.0`).
- Agar koi patch fail ho toh `build.sh` turant ruk jaata hai taaki aap conflict dekh sako.
- **Fullscreen top menu bar:** By default `"window.menuBarVisibility": "visible"` aur `"window.customTitleBarVisibility": "auto"` set hai, taaki fullscreen me bhi top bar (`File`, `Edit`, `Search`, `✦`) dikhta rahe. Ise `~/.config/Karam/User/settings.json` me badal sakte ho (`"classic"` = fullscreen me hide, `"compact"`, `"toggle"`, `"hidden"`).
- **Open VSX:** `extensions.verifySignature` default `false` hai (`0005-default-verify-signature-false.patch`), taaki GUI aur CLI (`karam --install-extension ...`) dono se Open VSX extensions bina error ke install ho sakein.
- **Logos:** Saare logos ki list `overlay/LOGOS.md` me hai — saare high-quality final Karam logos aur watermark apply ho chuke hain.
- **Custom default `settings.json`:** `overlay/src/vs/workbench/contrib/karam/browser/karam.contribution.ts` me `registerDefaultConfigurations` me koi bhi default settings daal sakte ho.
