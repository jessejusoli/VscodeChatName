import { execFile } from 'node:child_process';
import * as fs from 'node:fs/promises';
import * as os from 'node:os';
import * as path from 'node:path';
import { promisify } from 'node:util';
import { describe, expect, it } from 'vitest';
import { buildRenameThreadTitleSql, renameCodexThreadInStateDb, toSqlStringLiteral } from './stateDb';

const execFileAsync = promisify(execFile);

describe('Codex state database', () => {
  it('escapes SQLite string literals', () => {
    expect(toSqlStringLiteral("Bob's chat")).toBe("'Bob''s chat'");
    expect(() => toSqlStringLiteral('bad\0value')).toThrow('NUL');
  });

  it('builds a title update statement with normalized title', () => {
    expect(buildRenameThreadTitleSql('thread-1', "  Bob's   chat  ")).toContain("SET title = 'Bob''s chat'");
  });

  it('returns undefined when state_5.sqlite is absent', async () => {
    const codexHome = await fs.mkdtemp(path.join(os.tmpdir(), 'chat-name-manager-missing-db-'));
    try {
      await expect(renameCodexThreadInStateDb(codexHome, 'thread-1', 'Renamed')).resolves.toBeUndefined();
    } finally {
      await fs.rm(codexHome, { recursive: true, force: true });
    }
  });

  it('updates threads.title and creates a SQLite backup', async () => {
    if (!(await hasSqlite())) {
      return;
    }

    const codexHome = await fs.mkdtemp(path.join(os.tmpdir(), 'chat-name-manager-state-db-'));
    const dbPath = path.join(codexHome, 'state_5.sqlite');
    try {
      await execFileAsync('sqlite3', [
        dbPath,
        [
          'CREATE TABLE threads (id TEXT PRIMARY KEY, title TEXT NOT NULL);',
          "INSERT INTO threads (id, title) VALUES ('thread-1', 'Original');"
        ].join('\n')
      ]);

      const result = await renameCodexThreadInStateDb(codexHome, 'thread-1', "Bob's chat");
      const { stdout } = await execFileAsync('sqlite3', ['-noheader', dbPath, "SELECT title FROM threads WHERE id = 'thread-1';"]);

      expect(result?.changes).toBe(1);
      expect(stdout.trim()).toBe("Bob's chat");
      await expect(fs.access(result?.backupPath ?? '')).resolves.toBeUndefined();
    } finally {
      await fs.rm(codexHome, { recursive: true, force: true });
    }
  });
});

async function hasSqlite(): Promise<boolean> {
  try {
    await execFileAsync('sqlite3', ['--version']);
    return true;
  } catch {
    return false;
  }
}
