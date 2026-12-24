# Compatible Windows installer

**Goal:** Install the verified Windows Game Glance candidate on a supported Steam/Millennium installation without silently disabling existing extensions or overwriting another theme. Preserve the previous selected theme for removal.

**Approaches:** Keep the existing guarded two-component installer rather than rewriting the loader or copying somebody else's theme. A fresh/default skin is installed directly. For a different existing Millennium skin, an explicit switch consent is required; that skin's files and settings remain untouched, and removal restores the selection if still appropriate. CSS Loader may remain enabled; an active CSS Loader Big Picture style has priority and Game Glance yields. This does not claim that a separate Millennium desktop skin can be active at the same time as the companion skin.

**Safety:** preserve all other plugin IDs and unknown configuration fields, continue to refuse unknown enabled plugins, maintain reparse and transaction guards, migrate legacy receipts (previous theme default), never remove other skins, never silently overwrite a theme changed by the owner after installation. No network/elevation/automatic Steam installation. Install on already supported Millennium with Plugins Hub.
