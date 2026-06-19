import { execFile } from 'node:child_process';
import * as fs from 'node:fs/promises';
import * as path from 'node:path';
import { promisify } from 'node:util';
import { normalizeTitle } from '../core/chatAlias';

const execFileAsync = promisify(execFile);

export interface CodexStateDbRenameResult {
  readonly stateDbPath: string;
  readonly backupPath: string;
  readonly changes: number;
}

export interface CodexStateDbRenameOptions {
  readonly sqliteBinary?: string;
}

export function getStateDbPath(codexHome: string): string {
  return path.join(codexHome, 'state_5.sqlite');
}

export function buildRenameThreadTitleSql(sessionId: string, title: string): string {
  const normalizedTitle = normalizeTitle(title);
  return [
    'UPDATE threads',
    `SET title = ${toSqlStringLiteral(normalizedTitle)}`,
    `WHERE id = ${toSqlStringLiteral(sessionId)};`,
    'SELECT changes();'
  ].join('\n');
}

export async function renameCodexThreadInStateDb(
  codexHome: string,
  sessionId: string,
  title: string,
  options: CodexStateDbRenameOptions = {}
): Promise<CodexStateDbRenameResult | undefined> {
  const stateDbPath = getStateDbPath(codexHome);
  if (!(await fileExists(stateDbPath))) {
    return undefined;
  }

  const sqliteBinary = options.sqliteBinary ?? 'sqlite3';
  const backupPath = `${stateDbPath}.bak.${backupTimestamp()}`;
  await execFileAsync(sqliteBinary, [stateDbPath, `.backup ${quoteDotCommandArgument(backupPath)}`]);

  const { stdout } = await execFileAsync(sqliteBinary, [stateDbPath, buildRenameThreadTitleSql(sessionId, title)]);
  const changes = Number.parseInt(stdout.trim().split(/\r?\n/).at(-1) ?? '', 10);
  if (!Number.isFinite(changes) || changes < 1) {
    throw new Error(`Codex thread not found in state_5.sqlite: ${sessionId}`);
  }

  return {
    stateDbPath,
    backupPath,
    changes
  };
}

export function toSqlStringLiteral(value: string): string {
  if (value.includes('\0')) {
    throw new Error('SQLite text values cannot contain NUL bytes.');
  }

  return `'${value.replace(/'/g, "''")}'`;
}

function quoteDotCommandArgument(value: string): string {
  return `"${value.replace(/"/g, '""')}"`;
}

async function fileExists(filePath: string): Promise<boolean> {
  try {
    await fs.access(filePath);
    return true;
  } catch (error) {
    if (isNotFoundError(error)) {
      return false;
    }

    throw error;
  }
}

function isNotFoundError(error: unknown): boolean {
  return typeof error === 'object' && error !== null && 'code' in error && error.code === 'ENOENT';
}

function backupTimestamp(): string {
  return new Date().toISOString().replace(/[:.]/g, '-');
}
