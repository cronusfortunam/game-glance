# Windows Sandbox verification · 24 December 2026

**Release blocked.** Steam 1797911173, Millennium 3.8.0, Spanish Big Picture. Tests used a logged-in disposable guest, local Windows keyboard and mouse events, and screen captures. No remote play or production Steam changes. Capture names below refer to private lab images, excluded from Git to protect account information.

## What is original

Home and Game Info use the shared upstream views. The inline settings page uses GameGlancePages and SettingRows inside Plugins Hub. The gear menu adapts style A from src/contextMenus/menuCss.ts and the focus and surface values from src/styles/tokens.ts. F1, F2, the header and Steam settings keep Valve's layout. They do not implement the upstream centered menu, radial navigation or artwork panel. The experimental native chrome switch in plugin v7 is separate from the theme. Leave it off during v7 tests. In the v0.0.8 source candidate, the companion theme is the only owner of the native appearance; the redundant switch and periodic CSS injection are no longer in the plugin runtime.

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
| Installation | test16.txt, original17.txt, install18.txt | Clean plugin/theme fixture on existing Millennium. Installed v5, refused modified CSS, updated v5 to v7, repeated v7, removed and compared parsed settings, reinstalled. Verified original sidebar after a separate uninstall and cold start. Command path tested. GUI update subsequently observed: see follow-up below. |
| Display | quick15, home19 | Captured 3440×1360 and 834×368. Adapter metadata reported 3840×2160 but capture bounds did not. No 4K pass. |

The primary document contains a transparent surface for each menu. Their contents live in separate BrowserViews. A bounded lookup reads the adjacent React ownerWindow and clones the existing Millennium stylesheet link only into recognized views. No event interception, port or React mutation. These private names can change. If lookup fails, Steam keeps its own menu. Only one Steam build tested. Diagnostic scripts are absent from the installed theme.

## Reproduce in a disposable guest

Use C:\SteamLab with Millennium and Plugins Hub already installed. No CSS Loader required. Start from the default theme with no unmanaged Game Glance copy. Close Steam. From windows/theme/game-glance-minimal run the following for the corresponding locally built Starlight packages.

```bat
BuildLab.cmd C:\Lab\game-glance-millennium-v5.star C:\GameGlanceLabBackup\Setup5.exe
BuildLab.cmd C:\Lab\game-glance-v7.star C:\GameGlanceLabBackup\Setup7.exe
```

Smoke.ps1 uses the two pinned lab package hashes. Run only where local script policy permits. It leaves v7 installed. Setup7.exe accepts install or remove for tests. With no arguments the Windows dialog starts Steam after success. No runtime download. The laboratory installer now writes a checksummed recovery journal before mutating managed files, flushes each replacement, verifies hashes, and restores interrupted transactions on the next run. A separate `recover` argument is supported. A signed distribution, plugin inventory compatibility, integration of the duplicate appearance setting, and actual power-loss testing remain open.

## Follow-up verification (03:36–03:56 CET)

- **Native game:** Portal 2 (Steam AppID 620), installed within the guest. Steam tracked its local process at 03:40:45 and recorded exit code 0 at 03:41:51. The gamepad settings overlay opened (it reported no controller connected); the return screenshot shows the Game Glance Game Info view. The in-game native overlay still has predominantly Valve styling. No Remote Play.
- **External game:** NineLights, a small locally built lab fixture added through Steam's ordinary non-Steam shortcut UI. Steam tracked it at 03:47:15; exit code 0 at 03:47:48. The return screenshot shows the correct non-Steam label and Play button. No claim about third-party launcher compatibility from this single fixture.
- **Header:** the final recovered stylesheet keeps the capsule inside the native overlay band, with more specific Spotlight positioning and a rounded avatar focus outline. Its SHA-256 matched the installed guest stylesheet. The fresh cold-start capture showed the capsule and circular avatar at 3440×1360. Actual physical input and full 4K HDR remain untested.
- **Idle sample:** seven Steam/SteamWebHelper processes, combined working set approximately 1030–1033 MiB over two minutes after both games exited. Combined cumulative CPU time increased by 0.74 seconds over 121 seconds. This is a short idle observation, not a long-session leak or frame-pacing certification.
- **Installer safeguards:** after the original Work installer refused an operation while Steam was running (exit 1, config hash unchanged, no journal), independently tested the recovered installer with Steam fully stopped. Simulated interruption after a managed CSS write: recovery returned 2, restored all six exact SHA-256 values and removed its journal. Corrupt journal: returned 1 and changed none of the six files. Uninstall restored default theme, removed managed files; reinstall returned all six exact previous SHA-256 values. A fresh cold start reopened Game Glance, with all seven Steam processes responding. No matching physical gamepad appeared in the guest PnP inventory. No production Steam files changed.
- **Reproduction:** build the recovered source using `BuildLab.cmd C:\Lab\game-glance-v7.star C:\GameGlanceLabBackup\guarded01.exe`; with a managed lab install and Steam closed, run `ClosureRecovery.cmd` and `ClosureRoundTrip.cmd`. These scripts deliberately test the disposable guest fixture and must never be used on a production install.

- **Installer GUI follow-up (04:00 CET):** the actual localized Yes button was identified in the disposable guest dialog and activated. The dialog closed, Steam automatically started, and the subsequent screenshot showed Game Glance with the floating header. The UI automation helper could not retrieve the exit code of an already-existing process; the visible result and Steam process list were independently verified. GUI remove/cancel, a generic Steam installation path, and clean bootstrap without Millennium remain untested.

## Source candidate v0.0.8 — 10:25 CET

The installed companion theme already provides the default appearance, but v0.0.7 also exposed a legacy **Minimal Steam menu and header** toggle and periodically injected a second stylesheet. That creates two competing appearance owners. The regression smoke deliberately passed a legacy preference to the settings page; the old bundle failed because the redundant toggle was visible. The new bundle removes that toggle, does not read or write the legacy preference, and retains the native route guard, settings navigation and persisted Home/Game Info preferences. The old experimental helper and its tests remain as source reference only; neither is imported by the new runtime. The companion theme files are unchanged.

The settings DOM smoke, Windows adapter tests (20), the full upstream suite (4,217 tests), adapter TypeScript check, and Starlight packaging passed. Developer package SHA-256 `5d23b3034c8e4b85026b0890d2392c9fb979d55f21eb49cba3c98bb641838a05`. At 10:25 the source candidate was not installed because YetiBox was offline. The later guest update below supersedes that status. Previous physical and coexistence release gates remain in force. Do not reuse the v7-specific hash pins in the older lab smoke scripts for this new package; build and record a new explicit fixture hash for v8 before running those tests.

## Guest verification · 10:48–10:53 CET

- Rebuilt v0.0.8 from commit `8084728`; the Starlight debug package's SHA-256 was `dd29ac08f06e93e34af8fbf75550f3f5f0a6f68d550018d98943e789c9ddf795`. The guarded installer successfully upgraded the existing guest installation and the installed package hash matched. Cold start showed the Spotlight view and floating header (guest capture 10:48); no production installation changed.
- The native bottom hints were still at opposite ends of the screen. Theme v0.2.1 ports the upstream footer layout: a single centered glass pill. It recognizes the native hint groups and flexible spacer before touching layout, retains Steam’s native button glyphs, labels and handlers, and releases only its own markers on pagehide. Unknown footer structures stay native. No competing plugin stylesheet.
- Actual guest screenshots show the updated pill (10:52), first with STEAM/A/B and then, after keyboard input, F1/Intro/Esc. F1 subsequently opened the styled Steam sidebar; the footer remained coherent (10:53). A physical Xbox/PlayStation pad is still not passed through to this guest. The controller configuration button next to Play remains a functional Steam control.
- Windows tests: 22 passed (including the new footer discovery tests); upstream: 4,217 passed; adapter TypeScript check passed. The installed final CSS has SHA-256 `eddebe4ba44ba58e0e959bb76e60b45cca49c350e45240f0b4ae83d7d86372a8`. No screenshots with the private account library are included.

## Footer divider polish · 10:57 CET

Theme v0.2.2 disables the native footer's gradient border image and vendor-prefixed background blur, which were left behind around the full-width transparent footer. The user identified the line cutting through the selected cover reflection. Reinstalled through the guarded guest installer, verified installed CSS SHA-256 `ffd8774f82b034a05a168bc7de844390ee75b663d58fadff849c72a28ea1ee2f`, and captured the full-width bottom 300 pixels at the guest's native 3440-pixel width. The horizontal divider is gone; the centered hint capsule and cover reflection remain visible. Windows suite now passes 23 tests, including a regression check for the border image. No production modification.

## Initial input legend · 11:02–11:09 CET

The owner clarified that the white STEAM/A/B symbols were the concern, not the centered glass container. A cold start after uninstalling both the plugin and companion theme reproduced exactly the same STEAM/A/B native hints with no physical gamepad. Steam's tested Vite client initializes the navigation source as gamepad and reports keyboard-simulator as source 2; mouse source 3 can also use the default pad glyphs. The Windows adapter v0.0.9 uses the native controller store's list query and navigation manager's source transition, once on activation. It does nothing if a pad is connected, a real controller is active, the source is already keyboard/touch, the session/input changes during the query, or the query fails or times out. It never simulates input or substitutes glyph artwork.

The first candidate did not switch because the actual initial source was mouse (3). The final guest package `a463add86274871910c37fc77c8780f90967f3d1d77ccc7829306054ba892760` was installed with the guarded installer; the installed hash matched. At 11:08:44 the client recorded native resolver available, initial source 3/index -1, controller count zero, and native keyboard hints initialized. A cold-start capture showed F1/Intro/Esc before sending any simulated key. F1 subsequently opened the actual Steam sidebar and Esc returned to the home page. The companion theme remains v0.2.2 (centered glass capsule without horizontal line). Adapter tests: 29 passed; upstream: 4,217 passed; TypeScript and Starlight compilation passed. Actual physical controller/hotplug behaviour remains unverified, so no stable release claim.

## Floating hints without a capsule · 11:12 CET

At the owner's request, theme v0.2.3 removes only the surrounding fill, blur, border and shadow from the centered footer row while leaving each native glyph and its label intact. The CSS regression was checked red against the previous rule and green with the new rule. Guarded installation retained plugin v0.0.9 and installed CSS SHA-256 `5221f3dc2e9bc4e61d6aa8772359393a7c4f021857b1bad0bc127e825aab59d3`. On cold start, the log again confirmed zero controllers and native keyboard hints initialized at 11:12:42. The 3440-pixel-wide bottom capture at 11:12:54 showed F1/Intro/Esc, no outer capsule and no divider across the reflection. No host Steam changes.

## Original legend distribution · 11:15 CET

Theme v0.2.4 restores Steam's original flexible spacer and native row/group geometry at the owner's request: Menu on the left, Select and Back on the right, with no background, capsule or gradient divider. Regression check failed on the centered v0.2.3 stylesheet and passed on v0.2.4. The guarded guest install retained v0.0.9 and CSS SHA-256 `0ab564e26934aefff274045f666fec7e2ad7b41f7ee57728f05f5d3124c08f68` matched the candidate. At 11:15:14 the native input initializer again confirmed zero controllers and keyboard hints; the 3440-pixel-wide bottom capture at 11:15:29 showed F1 Menu at left, Enter Select and Esc Back at right with the cover reflection intact. Production Steam untouched.

## Generic target installer candidate · 11:29 CET

The owner switched on a physical Xbox controller. Host XInput slot 0 returned success, while every guest XInput slot returned 1167 (device not connected). Controller Companion's translated keyboard/mouse events are not evidence of physical gamepad passthrough. No physical input pass is claimed.

The separate `BuildWindows.cmd` build now resolves a compatible Steam root through the registered installation paths, or an explicit absolute local folder. It shows the chosen directory before GUI changes, rejects missing Millennium/Plugins Hub, invalid Valve executable metadata, ambiguous targets and reparse paths. The original `BuildLab.cmd` remains Sandbox-only. The guarded write/journal mechanism is shared. The existing unknown-plugin and competing-theme checks remain; they must not be bypassed to claim compatibility.

Both installers compiled within Windows Sandbox. The target preflight test was red before implementation, then passed all nine checks including the actual guest registry. A disposable folder with a space in its name used a copied guest Steam executable and synthetic configuration. All nine round-trip checks passed: install, exact repeat, uninstall, existing plugin and unknown field preservation, and refusing unknown plugins/competing themes with no write. The generic candidate then successfully updated the actual guest installation via explicit `C:\SteamLab`; installed v0.0.9 package hash matched, and a fresh cold start again initialized native keyboard hints for zero controllers (this time source 1, index -1). No production files were modified. Automatic GUI selection, signed packaging, prerequisite bootstrap, coexistence and physical controller tests remain release gates.

## Physical Xbox trial and rollback · 11:35–11:42 CET

With the owner's explicit agreement, the Windows candidate was temporarily installed on the actual Windows Steam installation after a byte-for-byte configuration backup and disabling the other extensions/themes for isolation. The generic installer completed with an explicit target. The actual Game Glance log showed one controller, and the footer showed Xbox glyphs (Xbox logo, A, B) without the artificial Steam Deck legend, capsule or divider. The owner confirmed actual controller navigation, A, B and menu at 11:41. This does not establish mixed-device hotplug, PlayStation, overlay or other controller support.

The generic uninstaller exited successfully. The original configuration was restored with its original SHA-256, all four previously enabled extensions and the previous theme were present, and the temporary plugin, theme and installer records were absent. Normal Big Picture restarted. No private configuration, library or screenshots are published.

## CSS Loader 1.3 compatibility isolation · 11:44–11:48 CET

Back in the isolated Windows Sandbox, the official CSS Loader 1.3 package (SHA-256 `ef266bf74e62a6167a34d99d74410c9289d8c1026f5e8a7899bddc83f57b0e9a`, matching the official release) was added with no Float theme. With Game Glance and CSS Loader both enabled, the Steam client loaded its native UI but Game Glance's hooks did not initialize, and the default controller legend was visible. Restoring the original two-plugin baseline restored Game Glance's hooks and zero-controller keyboard initialization on cold start (11:45:33). CSS Loader alone started native Big Picture and created its data directory; this does not demonstrate all CSS Loader functions. Re-enabling both reproduced the missing Game Glance initialization (11:47). This isolates an incompatibility in the combined startup configuration; it does not yet identify the precise loader/adapter mechanism. The sandbox was stopped and its baseline config hash restored; the CSS Loader candidate was staged inactive. No production modification or coexistence claim.

## CSS Loader coexistence and theme arbitration · 11:49–12:04 CET

An isolated diagnostic build of upstream CSS Loader v1.3 confirmed that its Lua entry, theme loading, output commit and `millennium.ready()` all completed. The empty logger file was not evidence of a backend hang. The Game Glance adapter deliberately refused every other plugin (including CSS Loader) in its initial inventory check. A regression test failed before allowing CSS Loader only when the actual Big Picture document positively has no CSS Loader theme styles; unknown plugins and missing inventory still fail closed.

The original, unmodified official CSS Loader v1.3 was restored in the guest. The experimental Game Glance package (`b3473160f3c08c7c3d531002e6980080e5a8468ac3860d68a22adca27f0fb824`) logged frontend entry, native route hooks, zero controllers and keyboard hints on a cold start at 11:56:40 with CSS Loader enabled. Plugins Hub listed both plugins; CSS Loader's real panel, refresh and Game Glance settings entry opened. A harmless synthetic CSS Loader theme with a visible magenta footer outline was enabled through its real panel. It blocked Game Glance's route adapter (settings disabled), exposing the need to also yield the static companion sheet.

The companion stylesheet is now scoped to documents without CSS Loader theme styles; the secondary-view observer also stops adding owned styles and cleans footer marks while a competing theme is present. Regression tests were red before the change, then all 32 Windows tests passed. The candidate companion CSS and JS installed in the guest are `d3256b977f07aa7d01fc5828fc319876e051427aaa6f6cae54155ace892f90aa` and `28a42be9d129c17be2f1d8f3802c7f4c94c93f1bc9c2124d18e142a94dc8ace4`. At 12:03 a cold start with the visible probe active showed native Steam layout, square native avatar, native footer (with magenta probe outline) and no Game Glance routes. Disabling the probe through CSS Loader immediately restored the floating chrome and, at 12:03:59, Game Glance routes with native keyboard input, without restarting Steam. Both plugin panels remain accessible. This tests effect-based arbitration and CSS Loader 1.3, not the actual Float theme or all possible CSS Loader themes. The installer remains conservative until its coexistence preflight is tested. No production modification; diagnostic third-party package was never distributed or installed on the host.

## Release gates

- Actual Xbox navigation confirmed on the host. Still verify PlayStation and other controllers, mixed input/hotplug and Steam Input overlays. No physical gamepad is passed into the guest.
- Local native and external fixture launch/exit passed in the guest. Extend to third-party launchers and controller overlays; never start the host via Remote Play for this test.
- NativeGameLink, Float and competing themes. CSS Loader 1.3 coexists without active Big Picture theme styles, and a synthetic theme switches cleanly; test real Float separately. Unknown enabled plugins block installation. No coexistence claim.
- Full localization, accessible focus and scaling, all dialogs, avatar during route changes, 4K 120 Hz, HDR/SDR and frame pacing.
- Cold start without existing Millennium, actual power-loss recovery (simulated interrupted/corrupt journal passed), long-session resource checks, other Steam builds, remaining installer UI paths, notices for any bundled dependencies, real release video and privacy-reviewed screenshots.
