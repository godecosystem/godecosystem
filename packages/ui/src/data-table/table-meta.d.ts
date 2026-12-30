import type { CellData, RowData, TableFeatures } from '@tanstack/svelte-table';

import type { DownloadColumnOptions } from './download/download-data';

declare module '@tanstack/svelte-table' {
	/* eslint-disable @typescript-eslint/no-unused-vars */
	interface ColumnMeta<
		TFeatures extends TableFeatures,
		TData extends RowData,
		TValue extends CellData = CellData
	> {
		class?: string;
		advancedFilter?: boolean;
		download?: DownloadColumnOptions;
	}
	/* eslint-enable @typescript-eslint/no-unused-vars */
}
