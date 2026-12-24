# Windows Sandbox verification · 24 December 2026

**Release blocked.** Steam 1797911173, Millennium 3.8.0, Spanish Big Picture. Tests used a logged-in disposable guest, local Windows keyboard and mouse events, and screen captures. No remote play or production Steam changes. Capture names below refer to private lab images, excluded from Git to protect account information.

## What is original

Home and Game Info use the shared upstream views. The inline settings page uses GameGlancePages and SettingRows inside Plugins Hub. The gear menu adapts style A from src/contextMenus/menuCss.ts and the focus and surface values from src/styles/tokens.ts. F1, F2, the header and Steam settings keep Valve's layout. They do not implement the upstream centered menu, radial navigation or artwork panel. The experimental native chrome switch in plugin v7 is separate from the theme. Leave it off during tests.

## Observations

| Check | Evidence | Result |
| --- | --- | --- |
| Sidebar | menu10, original17home, main16, main19 | Original square panel changed to a rounded translucent surface. F1, arrows, Enter and Esc exercised. |
| Quick access | qam14, qam16, quick19 | F2 opened the secondary view. Plugins Hub remained reachable. |
| Header | gghome, back15, after19 | Steam supplied a 184px image for a 32 CSS px slot plus a separate 224px frame. The theme hides the frame in the header and turns the 3×32 status bar into a 7×7 dot. Avatar focus and transitions still need review. |
| Settings | setting10, settings15, hub16d | System page and inline Game Glance settings opened. Plugin strings still include English in Spanish Steam. |
| Context menu | gear11, gear15, gear19, sub19, cancel19 | Mouse opened the gear. Keyboard entered Manage and returned to Cancel. Extra bottom space remains. |
| Details | gameinfo15, details15b, detailsgear15, ret15 | Selected 007 First Light, opened Game Info, opened gear and backed out. Steam offered streaming from the host. No game launched. |
| Preferences | opts16, spot16, spot16next, spot18next2, persist18 | Changed row style from Steam to Spotlight. After removal, Steam restart and reinstall, the selected game stayed wide on the left and the setting remained selected. |
| Installation | test16.txt, original17.txt, install18.txt | Clean plugin/theme fixture on existing Millennium. Installed v5, refused modified CSS, updated v5 to v7, repeated v7, removed and compared parsed settings, reinstalled. Verified original sidebar after a separate uninstall and cold start. Command path tested. GUI clicks pending. |
| Display | quick15, home19 | Captured 3440×1360 and 834×368. Adapter metadata reported 3840×2160 but capture bounds did not. No 4K pass. |

The primary document contains a transparent surface for each menu. Their contents live in separate BrowserViews. A bounded lookup reads the adjacent React ownerWindow and clones the existing Millennium stylesheet link only into recognized views. No event interception, port or React mutation. These private names can change. If lookup fails, Steam keeps its own menu. Only one Steam build tested. Diagnostic scripts are absent from the installed theme.

## Reproduce in a disposable guest

Use C:\SteamLab with Millennium and Plugins Hub already installed. No CSS Loader required. Start from the default theme with no unmanaged Game Glance copy. Close Steam. From windows/theme/game-glance-minimal run the following for the corresponding locally built Starlight packages.

```bat
BuildLab.cmd C:\Lab\game-glance-millennium-v5.star C:\GameGlanceLabBackup\Setup5.exe
BuildLab.cmd C:\Lab\game-glance-v7.star C:\GameGlanceLabBackup\Setup7.exe
```

Smoke.ps1 uses the two pinned lab package hashes. Run only where local script policy permits. It leaves v7 installed. Setup7.exe accepts install or remove for tests. With no arguments the Windows dialog starts Steam after success. No runtime download. This prototype rolls back ordinary write failures in memory. Power loss recovery, a signed distribution, plugin inventory compatibility, and integration of the duplicate appearance setting are still open.

## Release gates

- Actual Xbox, PlayStation and other controllers, mixed input and Steam Input overlays. No matching physical gamepad reported in guest inventory.
- Local Steam game and external shortcut launch, exit and overlay. Guest had no local game manifests. Never start the host via Remote Play for this test.
- NativeGameLink, Float and competing themes. Unknown enabled plugins block installation. No coexistence claim.
- Full localization, accessible focus and scaling, all dialogs, avatar during route changes, 4K 120 Hz, HDR/SDR and frame pacing.
- Cold start without existing Millennium, crash recovery, long-session resource checks, other Steam builds, installer UI, notices for any bundled dependencies, real release video and privacy-reviewed screenshots.
