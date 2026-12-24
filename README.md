<p align="center">
  <img src="docs/showcase/banner.svg" alt="Game Glance — Your games. A clearer view." width="100%">
</p>

<p align="center">
  <a href="https://github.com/michpalm/game-glance">Original project</a> ·
  <a href="https://github.com/cronusfortunam/game-glance/tree/windows-millennium-lab">Windows development</a> ·
  <a href="https://github.com/cronusfortunam/game-glance/actions">Builds &amp; tests</a> ·
  <a href="LICENSE">MIT license</a>
</p>

Game Glance transforms Steam's Big Picture into a more cinematic, controller-friendly library: immersive artwork, a focused game page, and the information you need without leaving Steam.

This is an **unofficial community fork**, adapting [Michael Palma's original Game Glance](https://github.com/michpalm/game-glance) to Windows. The original SteamOS/Linux edition is still maintained upstream. Both are free and open source.

## Choose your platform

| Windows 11 | SteamOS / Linux |
| :--- | :--- |
| **Millennium edition** · Release candidate, not stable yet | **Decky edition** · Original upstream project |
| Opens inside Steam Big Picture, with its native library and controls. | Developed for Steam Game Mode with Decky Loader. |
| [Windows project & installation details](https://github.com/cronusfortunam/game-glance/blob/windows-millennium-lab/windows/millennium/README.md) | [Install the original Game Glance](https://github.com/michpalm/game-glance#install) |
| [Current verification](https://github.com/cronusfortunam/game-glance/blob/windows-millennium-lab/windows/millennium/SANDBOX.md) | [Latest upstream release](https://github.com/michpalm/game-glance/releases/latest) |

> **Windows status:** the automated Windows build and installer tests pass, and the release-format package has rendered in real Steam on Windows 11. A real Windows 4K/120 Hz SDR desktop layout has been verified at 300% scaling, including the Home and Game Info pages and left menu. A live native-HDR game switched Windows from SDR to HDR at 4K/120 Hz, and a linked external test game launched, showed Resume while running, and returned to Play on exit with and without Game Glance. Physical HDR panel appearance and elevated third-party launchers remain unverified. A stable Windows download has not been published. The Decky ZIP is not a Windows installer.

## See it in action

### Spotlight Home
Your library takes centre stage. Select a game to see its art, native Play controls and at-a-glance information.

![Spotlight Home in Steam Big Picture on Windows](docs/showcase/spotlight-home-windows.jpg)

### A game page made for the screen
Full-width artwork, clean controls, play time and achievements, without replacing Steam's actual launch actions.

![Game Glance's Portal 2 game page on Windows](docs/showcase/game-page-windows.jpg)

<sub>Real screenshots from the Windows release-format test in Steam Big Picture (Spanish Steam locale, ultrawide Windows Sandbox). Account avatar and individual statistics are redacted; artwork belongs to its respective owners. The images are not mockups.</sub>

For the original SteamOS/Linux experience, see the [upstream demos and feature documentation](https://github.com/michpalm/game-glance#game-glance).

## What makes the Windows edition different?

- **One installation:** Game Glance and its companion Big Picture theme are installed together through Millennium. No separate Decky installation or CSS Loader theme selection.
- **Native Steam controls:** supports keyboard and mouse as well as a tested physical Xbox controller. Windows prompts use the corresponding input.
- **Steam, not another launcher:** the original Play controls remain intact, for native and non-Steam shortcuts.
- **Compatible extensions:** tested with Plugins Hub, CSS Loader / Float, and a locally patched NativeGameLink configuration. CSS Loader's active Big Picture theme takes priority; Game Glance yields instead of stacking competing styles.
- **Reversible:** the installer preserves unrelated plugin settings and can restore the previously selected Millennium theme. The theme switch is explicit.

## Windows requirements and installation

Steam desktop client on Windows 11, [Millennium](https://github.com/SteamClientHomebrew/Millennium) (tested with 3.8.0), and Plugins Hub.

The Windows package is still a release candidate. Follow the [technical installation guide](https://github.com/cronusfortunam/game-glance/blob/windows-millennium-lab/windows/millennium/README.md) and [verification checklist](https://github.com/cronusfortunam/game-glance/blob/windows-millennium-lab/windows/millennium/SANDBOX.md) if you are testing it. The [automated candidate build](https://github.com/cronusfortunam/game-glance/actions/runs/51596404621) is available to signed-in GitHub users while its artifact is retained; the archive and both included binary checksums have been independently verified. It is unsigned and intended for testing.

Once installed, open Steam Big Picture, then **Quick Access → Plugins → Game Glance → Game Glance settings**. On a keyboard, F2 opens Quick Access. Exit Steam fully via the notification-area icon before running setup. The Windows installer does not install Millennium itself.

## Feedback & credits

Windows adaptation by [cronusfortunam](https://github.com/cronusfortunam). Original Game Glance by [Michael Palma and contributors](https://github.com/michpalm/game-glance). Please report Windows-specific issues in this fork; report upstream Decky/Linux issues to the [original project](https://github.com/michpalm/game-glance/issues).

The [original README](README.upstream.md), [MIT license](LICENSE) and [third-party license notices](THIRD_PARTY_LICENSES.md) are preserved. Game Glance is not affiliated with Valve, Millennium or the game publishers. HowLongToBeat estimates are not a measure of story progression.

