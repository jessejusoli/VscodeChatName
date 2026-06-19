import * as vscode from 'vscode';
import { ChatAlias, ChatAliasInput, buildAliasId, toChatAlias, updateChatAlias } from './chatAlias';

const STORE_KEY = 'chatNameManager.aliases.v1';

export class NameStore {
  public constructor(private readonly state: vscode.Memento) {}

  public list(): ChatAlias[] {
    return this.state.get<ChatAlias[]>(STORE_KEY, []).slice().sort(compareAliases);
  }

  public get(providerId: string, targetId: string): ChatAlias | undefined {
    const id = buildAliasId(providerId, targetId);
    return this.list().find((alias) => alias.id === id);
  }

  public async upsert(input: ChatAliasInput): Promise<ChatAlias> {
    const existing = this.get(input.providerId, input.targetId);
    const next = existing ? updateChatAlias(existing, input) : toChatAlias(input);
    const aliases = this.list().filter((alias) => alias.id !== next.id);

    aliases.push(next);
    await this.state.update(STORE_KEY, aliases.sort(compareAliases));
    return next;
  }

  public async delete(id: string): Promise<void> {
    await this.state.update(
      STORE_KEY,
      this.list().filter((alias) => alias.id !== id)
    );
  }
}

function compareAliases(left: ChatAlias, right: ChatAlias): number {
  return right.updatedAt.localeCompare(left.updatedAt) || left.title.localeCompare(right.title);
}
