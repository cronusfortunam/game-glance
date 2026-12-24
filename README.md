<p align="center">
  <img src="docs/showcase/banner.svg" alt="Game Glance — Your games. A clearer view." width="100%">
</p>

<p align="center">
  <a href="https://github.com/cronusfortunam/game-glance/releases/download/windows-v0.1.0/GameGlance-Windows-0.1.0.zip"><strong>Download Windows 0.1.0</strong></a> ·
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
| **Millennium edition** · Windows 0.1.0 | **Decky edition** · Original upstream project |
| Opens inside Steam Big Picture, with its native library and controls. | Developed for Steam Game Mode with Decky Loader. |
| [Download Windows 0.1.0](https://github.com/cronusfortunam/game-glance/releases/tag/windows-v0.1.0) | [Install the original Game Glance](https://github.com/michpalm/game-glance#install) |
| [Current verification](https://github.com/cronusfortunam/game-glance/blob/windows-millennium-lab/windows/millennium/SANDBOX.md) | [Latest upstream release](https://github.com/michpalm/game-glance/releases/latest) |

> **Windows status:** the automated Windows build and installer tests pass, and the release-format package has rendered in real Steam on Windows 11. A real Windows 4K/120 Hz SDR desktop layout has been verified at 300% scaling, including the Home and Game Info pages and left menu. A live native-HDR game switched Windows from SDR to HDR at 4K/120 Hz, and a linked external test game launched, showed Resume while running, and returned to Play on exit with and without Game Glance. Physical HDR panel appearance and elevated third-party launchers remain unverified. The first Windows release is available for the tested configuration (Windows 11, Steam build 1797911173, Millennium 3.8.0 and Plugins Hub). It does not certify every game launcher, controller or Steam build. The Decky ZIP is not a Windows installer.

## See it in action

### Spotlight Home
Your library takes centre stage. Select a game to see its art, native Play controls and at-a-glance information.

![Spotlight Home hero with play time and achievements visible](docs/showcase/spotlight-home-windows-4k-detail.jpg)

<details>
<summary>Full ultrawide Home layout</summary>

![Spotlight Home library shelf in Steam Big Picture on Windows](docs/showcase/spotlight-home-windows.jpg)

<sub>Earlier ultrawide capture, with account details and statistic values hidden for privacy.</sub>
</details>

### A game page made for the screen
Full-width artwork, clean controls, play time and achievements, without replacing Steam's actual launch actions.

![Game Glance's Portal 2 game page on Windows with play time and achievements visible](docs/showcase/game-page-windows-4k.jpg)

<sub>Real captures from the Windows release-format tests: the 4K detail views preserve the actual play time and achievements. Cropped only to exclude account identity and, on Home, unrelated library entries. Artwork belongs to its respective owners; these are not mockups.</sub>

For the original SteamOS/Linux experience, see the [upstream demos and feature documentation](https://github.com/michpalm/game-glance#game-glance).

## What makes the Windows edition different?

- **One installation:** Game Glance and its companion Big Picture theme are installed together through Millennium. No separate Decky installation or CSS Loader theme selection.
- **Native Steam controls:** supports keyboard and mouse as well as a tested physical Xbox controller. Windows prompts use the corresponding input.
- **Steam, not another launcher:** the original Play controls remain intact, for native and non-Steam shortcuts.
- **Compatible extensions:** tested with Plugins Hub, CSS Loader / Float, and a locally patched NativeGameLink configuration. CSS Loader's active Big Picture theme takes priority; Game Glance yields instead of stacking competing styles.
- **Reversible:** the installer preserves unrelated plugin settings and can restore the previously selected Millennium theme. The theme switch is explicit.

## Windows requirements and installation

Steam desktop client on Windows 11, [Millennium](https://github.com/SteamClientHomebrew/Millennium) (tested with 3.8.0), and Plugins Hub.

1. [Download the Windows 0.1.0 ZIP](https://github.com/cronusfortunam/game-glance/releases/download/windows-v0.1.0/GameGlance-Windows-0.1.0.zip).
2. Exit Steam completely, including its notification-area icon.
3. Extract the ZIP and run `GameGlance-Windows-Setup.exe`. Choose **Yes** to install or **No** to uninstall.

The installer is unsigned. See the [release notes and SHA-256 checksum](https://github.com/cronusfortunam/game-glance/releases/tag/windows-v0.1.0), [quick start](https://github.com/cronusfortunam/game-glance/blob/windows-v0.1.0/windows/WINDOWS-QUICKSTART.md) and [verification report](https://github.com/cronusfortunam/game-glance/blob/windows-v0.1.0/windows/millennium/SANDBOX.md). The public ZIP has been downloaded and checked against its published SHA-256.

Once installed, open Steam Big Picture, then **Quick Access → Plugins → Game Glance → Game Glance settings**. On a keyboard, F2 opens Quick Access. Exit Steam fully via the notification-area icon before running setup. The Windows installer does not install Millennium itself.

## Feedback & credits

Windows adaptation by [cronusfortunam](https://github.com/cronusfortunam), with substantial AI-assisted implementation, debugging and testing using **Raspi (ChatGPT)** and ChatGPT Work. Original Game Glance by [Michael Palma and contributors](https://github.com/michpalm/game-glance). Please report Windows-specific issues in this fork; report upstream Decky/Linux issues to the [original project](https://github.com/michpalm/game-glance/issues).

The [original README](README.upstream.md), [MIT license](LICENSE) and [third-party license notices](THIRD_PARTY_LICENSES.md) are preserved. Game Glance is not affiliated with Valve, Millennium or the game publishers. HowLongToBeat estimates are not a measure of story progression.

