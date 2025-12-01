import * as vscode from "vscode";
import { TabGroup } from "../models/tabGroup";
import { Tab } from "../models/tab";
import path from "path";

export class TabService {
    static addTabToGroup(groups: TabGroup[], label: string, uri: vscode.Uri): boolean {
        let success = false;
        groups.map((group) => {
            if (group.label !== label) {
                return group;
            }

            const exists = group.tabs.some((t) => t.fileUri === uri.fsPath);

            if (!exists) {
                const relative = vscode.workspace.asRelativePath(uri);
                group.tabs = [
                    ...group.tabs,
                    {
                        fileName: path.basename(uri.fsPath),
                        filePath: relative,
                        fileUri: uri.toString(),
                    },
                ];
            }
            success = true;
            return group;
        });
        return success;
    }

    static getTabsinGroup(groups: TabGroup[], groupId: string): Tab[] {
        const group = groups.find((g) => g.id === groupId);
        if (group) {
            return group.tabs;
        } else {
            return [];
        }
    }

    static removeTab(groups: TabGroup[], groupId: string, uri: vscode.Uri) {
        const group = groups.find((g) => g.id === groupId);
        if (group) {
            group.tabs = group.tabs.filter((t) => t.fileUri !== uri.toString());
        }
    }
}
