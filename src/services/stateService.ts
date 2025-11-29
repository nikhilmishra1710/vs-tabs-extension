import * as vscode from "vscode";
import { TabGroup } from "../models/tabGroup";
import { TabService } from "./tabService";

export class StateService {
    private static TabGroupStateKey = "tabGroups";

    static getGroups(): TabGroup[] {
        return vscode.workspace.getConfiguration().get(this.TabGroupStateKey, []) as TabGroup[];
    }

    static addToGroup(label: string, fileUri: vscode.Uri): void {
        const allGroups: TabGroup[] = this.getGroups();
        if (TabService.addTabToGroup(allGroups, label, fileUri)) {
            vscode.window.showInformationMessage(`Success\n${fileUri} added to group: ${label}`);
            this.saveGroups(allGroups);
            console.log(allGroups);
        } else {
            vscode.window.showInformationMessage(`Unable to add file: ${fileUri}\nInvalid group name: ${label}`);
        }
    }

    static saveGroups(groups: TabGroup[]) {
        vscode.workspace.getConfiguration().update(this.TabGroupStateKey, groups, vscode.ConfigurationTarget.Workspace);
    }

    static getGroupArray(): vscode.QuickPickItem[] {
        const allGroups = this.getGroups();
        const groupArray = allGroups.map((group) => {
            return { label: `${group.label}`, description: `Files in group: ${group.tabs.length.toString()}` };
        });
        return groupArray;
    }
}
