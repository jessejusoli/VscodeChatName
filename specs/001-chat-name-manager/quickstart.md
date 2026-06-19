# Quickstart

```bash
npm install
npm run compile
npm test
```

Manual smoke:

1. Open the project in VS Code.
2. Press `F5`.
3. Run `Chat Name Manager: Register Chat Alias`.
4. Add an optional description.
5. Confirm the alias appears in the `Chat Names` activity bar view.
6. Hover the alias and confirm the description appears.
7. Copy and delete the alias from the view.

Codex session smoke:

1. Run `Chat Name Manager: Import Codex Sessions`.
2. Confirm aliases appear for sessions from `~/.codex/session_index.jsonl`.
3. Run `Chat Name Manager: Rename Codex Session`.
4. Choose `Local only` and confirm the alias changes.
5. Repeat and choose `Write with backup`.
6. Confirm `~/.codex/session_index.jsonl.bak.<timestamp>` was created and `thread_name` changed for the selected id.
7. Confirm `~/.codex/state_5.sqlite.bak.<timestamp>` was created and `threads.title` changed for the selected id.
8. Run `Chat Name Manager: Apply Codex Alias to Codex Storage` for an existing local alias and confirm both Codex storage targets match the alias title.
