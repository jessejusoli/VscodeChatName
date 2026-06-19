# Feature Spec: Chat Name Manager

## User Story

As a developer using AI chats in VS Code, I want to assign clear names to chat sessions, so that I can recover context across Copilot, Codex, Claude, and manual workflows.

## Requirements

- WHEN the user registers an alias, THE SYSTEM SHALL store provider id, provider label, target id, title, optional description, creation time, and update time.
- WHEN the user opens the Chat Names view, THE SYSTEM SHALL list aliases sorted by most recently updated.
- WHEN the user copies an alias, THE SYSTEM SHALL write the alias title to the clipboard.
- WHEN the user hovers an alias, THE SYSTEM SHALL show the optional description and alias metadata.
- WHEN the user edits a description, THE SYSTEM SHALL persist the description without requiring provider support.
- WHEN the user imports Codex sessions, THE SYSTEM SHALL read `session_index.jsonl` and create missing local aliases by `session_id`.
- WHEN the user renames a Codex session, THE SYSTEM SHALL save a local alias and offer guarded write-back to Codex local storage.
- WHEN writing to Codex local storage, THE SYSTEM SHALL create a backup before modifying `session_index.jsonl` or `state_5.sqlite`.
- WHEN a Codex alias already exists, THE SYSTEM SHALL let the user apply that alias to Codex local storage without retyping the title.
- WHEN the user deletes an alias, THE SYSTEM SHALL require explicit confirmation.
- WHEN a provider rename command is configured and exists, THE SYSTEM SHALL attempt to call it with the configured argument mode.
- WHEN provider rename fails, THE SYSTEM SHALL preserve the local alias and show a warning.

## Acceptance Criteria

- [x] Local aliases can be created and updated.
- [x] Alias list is available from an activity bar view.
- [x] Alias descriptions appear in hover tooltips.
- [x] Codex sessions can be imported from `~/.codex/session_index.jsonl`.
- [x] Codex session rename can write `thread_name` and `threads.title` with backup after explicit opt-in or setting.
- [x] Provider commands are optional and validated before execution.
- [x] Core alias normalization has unit tests.
- [ ] Manual Extension Development Host smoke test completed.

## Edge Cases

- Provider command id is absent.
- Provider command id is configured but not installed.
- User has no stable external chat id and uses `active`.
- Title is empty or too long.
- Description is empty, which clears the stored description.
- Codex session index is missing or unreadable.
- Codex session id is missing from the index during write-back.
- Codex state database is missing, unreadable, or does not contain the target thread id.

## Out of Scope

- Direct mutation of VS Code chat history storage.
- Direct mutation of Codex transcript `.jsonl` files.
- Provider-specific reverse engineering.
