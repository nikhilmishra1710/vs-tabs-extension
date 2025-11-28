import * as vscode from "vscode";
import { GroupController } from "./controller/groupController";
import { TabGroupViewProvider } from "./ui/groupProvider";

export function activate(context: vscode.ExtensionContext) {
    const provider = new TabGroupViewProvider();
    vscode.window.registerTreeDataProvider("tabGroups", provider);

    vscode.commands.registerCommand("tabGroups.createGroup", async () => {
        const label = await vscode.window.showInputBox({ prompt: "Group name?" });
        if (!label) {
            return;
        }
        GroupController.createGroup(label, "#ffcc00");
        provider.refresh();
    });

    vscode.commands.registerCommand("tabGroups.refreshGroups", async () => {
        console.log("refreshing groups");
        provider.refresh();
    });
}

export function deactivate() {}
