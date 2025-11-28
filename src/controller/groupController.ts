import { v4 as uuid } from 'uuid';
import { StateService } from "../services/stateService";
import { TabGroup } from "../models/tabGroup";

export class GroupController {
    static createGroup(label: string, color: string) {
        const groups = StateService.getGroups();

        const newGroup: TabGroup = {
            id: uuid(),
            label,
            color,
            collapsed: false,
            tabs: [],
        };

        groups.push(newGroup);
        StateService.saveGroups(groups);

        console.log("Group created", newGroup.id, newGroup.label);
    }

    static deleteGroup(id: string) {
        const groups = StateService.getGroups().filter((g) => g.id !== id);
        StateService.saveGroups(groups);
    }
}
