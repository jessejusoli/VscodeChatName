# Data Model

## ChatAlias

- `id`: derived from provider id and target id.
- `providerId`: normalized provider identifier.
- `providerLabel`: human-readable provider name.
- `targetId`: user-provided stable chat/session id.
- `title`: normalized human title.
- `description`: optional normalized note shown in the hover tooltip.
- `createdAt`: ISO timestamp.
- `updatedAt`: ISO timestamp.

## ProviderAdapter

- `id`: normalized provider id.
- `label`: human-readable provider label.
- `renameCommand`: optional VS Code command id.
- `argumentMode`: `title` or `object`.

## CodexSessionIndexEntry

- `id`: Codex session UUID.
- `threadName`: value from `thread_name` in `session_index.jsonl`.
- `updatedAt`: value from `updated_at` in `session_index.jsonl`.

## CodexStateThread

- `id`: Codex thread UUID in `state_5.sqlite`.
- `title`: sidebar title target updated by guarded write-back.
- `preview`: original chat preview, left unchanged.
- `firstUserMessage`: original first user message, left unchanged.
