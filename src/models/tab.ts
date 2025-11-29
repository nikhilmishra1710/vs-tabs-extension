import { Uri } from "vscode";

export interface Tab {
    fileName: string,
    filePath: string,
    fileUri: Uri
}