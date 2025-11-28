import * as vscode from 'vscode';
import { TabGroup } from '../models/tabGroup';

export class StateService {
    private static TabGroupStateKey = "tabGroups";

    static getGroups(): TabGroup[] {
        return vscode.workspace.getConfiguration().get(this.TabGroupStateKey, []) as TabGroup[];
    }

    static saveGroups(groups: TabGroup[]) {
        vscode.workspace.getConfiguration().update(this.TabGroupStateKey, groups, vscode.ConfigurationTarget.Workspace);
    }
}
