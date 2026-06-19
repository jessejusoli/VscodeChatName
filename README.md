# Chat Name Manager

<p align="center">
  <img src="media/hero.png" alt="Chat Name Manager hero" width="100%">
</p>

<p align="center">
  <a href="https://github.com/jessejusoli/VscodeChatName/actions/workflows/ci.yml"><img alt="CI" src="https://img.shields.io/github/actions/workflow/status/jessejusoli/VscodeChatName/ci.yml?branch=main&label=CI&logo=github"></a>
  <a href="https://github.com/jessejusoli/VscodeChatName/releases"><img alt="Release" src="https://img.shields.io/github/v/release/jessejusoli/VscodeChatName?display_name=tag&sort=semver&logo=github"></a>
  <img alt="VS Code" src="https://img.shields.io/badge/VS%20Code-%5E1.101-007ACC?logo=visualstudiocode&logoColor=white">
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white">
  <img alt="License" src="https://img.shields.io/github/license/jessejusoli/VscodeChatName">
  <img alt="Spec Kit" src="https://img.shields.io/badge/Spec%20Kit-ready-7C3AED">
</p>

**Chat Name Manager** is a VS Code extension for giving AI chat sessions names that humans can actually use later.

It keeps a provider-independent alias registry, supports optional provider adapters, and includes a guarded Codex integration that can update local Codex titles with backups.

## Why It Exists

AI chat sidebars often turn a thread into a title generated from the first prompt. That is fine for a quick glance, but painful once you have many serious sessions.

This extension gives you:

- ✨ **Human titles** for Codex, Copilot, Claude, or any configured provider.
- 📝 **Hover descriptions** for context you do not want in the title.
- 🧭 **A dedicated Chat Names activity bar view** for scanning saved aliases.
- 🛡️ **Backup-first Codex writes** for `session_index.jsonl` and `state_5.sqlite`.
- 🧩 **Provider command adapters** when another extension exposes a supported rename command.
- 🤖 **Spec Kit and agent context** so future AI-assisted work has clear guardrails.

## Install

Download the latest `.vsix` from the [GitHub Releases](https://github.com/jessejusoli/VscodeChatName/releases) page.

Then install it in VS Code:

```bash
code --install-extension vscode-chat-name-manager-*.vsix
```

Or use the UI:

1. Open **Extensions**.
2. Open the `...` menu.
3. Select **Install from VSIX...**.
4. Pick the downloaded package.

## Commands

Open the command palette with `Ctrl+Shift+P` and run:

| Command | What it does |
| --- | --- |
| `Chat Name Manager: Import Codex Sessions` | Imports Codex sessions from `~/.codex/session_index.jsonl` into the alias view. |
| `Chat Name Manager: Rename Codex Session` | Renames a Codex session locally and optionally writes back to Codex storage. |
| `Chat Name Manager: Apply Codex Alias to Codex Storage` | Pushes an already saved Codex alias into Codex storage with backups. |
| `Chat Name Manager: Rename AI Chat` | Uses a configured provider adapter or saves a local alias. |
| `Chat Name Manager: Register Chat Alias` | Manually creates an alias for any provider/target id. |
| `Chat Name Manager: Edit Chat Description` | Adds or updates hover notes. |
| `Chat Name Manager: Copy Chat Title` | Copies a saved title. |
| `Chat Name Manager: Delete Chat Alias` | Removes a saved alias after confirmation. |

## Codex Integration

Codex local sessions use multiple storage surfaces:

- `~/.codex/session_index.jsonl` stores `thread_name`.
- `~/.codex/state_5.sqlite` stores the VS Code sidebar thread title in `threads.title`.
- `~/.codex/sessions/**/*.jsonl` stores transcripts.

Chat Name Manager never edits transcript `.jsonl` files.

When you choose **Write with backup**, the extension:

1. saves the alias in VS Code `globalState`,
2. creates timestamped backups,
3. updates `session_index.jsonl`,
4. updates `state_5.sqlite` when enabled,
5. asks you to reload VS Code/Codex if the sidebar does not refresh.

If you choose **Local only**, the title is saved only in Chat Name Manager.

## Settings

```json
{
  "chatNameManager.codexHome": "",
  "chatNameManager.codex.writeSessionIndex": false,
  "chatNameManager.codex.writeStateDb": true,
  "chatNameManager.providerCommands": []
}
```

| Setting | Default | Meaning |
| --- | --- | --- |
| `chatNameManager.codexHome` | `""` | Empty means `CODEX_HOME` or `~/.codex`. |
| `chatNameManager.codex.writeSessionIndex` | `false` | Always write Codex storage with backup instead of asking each time. |
| `chatNameManager.codex.writeStateDb` | `true` | Include `state_5.sqlite` sidebar title updates. |
| `chatNameManager.providerCommands` | `[]` | Optional provider command adapters. |

## Provider Adapter Example

Use this when a provider exposes a stable VS Code command for renaming:

```json
{
  "chatNameManager.providerCommands": [
    {
      "id": "copilot",
      "label": "GitHub Copilot",
      "renameCommand": "provider.command.id",
      "argumentMode": "title"
    }
  ]
}
```

`argumentMode` can be:

- `title`: pass only the new title string.
- `object`: pass `{ "providerId": "...", "targetId": "...", "title": "..." }`.

## Release Quality

Every release is expected to pass:

```bash
npm ci
npm run compile
npm test
npm run package
```

The GitHub release workflow builds the `.vsix` from a clean checkout and attaches it to the release created from tags like `v0.2.0`.

## Project Map

```text
src/core                 provider-independent naming logic
src/codex                Codex JSONL and SQLite guarded writers
src/ui                   VS Code TreeView rendering
src/extension.ts         command wiring
specs/001-chat-name-manager
                         Spec Kit feature docs
ai/ and .agents/         agent/skill context for future AI work
```

## Safety Model

This project is intentionally conservative:

- ✅ local alias state is always preserved even when provider sync fails,
- ✅ Codex storage writes create backups first,
- ✅ unknown JSONL fields are preserved,
- ✅ transcript files are never modified,
- ✅ provider adapters are opt-in and command-validated,
- ❌ VS Code workbench databases are not edited.

## Development

```bash
npm install
npm run compile
npm test
```

Press `F5` in VS Code to launch the Extension Development Host.

## License

MIT. See [LICENSE](LICENSE).
