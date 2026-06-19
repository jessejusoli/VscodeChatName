# Implementation Plan: Chat Name Manager

## Technical Context

- Runtime: VS Code Extension Host, Node.js.
- Language: TypeScript strict mode.
- Storage: `ExtensionContext.globalState`.
- Codex index: optional read/write of `~/.codex/session_index.jsonl`.
- UI: TreeView contribution in the activity bar.
- Tests: Vitest for pure core logic.

## Architecture

- `src/core/chatAlias.ts`: deterministic normalization and alias construction.
- `src/core/nameStore.ts`: VS Code memento persistence boundary.
- `src/core/providerAdapter.ts`: provider adapter contract and argument shaping.
- `src/codex/sessionIndex.ts`: Codex session index parser and guarded writer.
- `src/ui/aliasTree.ts`: alias tree rendering.
- `src/extension.ts`: command registration and orchestration.

## Title Strategy

Provider chat titles may be generated projections, persisted provider state, or manually renamed state depending on the provider and VS Code version. The extension's stable contract is therefore an independent alias title plus optional description. Provider rename adapters can synchronize outward when supported, but they are not the canonical storage layer.

Codex local sessions are different: this environment has a documented local transcript path under `~/.codex/sessions` and an observed `~/.codex/session_index.jsonl` containing `id`, `thread_name`, and `updated_at`. The extension can safely read that index and can write `thread_name` only after backup and explicit opt-in.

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
- Codex may change `session_index.jsonl` format.
  - Mitigation: preserve unknown fields on write and keep local alias write independent.
