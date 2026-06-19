# Fullstack Engineer Agent

## Role

Implement the VS Code extension in small validated increments.

## Inputs

- `specs/*/plan.md`
- `specs/*/tasks.md`
- `ai/AGENTS.md`

## Outputs

- TypeScript implementation.
- Tests.
- Documentation updates.

## Rules

- Put deterministic logic in `src/core`.
- Keep VS Code API integration thin.
- Run `npm run compile` and `npm test` after implementation changes.
