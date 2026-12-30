<script lang="ts" generics="TFeatures extends TableFeatures, TData extends RowData">
	import type { RowData, TableFeatures } from '@tanstack/svelte-table';
	import type { Snippet } from 'svelte';

	import { type DataTableInput, setDataTable } from './data-table-context.svelte';

	// Accept features/columns/data (as getters) from the consumer
	type Props = DataTableInput<TFeatures, TData> & {
		children?: Snippet;
		onContextSet?: (ctx: ReturnType<typeof setDataTable> | undefined) => void;
	};

	let { features, columns, data, options, onContextSet = () => {}, children }: Props = $props();

	const dataTable = setDataTable({
		features: () => features,
		columns: () => columns,
		data: () => data,
		options: () => options
	});

	$effect(() => {
		onContextSet(dataTable);
	});
</script>

{@render children?.()}
