# Constitution

## Principle 1: Public contracts first

The extension must use VS Code public APIs and documented provider commands first. It must not mutate VS Code internal databases or private extension storage, except for explicitly specified Codex local storage writes that create backups and are triggered by the user.

## Principle 2: Local alias reliability

The local alias registry is the durable product core. Provider rename propagation is optional and best-effort.

## Principle 3: Human and agent readable artifacts

Every feature must have a spec, plan, and task list that a human can review and an AI agent can execute without hidden assumptions.

## Principle 4: Defensive provider adapters

Provider integrations must be configurable, validated before execution, and safe when the provider is missing.

## Principle 5: Verifiable increments

Every implementation increment must pass `npm run compile` and `npm test` unless the limitation is documented in the active task file.

## Governance

Changes that affect provider behavior, storage, or user-visible claims must update the relevant spec and README in the same change.
