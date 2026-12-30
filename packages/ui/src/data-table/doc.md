---
title: 'Data Table'
description: 'Display and manage tabular data.'
---

Import this component from `@repo/ui/data-table`. It requires the TanStack Table v9 APIs from `@tanstack/svelte-table` and the Svelte virtualizer from `@tanstack/svelte-virtual`; TanStack Table v8's API is not compatible.

## Usage

The TanStack Table provider creates and shares the table. Render its controls inside the provider.

```svelte
<script lang="ts">
	import * as DataTable from '@repo/ui/data-table';
	import { type ColumnDef, columnVisibilityFeature, tableFeatures } from '@tanstack/svelte-table';

	type Person = { name: string; email: string };
	const features = tableFeatures({ columnVisibilityFeature });
	const columns: ColumnDef<typeof features, Person>[] = [
		{ accessorKey: 'name', header: 'Name' },
		{ accessorKey: 'email', header: 'Email' }
	];
	let data = $state<Person[]>([{ name: 'Alex Morgan', email: 'alex@example.com' }]);
</script>

<DataTable.Provider {features} {columns} {data}>
	<DataTable.Table />
</DataTable.Provider>
```

## Features and Controls

Register features with `tableFeatures` from `@tanstack/svelte-table` before adding their controls:

| Control                                                                                                                     | Required features                                                                                                                             |
| --------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| `Search`                                                                                                                    | `globalFilteringFeature`, `columnFilteringFeature`, `filteredRowModel: createFilteredRowModel()`                                              |
| Header sorting                                                                                                              | `rowSortingFeature`, `sortedRowModel: createSortedRowModel()`                                                                                 |
| Header filtering                                                                                                            | `columnFilteringFeature`, `filteredRowModel: createFilteredRowModel()`                                                                        |
| Advanced header filtering                                                                                                   | Header filtering plus `columnFacetingFeature`, `facetedRowModel: createFacetedRowModel()`, `facetedUniqueValues: createFacetedUniqueValues()` |
| `ColumnVisibility`                                                                                                          | `columnVisibilityFeature`                                                                                                                     |
| `createSelectionColumn`, `SelectionCount`                                                                                   | `rowSelectionFeature`                                                                                                                         |
| `PaginationFirst`, `PaginationPrevious`, `PaginationNext`, `PaginationLast`, `PaginationPageCount`, `PaginationRowsPerPage` | `rowPaginationFeature`, `paginatedRowModel: createPaginatedRowModel()`                                                                        |

Register `filterFns: { includesString: filterFn_includesString }` for string filtering, as demonstrated in the stories. Wrap tooltip-based controls in `TooltipProvider` from `@repo/ui/tooltip` unless the application already provides one.

Global search highlights matching text in default string cells. Non-string values
(including booleans, numbers, and blanks) retain their normal rendering, and custom
cell renderers are left unchanged. Set `enableGlobalFilter: false` on a column to
exclude it from global search and highlighting.
Custom cells with string accessor values (such as status badges) remain searchable
by default without highlighting their rendered content.

## Advanced Filtering

Filterable columns allow advanced filtering by default. Set `meta: { advancedFilter: false }` on a column to omit the advanced section and its switch. Columns start in quick-search mode, preserving the existing column filter behavior.

The distinct-values table uses row virtualization with a fixed 34px estimate. Its three columns remain fully rendered.

Register the faceting feature and factories alongside filtering:

```ts
const features = tableFeatures({
	columnFilteringFeature,
	filteredRowModel: createFilteredRowModel(),
	columnFacetingFeature,
	facetedRowModel: createFacetedRowModel(),
	facetedUniqueValues: createFacetedUniqueValues(),
	filterFns: { includesString: filterFn_includesString }
});
```

Import these utilities from `@tanstack/svelte-table`. The advanced section uses TanStack's unique-value counts: other column filters and global search affect the list, but the current column's filter and pagination do not. Counts describe loaded client-side data, not rows that have not been fetched. Missing faceting configuration produces a visible configuration message and console diagnostic.

Turn on **Advanced filtering** in the header menu to display a scrollable table of checkboxes, values, and counts. The list reuses the shared datatable and `createSelectionColumn()` with controlled row selection for draft filter values, consistent cell padding, a thin scrollbar, and flexible column widths that fit the dropdown. Sorting, filtering, pagination, and header menus are not enabled on the nested table. Search now narrows that list instead of filtering the main table. Each mode remembers its settings; switching modes applies only the active mode's filter.

- Checkbox changes are drafts until **Apply**. **Cancel**, Escape, or dismissing the menu discards them.
- Select-all affects the values matching the current list search and shows an indeterminate state for partial selection.
- While searching, Apply uses only checked search matches. **Add current selection to filter** unions those matches with the previously applied advanced selection.
- Apply is disabled if the resulting selection is empty. Selecting all available values without searching clears the column filter.
- The header's clear-filter action clears the remembered filters in both modes.

Advanced filters use exact underlying values, not display labels. Blank values display as `(Blanks)` but `null`, `undefined`, and empty strings remain distinct. Quick mode preserves the existing named, automatic, or custom filter function, including its normalization and auto-removal behavior. Auto filters still require their corresponding TanStack filter functions to be registered.

Applied advanced filters appear in TanStack's column filter state as `{ type: 'data-table-advanced-filter', values: [...] }`. Resetting filters through the table API is reflected when the header menu next opens. Custom headers must render `DataTable.HeaderCell` to provide the menu.

## API

### Provider

| Property       | Type                                                                            | Description                                                     | Default |
| -------------- | ------------------------------------------------------------------------------- | --------------------------------------------------------------- | ------- |
| `features`     | `TFeatures`                                                                     | TanStack features, column definitions, and reactive table data. | —       |
| `columns`      | `ColumnDef<TFeatures, TData>[]`                                                 | TanStack features, column definitions, and reactive table data. | —       |
| `data`         | `TData[]`                                                                       | TanStack features, column definitions, and reactive table data. | —       |
| `options`      | `ComponentProps<typeof import('@repo/ui/data-table').Provider>['options']`      | Optional TanStack options, context callback, and content.       | —       |
| `onContextSet` | `ComponentProps<typeof import('@repo/ui/data-table').Provider>['onContextSet']` | Optional TanStack options, context callback, and content.       | —       |
| `children`     | `Snippet`                                                                       | Optional TanStack options, context callback, and content.       | —       |

### Table

| Property         | Type                      | Description                                      | Default |
| ---------------- | ------------------------- | ------------------------------------------------ | ------- |
| `scrollClass`    | `ClassValue`              | Classes for the scroll container.                | —       |
| `virtualization` | `DataTableVirtualization` | Optional row and column virtualization settings. | —       |

### PaginationRowsPerPage

| Property | Type       | Description           | Default |
| -------- | ---------- | --------------------- | ------- |
| `sizes`  | `number[]` | Available page sizes. | —       |

`Table` accepts wrapper HTML attributes and `class`. Empty data renders "No results."; hiding every column renders a visibility hint. `Toolbar` and `Pagination` compose controls and accept HTML attributes and children. `PaginationRowsPerPage` also accepts shared Button props; its trigger defaults to the accessible name “Rows per page”.

`DownloadDropdown` accepts format keys such as `csv`, `json`, and `excel`, plus a filename. Column `meta.download` customizes exports. `DataTableInput` describes provider input, `DataTableVirtualization` describes row and column virtualizer options, and `AdvancedFilterValue` describes the applied advanced-filter state.

Components have `DataTable`-prefixed exports and short aliases such as `Provider`, `Table`, and `Search` for namespace imports. `createSelectionColumn` and `downloadFormats` are exported utilities.

Keep columns and feature definitions stable. Update data reactively with Svelte state. The package does not export a `createTable` helper; import TanStack utilities directly when needed.

## Virtualization

Virtualization uses `@tanstack/svelte-virtual`. It is opt-in and applies to body rows and/or body cells; headers and footers remain fully rendered. The table body uses grid/flex layout while either axis is virtualized to support positioned rows and consistent column sizing.

When neither axis is configured, the regular table body is rendered and no virtualizer instances are created. When only one axis is configured, the component creates only that axis's virtualizer.

```svelte
<DataTable.Table
	scrollClass="h-80"
	virtualization={{
		rows: { estimateSize: () => 40, overscan: 5 },
		columns: {
			estimateSize: (index) => columnWidths[index] ?? 150,
			overscan: 3
		}
	}}
/>
```

Either `rows` or `columns` can be configured independently. Each axis requires an `estimateSize` callback using TanStack Virtual's `(index) => number` signature and optionally accepts `overscan`; row options also accept TanStack Virtual's `measureElement` callback for custom dynamic-height measurement. Row virtualization measures rendered row heights by default where supported and skips that measurement in Firefox.

The virtualizers use the current TanStack row model and visible leaf columns, so table sorting, filtering, column visibility, and pagination remain in effect. With pagination enabled, row virtualization is scoped to the current page. Column estimates are indexed by current visible-column order; keep the estimate mapping in sync with any visibility or ordering changes. Column virtualization requires TanStack's `columnSizingFeature`; row virtualization uses TanStack column sizes when that feature is available and otherwise lays columns out flexibly.

## Stories

`data-table.stories.svelte` has **Interactive**, **Global Search With Mixed Values**, **Virtualized Columns**, **Virtualized Rows**, and **Virtualized Rows and Columns** examples under **UI/Data Table**. The virtualization examples each include pagination to show that row virtualization applies to the active page.
