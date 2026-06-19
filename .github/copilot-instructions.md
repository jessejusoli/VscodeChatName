# Copilot Instructions

This repository is a VS Code extension named Chat Name Manager.

## Priorities

- Preserve honest behavior around provider limitations.
- Keep the local alias registry reliable even when provider integrations fail.
- Add small tests for deterministic logic.
- Avoid private VS Code or provider storage mutation, except for the documented Codex local storage write-back with backups.

## Coding conventions

- TypeScript strict mode.
- Pure logic belongs in `src/core`.
- VS Code API calls belong in `src/extension.ts`, `src/ui`, or small integration modules.
- User-visible strings should be short and concrete.
- Provider integrations must be optional and defensive.

## Validation

Run:

```bash
npm run compile
npm test
```
