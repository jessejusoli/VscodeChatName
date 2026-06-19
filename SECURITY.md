# Security Policy

## Supported Versions

Only the latest release is actively supported while this project is in early `0.x` development.

## Storage Safety

Chat Name Manager stores aliases in VS Code `globalState`.

For Codex, write-back is explicit and backup-first:

- `~/.codex/session_index.jsonl` is copied before modification.
- `~/.codex/state_5.sqlite` is backed up with SQLite `.backup` before modification.
- transcript files under `~/.codex/sessions` are not modified.

## Reporting a Vulnerability

Open a private security advisory on GitHub when available, or create an issue that avoids exposing secrets, tokens, private prompts, or local paths.

Please include:

- extension version,
- VS Code version,
- operating system,
- affected command,
- expected behavior,
- observed behavior,
- whether local Codex storage was modified.
