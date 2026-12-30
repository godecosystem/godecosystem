import type { VirtualizerOptions } from '@tanstack/svelte-virtual';

type AxisVirtualizationOptions<TItemElement extends Element> = Pick<
	VirtualizerOptions<HTMLDivElement, TItemElement>,
	'estimateSize'
> &
	Partial<Pick<VirtualizerOptions<HTMLDivElement, TItemElement>, 'overscan'>>;

export type DataTableVirtualization = {
	rows?: AxisVirtualizationOptions<HTMLTableRowElement> &
		Partial<Pick<VirtualizerOptions<HTMLDivElement, HTMLTableRowElement>, 'measureElement'>>;
	columns?: AxisVirtualizationOptions<HTMLTableCellElement>;
};
