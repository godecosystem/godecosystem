import type { TableFeatures } from '@tanstack/svelte-table';

type DataTable = {
	options: {
		features?: TableFeatures;
	};
};

type DataTableSource = DataTable | (() => DataTable);

const reported = new Map<DataTable, Set<string>>();

export function hasTableFeature(
	tableSource: DataTableSource,
	feature: keyof TableFeatures,
	component: string
): boolean {
	const table = typeof tableSource === 'function' ? tableSource() : tableSource;
	const enabled = feature in (table.options.features ?? {});
	if (enabled) return true;

	let tableReports = reported.get(table);
	if (!tableReports) {
		tableReports = new Set();
		reported.set(table, tableReports);
	}

	if (!tableReports.has(`${component}:${feature}`)) {
		console.error(
			`[DataTable.${component}] requires TanStack's ${feature}. Register it in tableFeatures().`
		);
		tableReports.add(`${component}:${feature}`);
	}

	return false;
}
