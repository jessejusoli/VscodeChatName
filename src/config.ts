import * as vscode from 'vscode';
import { ProviderAdapter, mergeProviders } from './core/providerAdapter';
import { resolveCodexHome } from './codex/sessionIndex';

interface ProviderAdapterConfig {
  readonly id?: string;
  readonly label?: string;
  readonly renameCommand?: string;
  readonly argumentMode?: string;
}

export function loadProviderAdapters(): ProviderAdapter[] {
  const config = vscode.workspace.getConfiguration('chatNameManager');
  const raw = config.get<ProviderAdapterConfig[]>('providerCommands', []);

  return mergeProviders(
    raw.map((item) => ({
      id: item.id ?? '',
      label: item.label ?? '',
      renameCommand: item.renameCommand,
      argumentMode: item.argumentMode === 'object' ? 'object' : 'title'
    }))
  );
}

export function loadCodexHome(): string {
  const config = vscode.workspace.getConfiguration('chatNameManager');
  return resolveCodexHome(config.get<string>('codexHome', ''));
}

export function shouldWriteCodexSessionIndex(): boolean {
  const config = vscode.workspace.getConfiguration('chatNameManager');
  return config.get<boolean>('codex.writeSessionIndex', false);
}

export function shouldWriteCodexStateDb(): boolean {
  const config = vscode.workspace.getConfiguration('chatNameManager');
  return config.get<boolean>('codex.writeStateDb', true);
}
