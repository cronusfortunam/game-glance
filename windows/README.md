# Steam Big Picture integration lab

Based on [4.0.0-rc.6](https://github.com/michpalm/game-glance/tree/0150c20da0eaa90d8949ed884812fb7918ffb652). At inspection the stable release was 3.6.2. Both releases use the same Home and app patch files. The RC includes the newer surrounding UI. No claim of stable Windows support follows from the RC tag.

## What was measured

- The stock Rollup build succeeded. Its entry calls the Decky Loader API initializer and throws when that initializer is missing. Copying that bundle alone cannot meet the goal.
- The lab entry imports the original Home and Game Info patches directly. The build checks that SpotlightHome and GameHero contribute code and excludes the Loader API. The session bridge implements key-value operations and leaves Linux-specific lookups unavailable. Cross-origin requests reject. No updater, global menu or extra page patches are started by this entry.
- An early bundle included the default @decky/ui module scan, which assumes window.webpackChunksteamui. The [SteamTracking snapshot](https://github.com/SteamDatabase/SteamTracking/tree/master/ClientExtracted/steamui) inspected here uses a module entry. Static inspection found no such marker in library.js or ui.js. Other chunks and runtime globals were not examined. This is a compatibility warning, not proof about a specific Windows installation.
- Snapshot CLSTAMP 11362878. Git blob IDs for index.html, library.js and ui.js respectively were 7567e29c22ad9f3fd20d74c2e1885e05a02a3823, 4b4439ed45ab7572793ac05236e7d848a4721d5b and a2cf87e46860384f038dcd1b583ce19fbe0c141c. The direct Home memo and nested app render callback informed two fixtures. No Valve code is redistributed.
- CSS alone cannot install the React views. This lab opens no debugging port and does not patch Steam files or start a daemon. A production bootstrap remains unresolved. The preferred boundary is a scoped subscription to Big Picture route creation with native dependencies supplied by the same runtime. No supported host subscription has been verified.

## Reproduce from the repository root

Node 22.12, pnpm 10.34.10. The build uses npx to fetch esbuild 0.25.12. Run the upstream build first because it cleans dist.

```sh
pnpm install --frozen-lockfile --ignore-scripts
pnpm build
pnpm test --maxWorkers=2
pnpm exec tsc -p windows
pnpm exec vitest run -c windows/vitest.config.ts
node windows/build.mjs
node windows/smoke.mjs
node windows/ui-smoke.mjs
node windows/restart.mjs
```

Optional read-only check on a copy of the Steam UI directory, with no Steam process required.

```powershell
node windows/inspect.mjs "D:\Lab\steamui"
```

Linux ARM64 baseline on 23 December 2026: 4,216 upstream tests across 388 files, nine adapter tests, type checking and ten bundle startup/disposal cycles passed. The smoke test uses React from npm and stand-in UI objects. Route tests exercise the real patch utilities with synthetic trees. They do not paint the full UI or exercise a controller. Static inspection is never sufficient to permit installation.

## In-client settings

Settings.tsx uses the original GameGlancePages, MenuAction, Steam focus helpers, design tokens and menu styles. The host must provide a Big Picture Settings entry even when Spotlight Home is off. No global keyboard or Xbox listener is installed. Back pops the picker or page, restores its parent focus and finally returns to Steam. External metadata, ProtonDB, the Decky updater, screensaver and unported pages are unavailable. The upstream Decky build retains its original options.

The standalone entry uses localStorage scoped by Steam account and an exclusive Web Lock before registering UI or patches. A future Millennium host must use the same origin, storage partition and lock name, or provide an equivalent shared broker. Web Locks alone cannot exclude unrelated processes or different origins. A missing lock provider or uncertain host state must prevent attachment. Stop before switching accounts. Profile storage is separate from disposable metadata. On a write error the page reports it and reloads the last saved values.

The DOM smoke uses linkedom, React and substituted Steam controls. restart.mjs launches two Node processes with a temporary Web Storage database. The second verifies the selected square cover and disabled Spotlight Home, then toggles Home back on. Neither test runs a Steam client.

Windows 11 platform check (Node 24.14, 23 December 2026): the profile functions with TypeScript annotations removed passed a temporary disk round trip, separate-account check and concurrent lock refusal with Node's LockManager. Reproduce with Node 24.5+ via `node windows/platform.mjs`. Read-only inspection of installed Steam UI stamp 11362878 found both route signatures in a split chunk. The runtime lock inside CEF, Xbox navigation, automatic registration and retention across an actual Steam restart remain unverified.

## Host contract and release gate

The generated module exports createAdapter({react, jsx, dom, ui}). Supply the matching native React, JSX runtime, DOM and UI bindings before calling start(host). The UI argument must provide the subset of @decky/ui used by the views, including focus, navigation, menus, class maps and tree utilities. The factory checks only the essential members. No live binding provider exists yet. For standalone use, call startStandalone(account, integration) with registerSettings(name, Page), invalidateRoutes(), subscribe(transform) and live host flags. The register function returns a disposer and renders Page with a close callback. The host must verify cleanSession and bigPicture, subscribe once, restore pristine routes on disposal and stop before either condition changes. An uncertain plugin inventory must fail closed. There is no automatic conflict detector yet.

1. Reproduce in a disposable Windows 11 profile on an isolated Steam install. Record build and UI fingerprints. Verify native control behavior first. Preserve a checksum-verified backup and test restoration before any live trial. Do not disable verification, change security settings or expose debugging.
2. Check [#88](https://github.com/michpalm/game-glance/issues/88) with cold start, already-open Home, delayed settings, missing metadata and repeated restarts. Check [#121](https://github.com/michpalm/game-glance/issues/121) with consecutive game changes and native fallback. The reporter described a prerelease fix. Verify independently.
3. Exercise Xbox focus and Back, Steam Input, external shortcuts, game launch, overlay, exit, friends, Store, downloads and desktop switching. Test Millennium, Float and NativeGameLink separately. Never remove them automatically.
4. Measure frame pacing, image scaling and gradients at 4K/120 in SDR and HDR. Keep game HDR settings unchanged. Test disable, uninstall, interrupted setup, Steam update, process cleanup and restoration against the baseline. Capture real video and screenshots only then.
5. Coordinate on [#12](https://github.com/michpalm/game-glance/issues/12) before submitting a platform abstraction. Proposed scope is an optional route and storage interface, independent of the Windows bootstrap. Include the tested build matrix and rollback evidence.

## Distribution

Keep the original MIT license and third-party notices. The tests use @decky/ui 4.12.1 (LGPL-2.1, see node_modules/@decky/ui/LICENSE). The lab build externalizes the UI contract. Before distributing any runtime, audit the exact linked modules, React Icons sets, bundled dependencies and UI implementation, supply their applicable licenses and satisfy source and relinking obligations. No distributable binary is included.
