# Native bindings lab · Steam UI 11362878

**Developer evidence, 23 December 2026. No installable build.** This work continues a6400943. The next unverified step is loading a scoped module in an isolated Steam client.

## Evidence checklist

| Check | Result | Boundary |
| --- | --- | --- |
| Windows client identity | Pass | CLSTAMP and SHA-256 of six local Vite chunks. Any change stops preparation. |
| React, ReactDOM and JSX | Pass | The pinned 19.1.1 production factories produced a valid memo element in Node on Windows. The JSX fragment matched React. |
| Focusable, DialogButton, ToggleField | Partial | Resolved the actual definitions and created React elements with those identities. Native context and controller events were not invoked. |
| Home and Game Info route preparation | Pass in memory | Two local route transforms and one subscription hook. Re-read all six original files and verified their digests after the test. No Steam files written. |
| Spotlight Home and GameHero | Pass in a DOM fixture | Original components mounted under React 19.1.1 in linkedom with substituted native controls. Checked .gh-root and .gg-hero. No Steam renderer, real app stores, GPU or physical input. |
| Native host tests | 5 passed | Load, detach, route identity, malformed bindings, both original views, conflict inventory, duplicate host refusal. |
| Earlier adapter suite | 9 passed | Also repeated the two-process Web Storage test. |
| Conflict detection | Partial | Detected Millennium, version.dll, CSS Loader and NativeGameLink in the inspected installation. Float detected in a fixture only. Presence cannot establish activity or absence of all other loaders. |
| Clean Steam startup, shutdown and restart | Pending | Requires disposable Windows, Steam login and a verified in-client entry mechanism. |
| Xbox focus, play, exit, overlay and rollback | Pending | No live test or compatibility claim. |

## Reproduce

After the locked dependency install and `node windows/build.mjs`, run from the project root:

```sh
node windows/native/build.mjs
node --test windows/native/host.test.mjs
pnpm exec vitest run -c windows/vitest.config.ts
node windows/restart.mjs
```

On Windows, `node windows/native/probe.mjs "D:\Lab\steamui"` reads only verified local files, runs selected React code in Node and constructs elements. It does not start Steam. The Windows checks used the source functions together in a stateless Node session. No client assets or account identifiers are in this repository.

## Integration boundary

The client's Vite graph exposes the React and DOM factories through the core chunk and JSX through a different chunk. Importing the old UI package root assumes webpack. The lab instead binds the same module-local React namespace, native focus and field components, router hook and CSS tokens used in this build. Only the patch utility from @decky/ui is bundled separately (LGPL-2.1, see the dependency LICENSE). Keep the upstream MIT and third-party notices. Distribution requires a dependency and license review.

`prepare` is a pure in-memory alternative to a global JSX patch. It creates a candidate for a **copy** of the Big Picture route module. This candidate has never been loaded by CEF. It could be rejected or replaced by Steam. No file writer, debug port, executable change, verification override or automatic startup is included. Do not copy it into a working Steam installation.

`plan` refuses known conflicts, then requires an isolated host and a settings registrar. A disposable bootstrap would have to call `configure` in the same ESM graph before importing the candidate. Unconfigured sessions stay native. That bootstrap and the real settings entry are outstanding. Host flags alone are not proof of isolation. Missing menu/modal bindings, private class mappings, navigation helpers and lifecycle across account changes still require live verification.

## Next gate

- [x] Verify virtualization and boot a disposable Windows session with no mapped writable Steam folders.
- [ ] Verify absence of competing loaders and complete authenticated baseline.
- [x] Verify clean client startup and matching UI fingerprints (1797911173 / 11362878, 6/6 hashes).
- [ ] Test backup restoration and loaded graph after authentication. If fingerprints differ, stop and update the bindings against the new build.
- [ ] Confirm a supported local load path under normal Steam verification and content security policy. Reject mechanisms requiring remote debugging or weakened protections.
- [ ] Demonstrate the two views and native fallback in CEF, then wire the in-client settings registry and repeat after a complete client restart.
- [ ] Run the remaining [release checks](../README.md) before publishing any media, binary or upstream proposal.

## Disposable Windows baseline · 24 December 2026

A real Windows 11 24H2 (build 26100) Sandbox was started after enabling firmware virtualization and completing the required Windows restart. The only mapped folders were a dedicated read-only lab input and an empty write-enabled results directory. Clipboard, audio input and video input redirection were disabled. No installed Steam directory, user profile or account data was shared.

The initial automatic PowerShell script was blocked by the guest's default execution policy. The policy was left unchanged. Instead, the official Valve installer was downloaded from the Steam CDN into lab input, verified on the host with Authenticode (Valid, Valve Corp.), then run **inside the guest** using the [Windows Sandbox CLI](https://learn.microsoft.com/en-us/windows/security/application-security/application-isolation/windows-sandbox/windows-sandbox-cli) in its existing user session:

```powershell
wsb list --raw
wsb exec --id <verified-sandbox-id> -c 'C:\Lab\SteamSetup.exe /S /D=C:\SteamLab' -r ExistingLogin --raw
wsb exec --id <verified-sandbox-id> -c 'cmd.exe /c start C:\SteamLab\steam.exe -bigpicture' -r ExistingLogin --raw
````

The installer SHA-256 observed in this run was `7d3654531c32d941b8cae81c4137fc542172bfa9635f169cb392f245a0a12bcb`; this records the tested artifact, not a permanent expected hash for new downloads. Revalidate the publisher signature when obtaining a new installer.

The 32-bit bootstrap initially hit intermittent HTTP errors, then downloaded and installed its normal update. The 64-bit bootstrap recovered after ordinary retries. No networking, signature verification, execution policy or Steam validation settings were changed. The 64-bit update completed at 00:28 local time and installed stable client **1797911173**. Steam and Steam WebHelper started, and the actual Big Picture sign-in screen was visually verified inside the Sandbox window. Guest `steamui/index.html` declared **CLSTAMP 11362878**. Independently hashing all six chunks in `verify.mjs` with CertUtil returned an exact match (6/6). The host Steam installation was not launched or modified during this test.

**Gate now:** clean guest startup and build fingerprints verified; authentication is pending. No credentials were collected, copied or shared. The live route loader, settings, restart/rollback, controller and full Game Glance integration remain unverified. No release should be published. A normal Steam sign-in is required before testing authenticated views; do not transfer the host's session tokens into the guest.
