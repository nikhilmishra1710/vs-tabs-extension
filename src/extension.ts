import * as vscode from "vscode";
import { GroupController } from "./controller/groupController";
import { TabGroupTreeItem, TabGroupViewProvider } from "./ui/groupProvider";
import { StateService } from "./services/stateService";
import path from "path";

export function activate(context: vscode.ExtensionContext) {
    console.log("Setting up extension", new Date().toISOString());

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

    vscode.commands.registerCommand("tabGroups.openFile", async (fileUri: string) => {
        console.log(fileUri);
        const uri = vscode.Uri.parse(fileUri); // convert to real Uri
        console.log(uri);
        const doc = await vscode.workspace.openTextDocument(uri);
        await vscode.window.showTextDocument(doc, { preview: false });
    });

    vscode.commands.registerCommand("tabGroups.closeGroup", async (selectedGroup: TabGroupTreeItem) => {
        const groups = StateService.getGroups();
        const group = groups.find((g) => g.id === selectedGroup.group_id);
        if (!group) {
            vscode.window.showErrorMessage("Invalid group selected");
            return;
        }
        console.log(groups, group);
        const tabs = vscode.window.tabGroups.all.flatMap((g) => g.tabs);

        for (const tab of tabs) {
            // tab.input is a TextDocument tab
            if (tab.input instanceof vscode.TabInputText) {
                const tabUri = tab.input.uri.toString();

                const match = group.tabs.find((t) => t.fileUri === tabUri);
                if (match) {
                    await vscode.window.tabGroups.close(tab);
                }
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

    vscode.commands.registerCommand("tabGroups.showTab", async (selectedGroup: TabGroupTreeItem) => {
        if (selectedGroup) {
            const groups = StateService.getGroups();
            const group = groups.find((g) => g.id === selectedGroup.group_id);
            if (!group) {
                return;
            }
            const tabs = group.tabs;
            for (const tab of group.tabs) {
                try {
                    const uri = vscode.Uri.parse(tab.fileUri); // stored as string

                    // Open the file (or focus existing editor)
                    const doc = await vscode.workspace.openTextDocument(uri);
                    await vscode.window.showTextDocument(doc, { preview: false });
                } catch (e) {
                    console.error("Error opening file:", tab.fileUri, e);

                    vscode.window.showWarningMessage(`Cannot open: ${tab.fileName}. The file may have been moved or deleted.`, "Remove from Group").then((choice) => {
                        if (choice === "Remove from Group") {
                            console.log("TODO");
                        }
                    });
                }
            }
        } else {
            vscode.window.showErrorMessage("No group selected!");
        }
    });

    vscode.commands.registerCommand("tabGroups.deleteGroup", async (selectedGroup: TabGroupTreeItem) => {
        console.log("In delete Command:", selectedGroup);
        if (selectedGroup) {
            var groups = StateService.getGroups();
            console.log("Starting delete");
            groups = groups.filter((g) => g.id !== selectedGroup.group_id);
            console.log(groups);
            StateService.saveGroups(groups);
            vscode.window.showInformationMessage(`Group ${selectedGroup.label} deleted successfully`);

            provider.refresh();
        }
    });

    vscode.workspace.onDidDeleteFiles(async (event) => {
        handleDeleteEvent(event);
    });

    async function handleDeleteEvent(event: vscode.FileDeleteEvent) {
        const groups = StateService.getGroups();
        let changed = false;
        console.log(event);
        for (const deleted of event.files) {
            const uri = deleted.toString();

            for (const group of groups) {
                for (const tab of group.tabs) {
                    if (tab.fileUri === uri) {
                        tab.exists = false;
                        changed = true;
                    }
                }
            }
        }

        if (changed) {
            StateService.saveGroups(groups);
            vscode.commands.executeCommand("tabGroups.refreshGroups");
        }
    }
}

export function deactivate() {}
