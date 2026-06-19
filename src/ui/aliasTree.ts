import * as vscode from 'vscode';
import { ChatAlias } from '../core/chatAlias';
import { NameStore } from '../core/nameStore';

export class AliasTreeProvider implements vscode.TreeDataProvider<AliasTreeItem> {
  private readonly didChangeTreeData = new vscode.EventEmitter<AliasTreeItem | undefined | void>();

  public readonly onDidChangeTreeData = this.didChangeTreeData.event;

  public constructor(private readonly store: NameStore) {}

  public refresh(): void {
    this.didChangeTreeData.fire();
  }

  public getTreeItem(element: AliasTreeItem): vscode.TreeItem {
    return element;
  }

  public getChildren(): AliasTreeItem[] {
    return this.store.list().map((alias) => new AliasTreeItem(alias));
  }
}

export class AliasTreeItem extends vscode.TreeItem {
  public readonly contextValue = 'chatAlias';

  public constructor(public readonly alias: ChatAlias) {
    super(alias.title, vscode.TreeItemCollapsibleState.None);
    this.id = alias.id;
    this.description = alias.providerLabel;
    this.tooltip = [
      alias.description ?? alias.title,
      '',
      `Title: ${alias.title}`,
      `Provider: ${alias.providerLabel}`,
      `Target: ${alias.targetId}`,
      `Updated: ${alias.updatedAt}`
    ].join('\n');
    this.iconPath = new vscode.ThemeIcon('comment-discussion');
    this.command = {
      command: 'chatNameManager.copyChatTitle',
      title: 'Copy Chat Title',
      arguments: [this]
    };
  }
}
