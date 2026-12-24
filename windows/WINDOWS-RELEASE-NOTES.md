# Game Glance for Windows 0.1.0

First Windows distribution of the unofficial Millennium adaptation. The original Decky/SteamOS project remains maintained upstream.

**Supported test scope:** Windows 11, Steam stable build 1797911173, Millennium 3.8.0, Plugins Hub 1.2, keyboard/mouse and a physical Xbox controller. Other builds, controllers, elevated launchers, and arbitrary plugin/theme combinations are not certified.

## Highlights
- Spotlight Home and restyled Game Info, with Steam's native Play/Resume/Stop controls.
- Minimal, coherent Big Picture header, menu, footer and settings; correct Windows keyboard hints when no controller is attached.
- Combined reversible Windows installer for the plugin and companion theme.
- Float/CSS Loader coexist: active Float takes priority. The tested patched NativeGameLink setup and optional power menu coexist.
- Native and linked external game launch/return tested in Windows Sandbox. 4K/120 Hz SDR layout and a native HDR transition verified on the test PC.

## Installation
Install Millennium 3.8.0 and Plugins Hub first. Fully exit Steam, extract the ZIP, run GameGlance-Windows-Setup.exe, and choose Yes to install/update or No to uninstall. Existing themes are preserved; switching is explicit. The installer is unsigned.

See WINDOWS-QUICKSTART.md, BUILD.txt and SHA256SUMS.txt for setup, source and verification.

## Known limitations
A specific elevated externally linked game on the test PC displayed an incorrect native running-state label. The same special tracked identity existed before this adapter; a controlled linked external fixture passed the full launch/exit test with and without Game Glance. No blanket claim is made for privileged games or third-party launchers. Physical HDR panel appearance and frame pacing are not certified. Unsupported plugin combinations fail closed instead of applying competing hooks.

Original Game Glance by Michael Palma and contributors. MIT license; third-party notices included. Not affiliated with Valve, Millennium or the game publishers.
