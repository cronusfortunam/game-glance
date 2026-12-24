# Compatible Windows installer Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: use superpowers:executing-plans or superpowers:subagent-driven-development. Steps use checkbox syntax.

**Goal:** Allow the known compatible plugin stack and an explicit, reversible theme switch.
**Architecture:** Extend the existing six-file atomic journal and versioned receipt. Make the theme switch opt-in in CLI/GUI and validate the prior theme identifier without writing its files.
**Tech Stack:** .NET Framework Windows C# installer, JavaScriptSerializer, Windows Sandbox.
**Spec:** docs/superpowers/specs/2026-12-24-compatible-installer-design.md

## Global constraints
- Exact known plugin IDs only. Preserve all unrelated config. No host modifications during tests.
- Existing journal checksum, exact resource hashes and path guard remain unchanged. No writes outside current six managed paths.
- Do not silently switch another theme. Restore prior theme only if current theme is still Game Glance, and prior theme still exists.

## Review focus
- Unknown extensions remain fail-closed; known combination round-trips.
- A different selected theme requires explicit switch. Reject invalid or missing theme names.
- Uninstall restores existing prior theme (or safe default if missing); do not override a user-selected replacement.
- Old array receipt remains readable; corrupt receipts fail without writes.
- User data created between install and uninstall remains intact.

### Task 1: Compatible extension preflight
- [ ] Extend TargetRoundTripTests to install and remove with CSS Loader, NativeGameLinkForSteam, casita-power-menu, Plugins Hub and unrelated config preserved; test unknown extension refusal.
- [ ] Compile and confirm existing installer fails this test on a synthetic target in the guest.
- [ ] Extend known plugin IDs in LabSetup.Apply; keep other guards.
- [ ] Compile and rerun full round-trip test.

### Task 2: Reversible explicit theme switching
- [ ] Test explicit `install --switch-theme --steam-root <local path>` with simulated existing skin, update and remove; test refusal without flag and after user selects a different skin; test prior skin file unchanged.
- [ ] Extend receipt reading and writing with version and previous theme, migrate legacy arrays, validate theme ID, and make GUI switch consent explicit. Do not copy/modify a third-party skin.
- [ ] Compile and run tests in guest; retain original GUI Cancel and recovery behavior. Confirm genuine guest install/remove only after restoring its test files to a verified prior receipt.
