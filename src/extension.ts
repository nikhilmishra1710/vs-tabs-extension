import * as vscode from "vscode";
import { GroupController } from "./controller/groupController";
import { TabGroupTreeItem, TabGroupViewProvider } from "./ui/groupProvider";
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

    vscode.commands.registerCommand("tabGroups.addFileToTab", async (clickedGroup?: TabGroupTreeItem) => {
        const editor = vscode.window.activeTextEditor;

        if (!editor) {
            vscode.window.showInformationMessage("No active editor!");
            return;
        }

        const fileUri = editor.document.uri;
        const fileName = path.basename(fileUri.fsPath);
        console.log("Current file URI:", fileUri.toString(), "path:", fileName);

        if (!clickedGroup) {
            const groups: vscode.QuickPickItem[] = StateService.getGroupArray();
            const choice = await vscode.window.showQuickPick(groups, {
                title: "Pick a group",
                placeHolder: "Select where to add the file",
            });

            console.log(choice);
            if (choice) {
                StateService.addToGroup(choice.label, fileUri);
            }
        } else {
            console.log("Group:", clickedGroup.label, "through tree view");
            StateService.addToGroup(clickedGroup.label, fileUri);
        }
        provider.refresh();
    });

    vscode.commands.registerCommand("tabGroups.refreshGroups", async () => {
        console.log("refreshing groups");
        provider.refresh();
    });

    vscode.commands.registerCommand("tabGroups.openFile", async (fileUri: vscode.Uri) => {
        await vscode.window.showTextDocument(fileUri);
    });

    vscode.commands.registerCommand("tabGroups.closeGroup", async (selectedGroup: TabGroupTreeItem) => {
        const groups = StateService.getGroups();
        const group = groups.find((g) => g.id === selectedGroup.group_id);
        if (!group) {
            vscode.window.showErrorMessage("Invalid group selected");
            return;
        }

        const openEditors = vscode.window.visibleTextEditors;

        for (const tab of group.tabs) {
            const match = openEditors.find((e) => e.document.uri.fsPath === tab.fileUri.fsPath);

            if (match) {
                await vscode.window.showTextDocument(match.document); // focus it
                await vscode.commands.executeCommand("workbench.action.closeActiveEditor");
            }
        }
        vscode.window.showInformationMessage(`Closed ${group.tabs.length} tabs in group "${selectedGroup.label}"`);
    });

    vscode.commands.registerCommand("tabGroups.removeFileInGroup", async (selectedFile?: TabGroupTreeItem) => {
        if (selectedFile) {
            const groups = StateService.getGroups();
            groups.map((group) => {
                if (group.id !== selectedFile.group_id) {
                    return group;
                }
                console.log("Before Group Tabs:", group.tabs.length);
                group.tabs = group.tabs.filter((g) => g.fileName !== selectedFile.label && g.filePath !== selectedFile.description);
                console.log("After Group Tabs:", group.tabs.length);

                return group;
            });
            StateService.saveGroups(groups);
        }
        provider.refresh();
    });
}

export function deactivate() {}
