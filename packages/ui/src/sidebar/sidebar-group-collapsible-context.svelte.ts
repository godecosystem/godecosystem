import { getContext, setContext } from 'svelte';

export type SidebarProps = {
	getIsCollapsible: () => boolean;
};

export class SidebarGroupCollapsible {
	readonly #getIsCollapsible: SidebarProps['getIsCollapsible'];

	constructor(props: SidebarProps) {
		this.#getIsCollapsible = props.getIsCollapsible;
	}

	get isCollapsible(): boolean {
		return this.#getIsCollapsible();
	}
}

const key = Symbol('sidebar-group');

export function getSidebarGroup(): SidebarGroupCollapsible | undefined {
	return getContext<SidebarGroupCollapsible | undefined>(key);
}

export function setSidebarGroup(props: SidebarProps) {
	return setContext(key, new SidebarGroupCollapsible(props));
}
