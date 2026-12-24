# Minimal native chrome implementation plan
1. Add failing tests for valid header/menu scopes, unknown or ambiguous maps, cleanup, per-account preference, no unrelated document changes.
2. Implement CSS-only stylesheet manager; only native header/menu verified by class map and actual document. Apply to known main/menu documents on existing sync cycle.
3. Expose a Windows-only Personalize toggle with persisted per-account state. Fail closed if unsafe; leave original input glyphs intact.
4. Run adapter and upstream suite, type check, build .star, verify package in disposable Sandbox with rollback on disable.
