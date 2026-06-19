export interface ProviderAdapter {
  readonly id: string;
  readonly label: string;
  readonly renameCommand?: string;
  readonly argumentMode: 'title' | 'object';
}

export interface RenamePayload {
  readonly providerId: string;
  readonly targetId: string;
  readonly title: string;
}

export function builtinProviders(): ProviderAdapter[] {
  return [
    { id: 'copilot', label: 'GitHub Copilot', argumentMode: 'title' },
    { id: 'codex', label: 'Codex', argumentMode: 'title' },
    { id: 'claude', label: 'Claude', argumentMode: 'title' },
    { id: 'manual', label: 'Manual / Other', argumentMode: 'title' }
  ];
}

export function mergeProviders(configured: ProviderAdapter[]): ProviderAdapter[] {
  const byId = new Map<string, ProviderAdapter>();

  for (const provider of builtinProviders()) {
    byId.set(provider.id, provider);
  }

  for (const provider of configured) {
    const id = provider.id.trim().toLowerCase();
    if (!id || !provider.label.trim()) {
      continue;
    }

    byId.set(id, {
      id,
      label: provider.label.trim(),
      renameCommand: provider.renameCommand?.trim() || undefined,
      argumentMode: provider.argumentMode === 'object' ? 'object' : 'title'
    });
  }

  return [...byId.values()].sort((left, right) => left.label.localeCompare(right.label));
}

export function buildRenameCommandArgument(adapter: ProviderAdapter, payload: RenamePayload): string | RenamePayload {
  if (adapter.argumentMode === 'object') {
    return payload;
  }

  return payload.title;
}
