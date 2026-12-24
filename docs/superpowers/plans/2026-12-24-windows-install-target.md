# Windows install target implementation plan

**Goal:** Replace the fixed Sandbox path with a separately built Windows candidate that locates an existing compatible Steam/Millennium installation without changing other installations.

**Architecture:** Keep the existing guarded lab build and transaction/recovery unchanged. A generic build resolves an explicit absolute local path or unambiguous registered Steam path, validates Valve's executable and required Millennium files, then binds the known destinations to that root. The current safety restrictions for plugin inventory and competing themes remain until coexistence is actually tested.

- [x] Add target-discovery tests with a real guest Steam executable copied into disposable nondefault fixtures, missing prerequisites and ambiguous candidates. Run red.
- [x] Implement read-only target resolution (registry and local paths), refuse reparse paths and invalid Steam executable metadata. Run green.
- [x] Bind the generic executable to that validated root, show destination before writing, and retain lab-only default build.
- [x] Compile both builds in the guest; test explicit nondefault install/rollback/roundtrip against a disposable fixture, and fail closed for competing plugins or invalid paths. No production modification.
- [x] Document remaining supported-version, physical input and plugin gates; prepare source candidate commit.
