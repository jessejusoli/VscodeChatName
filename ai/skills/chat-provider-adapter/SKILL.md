# Skill: Chat Provider Adapter

Use this skill when adding support for a new AI chat provider.

## Steps

1. Confirm whether the provider exposes a stable VS Code command or public API for renaming the active chat.
2. Record the exact command id and expected argument shape.
3. Add a sample `chatNameManager.providerCommands` configuration to docs.
4. Add unit tests for any pure adapter logic.
5. Do not edit provider private storage.

## Codex exception

Codex local sessions have a separate observed index file at `~/.codex/session_index.jsonl`. This integration may update `thread_name` only when:

- the target id exists in the index,
- a backup is created first,
- unknown fields are preserved,
- transcript `.jsonl` files are not modified,
- the user explicitly chooses write-back or enables the write setting.

## Evidence required

- Command id.
- Argument mode: `title` or `object`.
- Manual verification steps in VS Code.
- Failure behavior when the provider is absent.

## Promotion rule

Provider support can be called "supported" only after command execution is verified in an Extension Development Host. Before that, describe it as "configurable adapter available".
