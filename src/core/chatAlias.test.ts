import { describe, expect, it } from 'vitest';
import { buildAliasId, normalizeDescription, normalizeTargetId, normalizeTitle, toChatAlias, updateChatAlias } from './chatAlias';

describe('chat alias normalization', () => {
  it('normalizes provider and target ids into stable ids', () => {
    expect(buildAliasId('GitHub Copilot', ' Chat 42 ')).toBe('github-copilot:chat-42');
    expect(normalizeTargetId('')).toBe('active');
  });

  it('collapses title whitespace', () => {
    expect(normalizeTitle('  fix   auth   bug  ')).toBe('fix auth bug');
  });

  it('normalizes optional descriptions', () => {
    expect(normalizeDescription('  auth   investigation notes  ')).toBe('auth investigation notes');
    expect(normalizeDescription('   ')).toBeUndefined();
    expect(normalizeDescription(undefined)).toBeUndefined();
  });

  it('creates and updates aliases without changing the id', () => {
    const created = toChatAlias(
      {
        providerId: 'Copilot',
        providerLabel: 'GitHub Copilot',
        targetId: 'session',
        title: 'old',
        description: 'initial note'
      },
      new Date('2026-01-01T00:00:00Z')
    );

    const updated = updateChatAlias(created, { title: 'new', description: 'updated note' }, new Date('2026-01-02T00:00:00Z'));

    expect(updated.id).toBe(created.id);
    expect(updated.title).toBe('new');
    expect(updated.description).toBe('updated note');
    expect(updated.createdAt).toBe('2026-01-01T00:00:00.000Z');
    expect(updated.updatedAt).toBe('2026-01-02T00:00:00.000Z');
  });
});
