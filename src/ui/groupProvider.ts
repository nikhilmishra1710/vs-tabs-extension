import * as vscode from "vscode";
import { TabGroup } from "../models/tabGroup";
import { StateService } from "../services/stateService";
import { TabService } from "../services/tabService";

export class TabGroupTreeItem extends vscode.TreeItem {
    constructor(public readonly label: string, public readonly group_id: string, public readonly collapsibleState: vscode.TreeItemCollapsibleState, public readonly contextValue: string) {
        super(label, collapsibleState);
        this.tooltip = `${this.label}-${this.group_id}`;
        this.description = this.group_id;
        this.contextValue = contextValue;
    }
}

export class TabGroupViewProvider implements vscode.TreeDataProvider<TabGroupTreeItem> {
    constructor() {
        console.log("Starting treeview");
    }

    private _onDidChangeTreeData: vscode.EventEmitter<TabGroupTreeItem | undefined | null | void> = new vscode.EventEmitter<TabGroupTreeItem | undefined | null | void>();
    readonly onDidChangeTreeData: vscode.Event<TabGroupTreeItem | undefined | null | void> = this._onDidChangeTreeData.event;

    refresh(): void {
        this._onDidChangeTreeData.fire();
    }

    getTreeItem(element: TabGroupTreeItem): vscode.TreeItem {
        return element;
    }

    getChildren(groupElement?: TabGroupTreeItem): Thenable<TabGroupTreeItem[]> {
        console.log(groupElement);
        if (!groupElement) {
            const groups: TabGroup[] = StateService.getGroups();
            console.log("Loaded groups:", groups);

            if (!groups || groups.length === 0) {
                console.log("Some issue");
                vscode.window.showInformationMessage("No groups found in directory");
                return Promise.resolve([]);
            }

            const groupsData: TabGroupTreeItem[] = groups.map((g) => {
                if (g.tabs.length) {
                    return new TabGroupTreeItem(g.label, g.id, vscode.TreeItemCollapsibleState.Collapsed, "group");
                } else {
                    return new TabGroupTreeItem(g.label, g.id, vscode.TreeItemCollapsibleState.None, "group");
                }
            });
            console.log("Groups Data: ", groupsData.length);
            return Promise.resolve(groupsData);
        } else {
            const tabs: TabGroupTreeItem[] = TabService.getTabsinGroup(StateService.getGroups(), groupElement.group_id).map((t) => {
                console.log("Name:", t.fileName, "path:", t.filePath);
                return new TabGroupTreeItem(t.fileName, t.filePath, vscode.TreeItemCollapsibleState.None, "file");
            });
            return Promise.resolve(tabs);
        }
    }
}
