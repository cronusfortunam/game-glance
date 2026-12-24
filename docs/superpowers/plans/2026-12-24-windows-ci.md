# Windows candidate CI Implementation Plan

> **For agentic workers:** execute task-by-task and verify before completion.

**Goal:** Build and test a downloadable candidate on GitHub Actions without requiring a personal Steam installation.
**Architecture:** Branch-scoped workflow runs JS tests and builds the unsigned portable .star and installer from pinned tools; Windows contract tests use a harmless synthetic metadata-only PE fixture in the runner temporary directory. The physical Sandbox tests remain authoritative for actual Steam behavior. Publish only CI artifacts, no tags or automatic releases.
**Tech Stack:** Node 22, pnpm 10.32.1, Starlight 1.1.7, .NET Framework csc, GitHub Actions Windows runner.
**Spec:** current Windows lab requirements and verified gates in windows/millennium/SANDBOX.md.

## Global constraints
- CI does not download/run Steam or require a Steam account.
- Installer test fixtures are isolated unique directories and never execute the synthetic Steam binary.
- Only official Actions and pinned build tool package versions; read-only contents permission.
- Never claim the candidate is signed or public stable release.

## Tasks
- [ ] Add CI-only fixture mode to existing Windows contract tests, accepting an explicit synthetic PE path only under `RUNNER_TEMP` and `GITHUB_ACTIONS=true`; retain the Sandbox guard and real registry test on the guest.
- [ ] Add workflow to run 33 Windows adapter tests, 4,217 upstream tests, TypeScript, DOM smoke, Starlight release packaging, Windows installer compilation and the target and round-trip fixtures.
- [ ] Artifact excludes the metadata-only test fixture and includes README/license/checksum; verify completed workflow and artifact.
