# Game Glance for Windows 0.1.0

Unofficial Windows edition of Michael Palma's Game Glance, adapted by cronusfortunam. This package is built by GitHub Actions. BUILD.txt records its exact source commit and run.

## Install

1. Have Steam, Millennium 3.8.0 and Plugins Hub already installed on Windows 11.
2. Fully exit Steam using the notification-area Steam icon → Exit. Closing the window is not enough.
3. Extract this ZIP, then run `GameGlance-Windows-Setup.exe`. Select **Yes** to install or update. If another Millennium theme is selected, setup asks before switching.
4. Open Big Picture. Press F2 or the Xbox Quick Access shortcut, navigate to Plugins → Game Glance → Game Glance settings.
5. To undo, fully exit Steam and run the same installer; select **No**. It restores the previous theme and removes its own files only.

The installer is unsigned. Windows may show a SmartScreen warning. Check the SHA-256 values in `SHA256SUMS.txt` against the verified source before deciding whether to run it. Do not disable your security protections. The `.star` file is provided for inspection/advanced use; normal installation uses the combined setup, not the plugin alone.

## Verified configuration

- Windows 11, Steam stable build 1797911173, Millennium 3.8.0, Plugins Hub 1.2.
- Keyboard/mouse and a physical Xbox controller; native Steam input indicators.
- Native and non-Steam title launches, clean exits and return to Big Picture. An ordinary locally linked external test game showed Play → Resume → Play with and without Game Glance.
- 4,217 upstream tests, 33 Windows adapter tests, type checking, DOM smoke test and 21 Windows installation round-trip tests.
- 3840 × 2160 at 120 Hz, 300% scaling, 10-bit digital SDR and native HDR transition confirmed; physical HDR panel appearance and frame pacing are not certified.
- CSS Loader 1.3 and Float 1.2.0 can coexist; when Float is active Game Glance yields. Locally patched NativeGameLink 5.0.0 and the optional power menu extension were tested. Unknown plugin combinations remain blocked.
- Elevated or third-party game launchers, other controllers, other Steam/Millennium versions and arbitrary themes have not been comprehensively verified. The supported scope is the Windows 11 / Millennium 3.8.0 configuration above; other combinations are not certified. The tested game Ragnarök's elevated process did not close remotely; the owner later closed it. No equivalent failure reproduced in the controlled linked external game test.

## Source and notices

[Source](https://github.com/cronusfortunam/game-glance/tree/windows-millennium-lab) · [Builds and tests](https://github.com/cronusfortunam/game-glance/actions) · [Detailed verification](https://github.com/cronusfortunam/game-glance/blob/windows-millennium-lab/windows/millennium/SANDBOX.md)

The original MIT license and third-party notices are included. Icons from Font Awesome Free, Ionicons, Lucide/Feather and Simple Icons are used via React Icons; their respective licenses and trademark conditions apply. Icons may have been resized or styled in the interface. Steam and related marks belong to their respective owners; this project is not affiliated with Valve or Millennium. No game files or user's private information are included.

