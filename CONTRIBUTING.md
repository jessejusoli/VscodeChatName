# Contributing

Thanks for improving Chat Name Manager.

## Local Setup

```bash
npm install
npm run compile
npm test
```

Use `F5` in VS Code to launch the Extension Development Host.

## Development Rules

- Keep provider-independent logic in `src/core`.
- Keep Codex-specific storage logic in `src/codex`.
- Do not edit Codex transcript `.jsonl` files.
- Any Codex storage write must create a backup first.
- Provider integrations must be optional and defensive.
- Update README/spec docs when behavior changes.

## Pull Request Checklist

- [ ] `npm run compile`
- [ ] `npm test`
- [ ] README/spec updates for user-visible behavior
- [ ] Changelog entry for release-facing changes

## Release Checklist

1. Update `package.json` and `package-lock.json`.
2. Update `CHANGELOG.md`.
3. Run `npm run compile`.
4. Run `npm test`.
5. Run `npm run package`.
6. Commit changes.
7. Create a tag like `v0.2.0`.
8. Push commit and tag.

The release workflow builds the VSIX from the tag and attaches it to GitHub Releases.
