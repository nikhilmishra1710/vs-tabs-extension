import * as vscode from "vscode";
import { TabGroup } from "../models/tabGroup";
import { StateService } from "../services/stateService";
import path from "path";

export class TabGroupTreeItem extends vscode.TreeItem {
    constructor(public readonly label: string, private group_id: string, public readonly collapsibleState: vscode.TreeItemCollapsibleState) {
        super(label, collapsibleState);
        this.tooltip = `${this.label}-${this.group_id}`;
        this.description = this.group_id;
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

            const groupsData: TabGroupTreeItem[] = groups.map((g) => new TabGroupTreeItem(g.label, g.id, vscode.TreeItemCollapsibleState.Collapsed));
            console.log("Groups Data: ", groupsData.length);
            return Promise.resolve(groupsData);
        } else {
            return Promise.resolve([new TabGroupTreeItem("1", "no-id", vscode.TreeItemCollapsibleState.None)]);
        }
    }
}
