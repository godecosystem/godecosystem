export type * from './table-meta';
export type { DataTableVirtualization } from './data-table-virtualization';
export type { AdvancedFilterValue } from './advanced-filter';
export type { DataTableInput } from './data-table-context.svelte';

// The library no longer provides an app-specific `createTable` helper.
// Consumers should provide their own `createTable` (with desired
// features) and `createColumnHelper` from `@tanstack/svelte-table`.
export { default as DataTableProvider, default as Provider } from './data-table-provider.svelte';
export { default as DataTable, default as Table } from './data-table.svelte';

// toolbar
export { default as DataTableToolbar, default as Toolbar } from './toolbar/toolbar.svelte';

// download
export {
	default as DataTableDownloadDropdown,
	default as DownloadDropdown
} from './download/download-dropdown.svelte';
export { downloadFormats } from './download/download-data';
export type {
	DownloadColumnOptions,
	DownloadData,
	DownloadFormat,
	DownloadFormatKey,
	DownloadFormatRegistry,
	DownloadHeader,
	DownloadRow
} from './download/download-data';

// pagination
export {
	default as DataTablePagination,
	default as Pagination
} from './pagination/pagination.svelte';
export {
	default as DataTablePaginationFirst,
	default as PaginationFirst
} from './pagination/pagination-first.svelte';
export {
	default as DataTablePaginationPrevious,
	default as PaginationPrevious
} from './pagination/pagination-previous.svelte';
export {
	default as DataTablePaginationNext,
	default as PaginationNext
} from './pagination/pagination-next.svelte';
export {
	default as DataTablePaginationLast,
	default as PaginationLast
} from './pagination/pagination-last.svelte';
export {
	default as DataTablePaginationPageCount,
	default as PaginationPageCount
} from './pagination/pagination-page-count.svelte';
export {
	default as DataTablePaginationRowsPerPage,
	default as PaginationRowsPerPage
} from './pagination/pagination-rows-per-page.svelte';

// search
export { default as DataTableSearch, default as Search } from './search/search.svelte';

// visibility
export {
	default as DataTableColumnVisibility,
	default as ColumnVisibility
} from './column-visibility/column-visibility.svelte';

export { createSelectionColumn } from './selection/selection-column';
export {
	default as DataTableSelectionCount,
	default as SelectionCount
} from './selection/selection-count.svelte';

// header cell
export {
	default as DataTableHeaderCell,
	default as HeaderCell
} from './header-cell/header-cell.svelte';
