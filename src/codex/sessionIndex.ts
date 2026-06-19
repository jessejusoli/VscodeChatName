import * as fs from 'node:fs/promises';
import * as os from 'node:os';
import * as path from 'node:path';
import { normalizeTitle } from '../core/chatAlias';

export interface CodexSessionIndexEntry {
  readonly id: string;
  readonly threadName: string;
  readonly updatedAt: string;
}

interface RawCodexSessionIndexEntry {
  readonly id?: unknown;
  readonly thread_name?: unknown;
  readonly updated_at?: unknown;
}

export function resolveCodexHome(configuredPath?: string, env: NodeJS.ProcessEnv = process.env): string {
  const configured = configuredPath?.trim();
  if (configured) {
    return expandHome(configured);
  }

  const envHome = env.CODEX_HOME?.trim();
  if (envHome) {
    return expandHome(envHome);
  }

  return path.join(os.homedir(), '.codex');
}

export function getSessionIndexPath(codexHome: string): string {
  return path.join(codexHome, 'session_index.jsonl');
}

export function parseSessionIndexJsonl(text: string): CodexSessionIndexEntry[] {
  const entries: CodexSessionIndexEntry[] = [];

  for (const line of text.split(/\r?\n/)) {
    if (!line.trim()) {
      continue;
    }

    const parsed = JSON.parse(line) as RawCodexSessionIndexEntry;
    if (typeof parsed.id !== 'string' || typeof parsed.thread_name !== 'string') {
      continue;
    }

    entries.push({
      id: parsed.id,
      threadName: parsed.thread_name,
      updatedAt: typeof parsed.updated_at === 'string' ? parsed.updated_at : ''
    });
  }

  return entries;
}

export function serializeSessionIndexJsonl(entries: readonly CodexSessionIndexEntry[]): string {
  return `${entries
    .map((entry) =>
      JSON.stringify({
        id: entry.id,
        thread_name: entry.threadName,
        updated_at: entry.updatedAt
      })
    )
    .join('\n')}\n`;
}

export function renameSessionIndexJsonl(text: string, sessionId: string, title: string): string {
  const normalizedTitle = normalizeTitle(title);
  let found = false;
  const lines = text.split(/\r?\n/);
  const nextLines = lines.map((line) => {
    if (!line.trim()) {
      return line;
    }

    const parsed = JSON.parse(line) as Record<string, unknown>;
    if (parsed.id === sessionId) {
      parsed.thread_name = normalizedTitle;
      found = true;
      return JSON.stringify(parsed);
    }

    return line;
  });

  if (!found) {
    throw new Error(`Codex session not found in session_index.jsonl: ${sessionId}`);
  }

  return nextLines.join('\n').replace(/\n*$/, '\n');
}

export async function readCodexSessionIndex(codexHome: string): Promise<CodexSessionIndexEntry[]> {
  const text = await fs.readFile(getSessionIndexPath(codexHome), 'utf8');
  return parseSessionIndexJsonl(text);
}

export async function renameCodexSessionInIndex(codexHome: string, sessionId: string, title: string): Promise<void> {
  const indexPath = getSessionIndexPath(codexHome);
  const original = await fs.readFile(indexPath, 'utf8');
  const next = renameSessionIndexJsonl(original, sessionId, title);

  const backupPath = `${indexPath}.bak.${backupTimestamp()}`;
  await fs.copyFile(indexPath, backupPath);
  await fs.writeFile(indexPath, next, 'utf8');
}

function expandHome(value: string): string {
  if (value === '~') {
    return os.homedir();
  }

  if (value.startsWith('~/')) {
    return path.join(os.homedir(), value.slice(2));
  }

  return value;
}

function backupTimestamp(): string {
  return new Date().toISOString().replace(/[:.]/g, '-');
}
