import * as vscode from 'vscode';
import { readCodexSessionIndex, renameCodexSessionInIndex } from './codex/sessionIndex';
import { renameCodexThreadInStateDb } from './codex/stateDb';
import { ChatAlias, normalizeDescription } from './core/chatAlias';
import { NameStore } from './core/nameStore';
import { ProviderAdapter, RenamePayload, buildRenameCommandArgument } from './core/providerAdapter';
import { loadCodexHome, loadProviderAdapters, shouldWriteCodexSessionIndex, shouldWriteCodexStateDb } from './config';
import { AliasTreeItem, AliasTreeProvider } from './ui/aliasTree';

export function activate(context: vscode.ExtensionContext): void {
  const store = new NameStore(context.globalState);
  const treeProvider = new AliasTreeProvider(store);

  context.subscriptions.push(
    vscode.window.registerTreeDataProvider('chatNameManager.aliases', treeProvider),
    vscode.commands.registerCommand('chatNameManager.renameChat', async (item?: AliasTreeItem) => {
      await renameChat(store, treeProvider, item);
    }),
    vscode.commands.registerCommand('chatNameManager.renameCodexSession', async (item?: AliasTreeItem) => {
      await renameCodexSession(store, treeProvider, item);
    }),
    vscode.commands.registerCommand('chatNameManager.importCodexSessions', async () => {
      await importCodexSessions(store, treeProvider);
    }),
    vscode.commands.registerCommand('chatNameManager.applyCodexAlias', async (item?: AliasTreeItem) => {
      await applyCodexAlias(store, item);
    }),
    vscode.commands.registerCommand('chatNameManager.registerChatAlias', async () => {
      await registerChatAlias(store, treeProvider);
    }),
    vscode.commands.registerCommand('chatNameManager.editChatDescription', async (item?: AliasTreeItem) => {
      await editChatDescription(store, treeProvider, item);
    }),
    vscode.commands.registerCommand('chatNameManager.copyChatTitle', async (item?: AliasTreeItem) => {
      await copyChatTitle(store, item);
    }),
    vscode.commands.registerCommand('chatNameManager.deleteChatAlias', async (item?: AliasTreeItem) => {
      await deleteChatAlias(store, treeProvider, item);
    })
  );
}

export function deactivate(): void {
  // No resources to dispose outside VS Code subscriptions.
}

async function importCodexSessions(store: NameStore, treeProvider: AliasTreeProvider): Promise<void> {
  const codexHome = loadCodexHome();
  const entries = await readCodexSessionsWithUi(codexHome);
  if (!entries) {
    return;
  }

  let created = 0;
  for (const entry of entries) {
    const existing = store.get('codex', entry.id);
    if (existing) {
      continue;
    }

    await store.upsert({
      providerId: 'codex',
      providerLabel: 'Codex',
      targetId: entry.id,
      title: entry.threadName,
      description: `Codex session ${entry.id}${entry.updatedAt ? ` updated ${entry.updatedAt}` : ''}`
    });
    created += 1;
  }

  treeProvider.refresh();
  vscode.window.showInformationMessage(`Imported ${created} Codex sessions from ${codexHome}.`);
}

async function renameCodexSession(store: NameStore, treeProvider: AliasTreeProvider, item?: AliasTreeItem): Promise<void> {
  const codexHome = loadCodexHome();
  const entries = await readCodexSessionsWithUi(codexHome);
  if (!entries) {
    return;
  }

  const selected = item?.alias.providerId === 'codex' ? entries.find((entry) => entry.id === item.alias.targetId) : undefined;
  const picked =
    selected ??
    (
      await vscode.window.showQuickPick(
        entries.map((entry) => {
          const alias = store.get('codex', entry.id);
          return {
            label: alias?.title ?? entry.threadName,
            description: entry.updatedAt,
            detail: entry.id,
            entry
          };
        }),
        {
          title: 'Select Codex Session'
        }
      )
    )?.entry;

  if (!picked) {
    return;
  }

  const currentAlias = store.get('codex', picked.id);
  const title = await vscode.window.showInputBox({
    title: 'Rename Codex Session',
    prompt: 'New title for this Codex session',
    value: currentAlias?.title ?? picked.threadName,
    validateInput: validateTitle
  });
  if (!title) {
    return;
  }

  const description = await askDescription(currentAlias?.description);
  const alias = await store.upsert({
    providerId: 'codex',
    providerLabel: 'Codex',
    targetId: picked.id,
    title,
    description: description ?? currentAlias?.description ?? `Codex session ${picked.id}`
  });

  treeProvider.refresh();

  if (shouldWriteCodexSessionIndex()) {
    await writeCodexStorageWithUi(codexHome, picked.id, alias.title);
    return;
  }

  const choice = await vscode.window.showInformationMessage(
    'Local alias saved. Also update Codex storage so Codex shows this title in its own session list?',
    'Write with backup',
    'Local only'
  );

  if (choice === 'Write with backup') {
    await writeCodexStorageWithUi(codexHome, picked.id, alias.title);
    return;
  }

  vscode.window.showInformationMessage(`Codex alias saved locally: ${alias.title}`);
}

async function applyCodexAlias(store: NameStore, item?: AliasTreeItem): Promise<void> {
  const alias = item?.alias ?? (await pickAlias(store));
  if (!alias) {
    return;
  }

  if (alias.providerId !== 'codex') {
    vscode.window.showWarningMessage(`Alias "${alias.title}" is not a Codex session.`);
    return;
  }

  await writeCodexStorageWithUi(loadCodexHome(), alias.targetId, alias.title);
}

async function renameChat(store: NameStore, treeProvider: AliasTreeProvider, item?: AliasTreeItem): Promise<void> {
  const adapter = await pickProvider();
  if (!adapter) {
    return;
  }

  const targetId = item?.alias.targetId ?? (await askTargetId(adapter));
  if (!targetId) {
    return;
  }

  const current = store.get(adapter.id, targetId);
  const title = await vscode.window.showInputBox({
    title: 'Rename AI Chat',
    prompt: 'Human-readable chat title',
    value: item?.alias.title ?? current?.title,
    validateInput: validateTitle
  });
  if (!title) {
    return;
  }

  const description = await askDescription(item?.alias.description ?? current?.description);

  const alias = await store.upsert({
    providerId: adapter.id,
    providerLabel: adapter.label,
    targetId,
    title,
    description
  });

  const providerResult = await tryProviderRename(adapter, {
    providerId: adapter.id,
    targetId,
    title: alias.title
  });

  treeProvider.refresh();

  if (providerResult === 'renamed') {
    vscode.window.showInformationMessage(`Chat renamed: ${alias.title}`);
    return;
  }

  vscode.window.showInformationMessage(`Alias saved: ${alias.title}`);
}

async function registerChatAlias(store: NameStore, treeProvider: AliasTreeProvider): Promise<void> {
  const adapter = await pickProvider();
  if (!adapter) {
    return;
  }

  const targetId = await askTargetId(adapter);
  if (!targetId) {
    return;
  }

  const title = await vscode.window.showInputBox({
    title: 'Register Chat Alias',
    prompt: 'Name to store for this chat/session',
    validateInput: validateTitle
  });
  if (!title) {
    return;
  }

  const description = await askDescription();

  const alias = await store.upsert({
    providerId: adapter.id,
    providerLabel: adapter.label,
    targetId,
    title,
    description
  });

  treeProvider.refresh();
  vscode.window.showInformationMessage(`Alias saved: ${alias.title}`);
}

async function editChatDescription(store: NameStore, treeProvider: AliasTreeProvider, item?: AliasTreeItem): Promise<void> {
  const alias = item?.alias ?? (await pickAlias(store));
  if (!alias) {
    return;
  }

  const description = await askDescription(alias.description);
  if (normalizeDescription(description) === normalizeDescription(alias.description)) {
    return;
  }

  await store.upsert({
    providerId: alias.providerId,
    providerLabel: alias.providerLabel,
    targetId: alias.targetId,
    title: alias.title,
    description
  });

  treeProvider.refresh();
  vscode.window.showInformationMessage(`Description updated: ${alias.title}`);
}

async function copyChatTitle(store: NameStore, item?: AliasTreeItem): Promise<void> {
  const alias = item?.alias ?? (await pickAlias(store));
  if (!alias) {
    return;
  }

  await vscode.env.clipboard.writeText(alias.title);
  vscode.window.showInformationMessage(`Copied: ${alias.title}`);
}

async function deleteChatAlias(store: NameStore, treeProvider: AliasTreeProvider, item?: AliasTreeItem): Promise<void> {
  const alias = item?.alias ?? (await pickAlias(store));
  if (!alias) {
    return;
  }

  const answer = await vscode.window.showWarningMessage(`Delete alias "${alias.title}"?`, { modal: true }, 'Delete');
  if (answer !== 'Delete') {
    return;
  }

  await store.delete(alias.id);
  treeProvider.refresh();
}

async function pickProvider(): Promise<ProviderAdapter | undefined> {
  const adapters = loadProviderAdapters();
  const picked = await vscode.window.showQuickPick(
    adapters.map((adapter) => ({
      label: adapter.label,
      description: adapter.renameCommand ? adapter.renameCommand : 'local alias only',
      adapter
    })),
    {
      title: 'Select AI chat provider',
      placeHolder: 'Copilot, Codex, Claude, or another configured provider'
    }
  );

  return picked?.adapter;
}

async function askTargetId(adapter: ProviderAdapter): Promise<string | undefined> {
  const targetId = await vscode.window.showInputBox({
    title: 'Chat Target',
    prompt: `Stable id for this ${adapter.label} chat. Use "active" when the provider has no visible session id.`,
    value: 'active',
    validateInput(value) {
      return value.trim() ? undefined : 'Target id is required.';
    }
  });

  return targetId?.trim();
}

async function askDescription(current?: string): Promise<string | undefined> {
  const description = await vscode.window.showInputBox({
    title: 'Chat Description',
    prompt: 'Optional note shown when hovering the alias. Leave empty to clear.',
    value: current,
    validateInput(value) {
      return value.length <= 500 ? undefined : 'Description must have 500 characters or fewer.';
    }
  });

  return description === undefined ? current : description;
}

async function readCodexSessionsWithUi(codexHome: string) {
  try {
    const entries = await readCodexSessionIndex(codexHome);
    if (entries.length === 0) {
      vscode.window.showInformationMessage(`No Codex sessions found in ${codexHome}.`);
      return undefined;
    }

    return entries.slice().sort((left, right) => right.updatedAt.localeCompare(left.updatedAt));
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    vscode.window.showErrorMessage(`Unable to read Codex session index: ${message}`);
    return undefined;
  }
}

async function writeCodexStorageWithUi(codexHome: string, sessionId: string, title: string): Promise<void> {
  const updated: string[] = [];
  const failures: string[] = [];

  try {
    await renameCodexSessionInIndex(codexHome, sessionId, title);
    updated.push('session_index.jsonl');
  } catch (error) {
    failures.push(`session_index.jsonl: ${formatError(error)}`);
  }

  if (shouldWriteCodexStateDb()) {
    try {
      const result = await renameCodexThreadInStateDb(codexHome, sessionId, title);
      if (result) {
        updated.push('state_5.sqlite');
      }
    } catch (error) {
      failures.push(`state_5.sqlite: ${formatError(error)}`);
    }
  }

  if (failures.length > 0) {
    vscode.window.showWarningMessage(`Codex storage partially updated. ${failures.join(' ')}`);
    return;
  }

  const targets = updated.length > 0 ? updated.join(', ') : 'local alias only';
  vscode.window.showInformationMessage(`Codex storage updated (${targets}): ${title}. Reload VS Code/Codex if the list does not refresh.`);
}

async function pickAlias(store: NameStore): Promise<ChatAlias | undefined> {
  const aliases = store.list();
  if (aliases.length === 0) {
    vscode.window.showInformationMessage('No chat aliases registered yet.');
    return undefined;
  }

  const picked = await vscode.window.showQuickPick(
    aliases.map((alias) => ({
      label: alias.title,
      description: alias.providerLabel,
      detail: alias.targetId,
      alias
    })),
    {
      title: 'Select Chat Alias'
    }
  );

  return picked?.alias;
}

function formatError(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

async function tryProviderRename(adapter: ProviderAdapter, payload: RenamePayload): Promise<'renamed' | 'alias-only'> {
  if (!adapter.renameCommand) {
    return 'alias-only';
  }

  try {
    const commands = await vscode.commands.getCommands(true);
    if (!commands.includes(adapter.renameCommand)) {
      vscode.window.showWarningMessage(`Provider command not found: ${adapter.renameCommand}. Alias was saved locally.`);
      return 'alias-only';
    }

    await vscode.commands.executeCommand(adapter.renameCommand, buildRenameCommandArgument(adapter, payload));
    return 'renamed';
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    vscode.window.showWarningMessage(`Provider rename failed: ${message}. Alias was saved locally.`);
    return 'alias-only';
  }
}

function validateTitle(value: string): string | undefined {
  const title = value.trim();
  if (!title) {
    return 'Title is required.';
  }

  if (title.length > 120) {
    return 'Title must have 120 characters or fewer.';
  }

  return undefined;
}
