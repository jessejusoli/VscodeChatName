# Research Notes

## VS Code chat rename API

Current public VS Code extension APIs document chat participants and language model integrations, but not a stable API for renaming chat sessions owned by another extension.

Decision: keep provider rename as a configurable command adapter and make local aliases the reliable baseline.

## Codex local session index

Local investigation found:

- Transcript files under `~/.codex/sessions/YYYY/MM/DD/rollout-*.jsonl`.
- `session_meta` includes `id`, `cwd`, `timestamp`, `source`, and `originator`, but no title field.
- `~/.codex/session_index.jsonl` includes `id`, `thread_name`, and `updated_at`.
- The installed OpenAI Codex VS Code extension registers a chat session item provider, so the list shown in VS Code is provider-controlled rather than exposed as a public rename API.
- The provider requests `thread/list` and maps `name || preview` into VS Code `ChatSessionItem.label`.
- Local `~/.codex/state_5.sqlite` has a `threads` table with `id`, `title`, `preview`, and `first_user_message`. In this environment the sidebar-visible name is backed by `threads.title`, while `session_index.jsonl` alone can be overwritten or ignored by the provider.

Decision: use `session_index.jsonl` plus `state_5.sqlite.threads.title` as Codex-specific rename targets, but only with backups and explicit opt-in. Do not edit transcript files.

## Chat title origin

VS Code documents utility models for tasks such as title generation. This supports the hypothesis that at least some chat titles are generated projections from chat content rather than user-owned extension state.

Decision: model the extension-owned title separately from provider-visible titles. Store an optional description locally and expose it in the alias hover tooltip.

## Alias hover

The VS Code `TreeItem` API exposes both a less prominent inline `description` field and a hover `tooltip` field.

Decision: keep provider label in the inline `description` field and put the user chat description in `tooltip`.

## Spec Kit workflow

The repository follows the Spec Kit phase model:

- Constitution in `.specify/memory/constitution.md`.
- Feature artifacts in `specs/001-chat-name-manager/`.
- Tasks tracked as checkboxes.
- Agent instructions stored in `.agents/` and `.github/`.
