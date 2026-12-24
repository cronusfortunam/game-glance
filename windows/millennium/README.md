# Millennium adapter — experimental

This branch is separate from the independent loader experiment. Millennium 3.8.0's published router API is used with explicit GamePad mode (4). Both upstream views are reused from the shared Windows core. The first prototype refuses unknown or additional plugin inventory; coexistence with Float, CSS Loader and NativeGameLink is **not** verified. It registers a settings content page through Millennium's normal plugin interface; a controller-accessible entry in Big Picture still requires live verification.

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

Source-only lab branch; no binary release. Initial automated verification: 4,216 upstream tests and 13 Windows adapter tests pass. Starlight produces an unsigned development package. No live Steam render, controller settings, login change, replay after restart, or conflict coexistence has been verified. This is not a distributable plugin until those gates and the upstream license review have been completed.
