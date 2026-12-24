# Game Glance for Windows · Millennium lab

Unofficial Windows adaptation of [Game Glance](https://github.com/michpalm/game-glance) by Michael Palma and contributors. The upstream MIT license and credits remain in place.

**Windows 11 release candidate, not yet a stable release.** Tested on Steam stable 1797911173 and Millennium 3.8.0. The v0.0.9 lab adapter and companion theme include Spotlight Home, Game Info, native header/menu/footer styling and actual Xbox input validation. The verified combination includes Plugins Hub 1.2, CSS Loader 1.3, the locally patched NativeGameLink 5.0.0, and the optional power-menu extension. Unknown plugins remain blocked. See [current test results and remaining release gates](./SANDBOX.md). No stable release is published yet. A signed-in GitHub user can download the unsigned test artifact from the [successful candidate build](https://github.com/cronusfortunam/game-glance/actions/runs/51578517992) while it is retained.

The combined installer targets an existing Steam/Millennium installation with Plugins Hub. Close Steam fully (Steam → Exit, or exit from its notification-area icon). Run setup and choose **Yes** to install or update both parts, **No** to remove them, or **Cancel** to leave Steam unchanged. An already-selected Millennium skin requires a separate explicit switch confirmation; its files/settings remain unchanged, and removal restores the previous selection if still appropriate. This changes the selected Millennium skin while installed, including its desktop appearance. CSS Loader can remain installed: active Big Picture style sheets take priority and Game Glance yields. Float 1.2.0 and Game Glance can switch in place in Home and Game Info. There is no need to uninstall CSS Loader.

The generic CLI supports `install`, `remove` or `recover` with optional `--steam-root "C:\...\Steam"`; `install --switch-theme` explicitly opts into replacing the currently selected skin. Use the GUI for normal installation. The lab-only build still targets the sandbox. Never enable the development build in a regular installation without a backup and explicit testing.

In Big Picture, press **F2**, select **Plugins → Game Glance → Game Glance settings**, then **Home**, **Game page** or **Personalize**. The Home and Game Info route patches preserve Steam's launch actions, and the tested NativeGameLink tabs remain available by navigating down on a linked title. The original source-branch test history below is retained for auditing; its earlier limitations do not supersede the latest results in SANDBOX.md.

## Build locally (not installation)

From the repository root, install the locked dependencies, run `node windows/build.mjs`, and run Starlight 1.1.7's `pack` command from `windows/millennium`. Compiler output is in `dist/game-glance-millennium.star`, not the Steam installation. Never use auto-install on a real library for this experiment.

```sh
pnpm exec vitest run -c windows/vitest.config.ts
pnpm test --maxWorkers=2
pnpm exec tsc -p windows
node windows/build.mjs
cd windows/millennium
starlight pack
```

No public tagged Windows release yet. Current automated verification: 4,217 upstream tests and 33 Windows adapter tests pass; the actual Windows installer round-trip has 21 passing checks. Starlight produces an unsigned package; the release-format build was also installed, rendered, and removed in the actual Windows guest. See SANDBOX.md for the current physical and integration evidence and release gates.

## Real Windows Sandbox results — 24 December 2026

Environment: Windows 11 Sandbox, Steam stable 1797911173 / CLSTAMP 11362878, Millennium 3.8.0. No production Steam files, configuration, theme, or account session were copied into the guest. The owner logged in normally. The normal signed Millennium installer itself failed to download its release asset. The official v3.8.0 ZIP was retrieved separately over verified HTTPS, its SHA-256 matched the GitHub release digest, and the two primary DLL Authenticode signatures were Valid inside the guest. Its official installation procedure is extraction into the Steam directory; no security settings were changed.

| Check | Result |
| --- | --- |
| Millennium 3.8.0 with no extra plugins | Big Picture SDK GamePad router startup observed. |
| v0.0.1 enabled, full cold start | Actual Spotlight Home rendered in Steam CEF, with artwork, library row, native controls and live account-derived statistics. |
| Navigate to a native game details page | Actual Game Info hero view rendered (artwork, native controls, play time, achievements). No game was installed or launched. |
| Disable and cold start | Native Steam Home visually restored; enabledPlugins empty. |
| Hot enable/disable via Millennium URL protocol | Config changes persisted, but the normal context restart stalled in this VM both times. Steam's graceful shutdown did not finish, so only the disposable guest's Steam processes were stopped; subsequent cold starts succeeded. Do **not** claim hot toggling works. |
| v0.0.2 with Plugins Hub 1.2 | Cold boot and actual Spotlight Home rendering observed. Plugins Hub is the same exact plugin package already in use locally; only its package file, not its settings, was copied to the isolated test. Other plugins still fail closed. |

The initial v0.0.1 developer package was SHA-256 `d91397f8de2e6db53a37ef95934b3a3ec04f8f1cadaec35024700dc49870dbff`. The v0.0.2 developer package was SHA-256 `900c6ff5b6a43db7d0d31b8f84a3035a09ae53adc4869505a493384716eda3a8`. These hashes identify only the artifacts tested, not a release. No screenshots containing account/library information are included.

Settings panel access through Plugins Hub, controller-only navigation, settings persistence, real game launch/exit, HDR, competing themes/plugins and clean production-safe enable/disable remain open. No binary release is appropriate yet. The initial paired-plugin guard allows only the settings hub in addition to this plugin and Millennium core; CSS Loader/Float and NativeGameLink remain intentionally blocked pending compatibility tests.

### Plugins Hub settings and inline repair

With v0.0.2 and Plugins Hub 1.2, Game Glance appeared in the actual Quick Access plug tab and reported registered route hooks. The button initially failed: clicking it produced `Cannot read properties of undefined (reading 'Root')` in Millennium's modal window discovery; the modal was not shown. Replaced that approach with an inline, scoped settings panel inside Plugins Hub rather than changing the global modal implementation. The actual Game Glance title and upstream gamepad icon now appear in the plugin list.

Version 0.0.3 (developer package SHA-256 `8b84d1af2287d91fc585df7ed87a384343d0179d6972a207d524da0b63657792`) passed 14 adapter tests, including open/back of the inline panel. Both plugins shut down normally before replacement. Cold startup succeeded and the owner navigated through the actual Hub into the Game Glance Home settings; the native Spotlight toggle, game-row style, and other settings rendered in CEF. Further settings persistence and controller-only checks remain pending. The user-facing host installation is unchanged.

Version 0.0.4 moves Back above the settings content at the top-left (owner feedback), while retaining the existing cancel/Back action and content focus restoration. The DOM smoke first failed when Back was last, then passed with Back first; 14 adapter tests and Windows adapter typecheck passed. Developer package SHA-256 `7a5656f0e1990325b17d91b32183a851182a7c7d7a73e1ebfd0a2bf5d3b5c117`; both plugins shut down normally, package hash matched in the guest, and the real Spotlight Home loaded again after a cold start.

Version 0.0.5 addresses two owner observations: the settings panel was too heavy, and the Home gear failed to open the native game actions menu. The panel now uses compact scoped spacing, lighter type, one-column settings categories, and an accessible icon-only back arrow. The native menu resolver now tries the existing strictly filtered individual exports even when a Vite host has no Decky scope-search API, and prefers the anchor's actual browser window. The owner confirmed that the Home gear opens on the real client after the change. The new regression test and icon-only Back DOM assertion failed before the respective changes, then passed. All 4,217 upstream tests, 14 Windows adapter tests, adapter typecheck and DOM persistence smoke passed. Developer package SHA-256 `7141ebf574a83617c94293256c268b67d5d5343b7a12dedd2a02fd55dbc42bb1`; hash verified and cold boot observed in Sandbox. Physical Xbox forwarding remains unverified (guest PnP did not list an Xbox/XInput device).

### Optional native chrome (v0.0.6)
A Windows-only **Personalize → Minimal Steam menu and header** switch applies visual CSS to positively identified Steam GamePad header and left-menu elements through Millennium's class maps. The default is off, and the preference is stored separately for each account. It does not replace navigation, menu actions, controller prompts or the footer. The header uses a quieter dark gradient and subtle edge; menu rows receive lightly rounded corners and quieter text. Unknown/ambiguous maps, losing the safe plugin inventory, leaving GamePad mode, or teardown remove only the owned stylesheet. The larger upstream menu/chrome replacement is not enabled. Steam settings and game gear context menus are separate surfaces, still native.

Adapter tests: 18 passed (including CSS scopes and cleanup, account persistence and storage failure). All 4,217 upstream tests passed; the Windows adapter TypeScript check, settings DOM smoke with a working optional toggle, and Starlight package build passed. Developer package SHA-256 `c152202bc02e1db7bf5c64b321a1238b2a2f9a9745184008641706f7a7ae4f06`. The guest's previous package was backed up, Steam was shut down normally, the package hash matched, and the actual Spotlight Home loaded after cold startup in the disposable Windows Sandbox. Real visual comparison of switch on/off and menu navigation is still pending; the normal YetiBox Steam installation remains untouched.

### v0.0.7 — native chrome on a real Vite client
Lester reported that enabling the 0.0.6 switch produced no visible change. Inspection of the actual guest CSS confirmed both main-menu class-map variants and the header tokens. The SDK's optional navigation-tree accessor can return undefined or throw before the navigation context initializes; the old code cleared all styles on that failure. Isolate that lookup and retain the known main document. Try exact known Vite class tokens only when their roots actually occur in the intended documents, in addition to the SDK's live class maps. Keep the scope cosmetic, and emit a small diagnostics line with counts (no account or library data).
Regression tests demonstrated missing output for verified Vite tokens with an empty registry, and missing collection behavior for undefined/throwing navigation tree; after repair all 20 adapter tests, 4,217 upstream tests, TypeScript, DOM smoke and Starlight packaging passed. Developer package SHA-256 `89503ff5202496f1d0ea725e3a563e4886ca9338d07e70610fab4611252a49c1`. Guest v0.0.6 backed up, normal Steam shutdown verified, package hash verified, cold start succeeded. Actual CEF at 02:22:55 reported `Native chrome docs=1 maps=619 styled=1`; screenshot confirmed main header's neutral background and persisted enabled preference. Menu open/close visual comparison remains pending. These findings do not establish which failure caused the earlier no-op. No production changes.

### Companion theme and single-install direction — 24 Dec 2026
The owner reported that v0.0.7 did not noticeably change the native left and game gear menus. The actual installed Steam CSS exposes a **DashboardMenu** variant (`_0yCNN1EddGM-`) with native menu height/icon/font CSS variables, which neither prior selector set covered. The gamepad context menu has a separate root and item classes. The CSS-only companion theme uses Millennium's documented window-targeted theme patches rather than modifying native React or controller actions inside the plugin. This follows Millennium's guidance separating themes from plugin functionality. The source is in `windows/theme/game-glance-minimal/`. Both previous menu variants are included with narrowly scoped selectors; context menus preserve native selected/focused styling.

The explicit product requirement is **one installation for Windows 11**: the final installer must install/enable the tested plugin and its companion theme together and start Steam once, not require a separate theme selection or CSS Loader. Preserve existing theme/plugin state; identify conflicts before replacing any active theme; allow an undo restoring the prior theme, not global config. No production installer or binary release exists yet.

The disposable Sandbox was shut down normally. Prior v0.0.7 package and original Millennium config were backed up, the proven v0.0.5 plugin was restored for an isolated companion-theme experiment, the theme files copied, and only `themes.activeTheme` changed to `game-glance-minimal`. Cold boot at 02:34:27 verified Game Glance hooks registered and Home rendered; config still reports the theme active. Actual visual confirmation of the left and context menus is pending. No claim that this theme has achieved its desired visual result yet; no production files changed.

### Localized title failure and diagnostics
The first theme attempt did not load in Spanish Big Picture. A disposable guest-only probe with the official regex patch `.*` logged the actual title prefix `SP BPM_uid0-'Modo Big…'`, a loaded stylesheet link, and computed CSS marker `314` in the real main window at 02:38:45. A screenshot subsequently confirmed a circular profile image (square before), which is a genuine visual result, but not proof that the left and context menus changed. The theme manifest now uses the locale-independent match, with narrow verified gamepad CSS selectors only. Diagnostic JavaScript and marker are not shipped. The Sandbox temporarily still holds the bounded probe build; remove it from the guest after menu testing. Final combined installer and menu/context/Settings visual validation remain pending.
