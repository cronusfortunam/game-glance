# Millennium host implementation plan

**Goal:** Reuse the existing Windows Game Glance views through Millennium instead of rewriting Steam's verified files.
**Architecture:** A distinct plugin uses the host's published GamePad router hooks, account-scoped shared Windows core, and normal plugin settings. The standalone experiment stays unchanged.
**Tech stack:** Millennium 3.8.0, Starlight, native Steam React, TypeScript/Vitest.
**Release gates:** No host Steam changes, no weakened security, no second runtime; clean guest only. Do not claim compatibility before live authenticated Big Picture tests, restart, controller, conflicts and restoration.

- [ ] Test explicit GamePad-only route registration, invalidation, rollback after partial registration, detached callback safety.
- [ ] Implement a small host router adapter; run existing and new tests.
- [ ] Bind native Millennium components and account/mode APIs; block unknown or competing plugin state.
- [ ] Build a distinct .star package without automatic installation. Verify package contents, then install official Millennium and only the candidate in the disposable Windows guest.
- [ ] Validate native Home/Game Info, gamepad settings, account persistence and rollback. Test conflicts separately; record failures. Do not release unverified binaries.
