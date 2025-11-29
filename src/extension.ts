import * as vscode from "vscode";
import { GroupController } from "./controller/groupController";
import { TabGroupViewProvider } from "./ui/groupProvider";
import { StateService } from "./services/stateService";
import path from "path";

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

    vscode.commands.registerCommand("tabGroups.addFileToTab", async () => {
        const editor = vscode.window.activeTextEditor;

        if (!editor) {
            vscode.window.showInformationMessage("No active editor!");
            return;
        }

        const fileUri = editor.document.uri;
        const fileName = path.basename(fileUri.fsPath);
        console.log("Current file URI:", fileUri.toString(), "path:", fileName);

        const groups: vscode.QuickPickItem[] = StateService.getGroupArray();
        const choice = await vscode.window.showQuickPick(
            groups,
            {
                title: "Pick a group",
                placeHolder: "Select where to add the file",
            }
        );

        console.log(choice);
        if(choice){
            StateService.addToGroup(choice.label, fileUri);
        }
        provider.refresh();
    });

    vscode.commands.registerCommand("tabGroups.refreshGroups", async () => {
        console.log("refreshing groups");
        provider.refresh();
    });
}

export function deactivate() {}
