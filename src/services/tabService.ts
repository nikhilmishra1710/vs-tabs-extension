import { TabGroup } from "../models/tabGroup";

export class TabService {
    static addTabToGroup(groups: TabGroup[], groupId: string, uri: string) {
        const group = groups.find(g => g.id === groupId);
        if (group && !group.tabs.includes(uri)) {
            group.tabs.push(uri);
        }
    }

    static removeTab(groups: TabGroup[], groupId: string, uri: string) {
        const group = groups.find(g => g.id === groupId);
        if (group) {
            group.tabs = group.tabs.filter(t => t !== uri);
        }
    }
}
