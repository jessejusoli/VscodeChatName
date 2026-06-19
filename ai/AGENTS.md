# Agent Context

## Mission

Build a VS Code extension that improves AI chat session naming for humans and AI agents without relying on unstable private storage.

## Engineering rules

- Keep provider-independent logic in `src/core`.
- Keep VS Code UI and command integration thin.
- Treat provider rename as best-effort unless a provider publishes a stable API.
- Treat alias title and alias description as extension-owned state.
- Treat Codex `session_index.jsonl` write-back as a guarded integration, not generic provider behavior.
- Never mutate another extension's private files or VS Code internal state.
- Never mutate Codex transcript `.jsonl` files.
- Make every provider integration configurable, testable, and easy to disable.
- Prefer explicit user confirmation before destructive actions.

## Current architecture

- `NameStore` persists aliases in `ExtensionContext.globalState`.
- `ProviderAdapter` describes optional command-based integrations.
- `AliasTreeProvider` renders saved aliases in the activity bar.
- Alias descriptions are surfaced through `TreeItem.tooltip`.
- `src/codex/sessionIndex.ts` reads and optionally writes Codex session names.
- `extension.ts` orchestrates commands.

## Definition of done

- Compile gate passes.
- Unit tests pass.
- README and spec reflect behavior honestly.
- Any provider-specific claim includes the exact command id and verification result.
