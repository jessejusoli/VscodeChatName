# Changelog

All notable changes to Chat Name Manager are documented here.

This project follows semantic versioning while it is in the `0.x` phase: minor versions may add or reshape early product capabilities, and patch versions are reserved for narrow fixes.

## [0.2.0] - 2026-06-19

### Added

- GitHub Actions CI for compile, tests, and VSIX packaging.
- GitHub release workflow for tag-based `.vsix` publishing.
- Release-ready README with badges, hero image, install flow, safety model, and Codex storage notes.
- Codex storage application command for aliases already saved locally.
- Guarded `state_5.sqlite` title writer with SQLite backup.
- Tests for SQLite title updates and backup creation.
- GitHub issue templates, PR template, security policy, contribution guide, and Dependabot configuration.

### Changed

- Repository root is now the VS Code extension project root.
- Codex write-back documentation now reflects both `session_index.jsonl` and `state_5.sqlite`.

### Safety

- Codex transcript `.jsonl` files remain read-only for this extension.
- Codex storage writes create timestamped backups before changing local storage.

## [0.1.1] - 2026-06-19

### Added

- Codex `state_5.sqlite` investigation and guarded write support.
- Command to apply saved Codex aliases to Codex storage.

## [0.1.0] - 2026-06-19

### Added

- Initial VS Code extension scaffold.
- Local alias registry.
- Chat Names activity bar view.
- Codex session import from `session_index.jsonl`.
- Codex session rename with guarded JSONL backup.
- Optional provider command adapter.
- Spec Kit-style docs, agents, and skill context.
