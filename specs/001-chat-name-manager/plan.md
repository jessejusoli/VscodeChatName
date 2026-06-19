# Implementation Plan: Chat Name Manager

## Technical Context

- Runtime: VS Code Extension Host, Node.js.
- Language: TypeScript strict mode.
- Storage: `ExtensionContext.globalState`.
- Codex storage: optional read/write of `~/.codex/session_index.jsonl` and optional title write to `~/.codex/state_5.sqlite`.
- UI: TreeView contribution in the activity bar.
- Tests: Vitest for pure core logic.

## Architecture

- `src/core/chatAlias.ts`: deterministic normalization and alias construction.
- `src/core/nameStore.ts`: VS Code memento persistence boundary.
- `src/core/providerAdapter.ts`: provider adapter contract and argument shaping.
- `src/codex/sessionIndex.ts`: Codex session index parser and guarded writer.
- `src/codex/stateDb.ts`: Codex state database guarded writer for VS Code sidebar titles.
- `src/ui/aliasTree.ts`: alias tree rendering.
- `src/extension.ts`: command registration and orchestration.

## Title Strategy

Provider chat titles may be generated projections, persisted provider state, or manually renamed state depending on the provider and VS Code version. The extension's stable contract is therefore an independent alias title plus optional description. Provider rename adapters can synchronize outward when supported, but they are not the canonical storage layer.

Codex local sessions are different: this environment has a documented local transcript path under `~/.codex/sessions`, an observed `~/.codex/session_index.jsonl` containing `id`, `thread_name`, and `updated_at`, and an observed `~/.codex/state_5.sqlite` table `threads` whose `title` is used by the official VS Code Codex chat session provider. The extension can safely read the index and can write `thread_name` plus `threads.title` only after backup and explicit opt-in.

## Validation

- `npm run compile`
- `npm test`
- Manual `F5` Extension Development Host smoke.

## Risks

- VS Code does not expose a stable rename API for third-party chat sessions.
  - Mitigation: local alias registry remains primary and provider commands are optional.
- Provider command signatures may differ.
  - Mitigation: support `title` and `object` argument modes; document adapter evidence requirements.
- Provider chat title may be a generated projection rather than editable state.
  - Mitigation: store extension-owned alias title and description.
- Codex may change `session_index.jsonl` or `state_5.sqlite` format.
  - Mitigation: preserve unknown JSONL fields, update only the known SQLite `threads.title` field, create backups, and keep local alias write independent.
