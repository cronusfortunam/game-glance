# Game Glance · Windows 11

**Steam Big Picture**  /  Unofficial research fork  /  **No Windows download yet**

The goal is to open Steam as usual, browse your games in Spotlight Home and land on the original Game Glance game page with Steam's own Play controls.

> **Can I install this today?** No. This branch contains an isolated route adapter. It has no Steam bootstrap or installer. Do not copy the bundle into Steam. The [original Decky instructions](README.upstream.md) apply only to the upstream plugin.

| Surface | What runs in the lab | What still needs a PC |
| --- | --- | --- |
| Spotlight Home | Original HomeGate wraps a native Home fixture | Rendering, artwork, focus and transitions |
| Game Info | Original GameHero is inserted before the Play controls in a fixture | Real app details, external games and return from play |
| Other pages | Unregistered routes pass through unchanged | Friends, Store, Library, downloads, overlay and Steam Input |
| Big Picture settings | Original Home, Game page and Personalize controls, account-specific storage and Back navigation | Steam settings entry, Xbox focus and Steam restart |
| Metadata | Session cache, optional services unavailable | Windows providers and validation |

### Settings on the TV

The intended path is **Big Picture → Settings → Game Glance**. The lab mounts the original controls for cover shape, corners, hero art, shading, game logos, accent colors, rows, feeds and statistics. The external utility is reserved for installation, updates, activation, deactivation and restoration. Unsupported pages stay native. No Millennium edition is installed or required by the lab.

HowLongToBeat gives **estimated play times**. Neither hours played nor achievements establish actual story progress. Cross-origin lookups are disabled in this experiment.

[Engineering notes and test steps](windows/README.md) · [Upstream project](https://github.com/michpalm/game-glance) · [Desktop discussion](https://github.com/michpalm/game-glance/issues/12)

### Credits

Game Glance © 2026 Michael Palma and the original contributors. Unofficial Windows adaptation by cronusfortunam. No affiliation with Valve or endorsement by the original authors.

[MIT license](LICENSE) · [Third-party notices](THIRD_PARTY_LICENSES.md) · [Development dependencies and licensing](windows/README.md#distribution)
