# vs-tabs README

`vs-tabs` is a Visual Studio Code extension that allows you to organize your open files into **custom tab groups**.  
Create, manage, and quickly access groups of related files to improve your workflow.

## Features

- Create tab groups with custom names  
- Store and persist groups between sessions  
- Add/remove files from groups  
- Refresh groups dynamically  
- Lightweight storage and fast tree updates

(Images can be added later if needed.)

## Requirements

This extension has **no special requirements**.  
It runs on standard VS Code installations with no external dependencies.

## Extension Settings

This extension contributes the following settings:

* `vsTabs.autoRefresh`: Automatically refresh the tab groups view when groups are modified (default: `true`).

You can modify these in your VS Code `settings.json`.

## Known Issues

- Deleting a group may not instantly collapse/refresh in some rare cases  
- Future versions will add tab detection, auto-update, and rename support

## Release Notes

### 1.0.0
Initial release of **vs-tabs**  
- Create groups  
- Save groups  
- Refresh tree view  
- Added delete/cleanup logic  

---

Note: This is an early version of vs-tabs, and I plan to expand and refine it with future updates.

**Enjoy using vs-tabs!**
