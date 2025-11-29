import { Tab } from "./tab";

export interface TabGroup {
    id: string,
    label: string,
    color: string,
    tabs: Tab[],
    collapsed: boolean
}