export interface ChatAlias {
  readonly id: string;
  readonly providerId: string;
  readonly providerLabel: string;
  readonly targetId: string;
  readonly title: string;
  readonly description?: string;
  readonly createdAt: string;
  readonly updatedAt: string;
}

export interface ChatAliasInput {
  readonly providerId: string;
  readonly providerLabel: string;
  readonly targetId: string;
  readonly title: string;
  readonly description?: string;
}

export function normalizeProviderId(value: string): string {
  return normalizeToken(value, 'manual');
}

export function normalizeTargetId(value: string): string {
  return normalizeToken(value, 'active');
}

export function normalizeTitle(value: string): string {
  return value.trim().replace(/\s+/g, ' ');
}

export function normalizeDescription(value: string | undefined): string | undefined {
  const description = value?.trim().replace(/\s+/g, ' ');
  return description || undefined;
}

export function buildAliasId(providerId: string, targetId: string): string {
  return `${normalizeProviderId(providerId)}:${normalizeTargetId(targetId)}`;
}

export function toChatAlias(input: ChatAliasInput, now = new Date()): ChatAlias {
  const providerId = normalizeProviderId(input.providerId);
  const targetId = normalizeTargetId(input.targetId);
  const title = normalizeTitle(input.title);
  const timestamp = now.toISOString();

  return {
    id: buildAliasId(providerId, targetId),
    providerId,
    providerLabel: normalizeTitle(input.providerLabel) || providerId,
    targetId,
    title,
    description: normalizeDescription(input.description),
    createdAt: timestamp,
    updatedAt: timestamp
  };
}

export function updateChatAlias(alias: ChatAlias, input: Pick<ChatAliasInput, 'title' | 'description'>, now = new Date()): ChatAlias {
  return {
    ...alias,
    title: normalizeTitle(input.title),
    description: normalizeDescription(input.description),
    updatedAt: now.toISOString()
  };
}

function normalizeToken(value: string, fallback: string): string {
  const token = value.trim().toLowerCase().replace(/[^a-z0-9._-]+/g, '-').replace(/^-+|-+$/g, '');
  return token || fallback;
}
