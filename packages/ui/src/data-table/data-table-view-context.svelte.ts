import { createContext } from 'svelte';

import type { DataTableVirtualization } from './data-table-virtualization';

export type DataTableViewContext = {
	readonly virtualization?: DataTableVirtualization;
	readonly scrollElement: HTMLDivElement | null;
};

export const [getDataTableViewContext, setDataTableViewContext] =
	createContext<DataTableViewContext>();
