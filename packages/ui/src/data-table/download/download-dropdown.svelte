<script lang="ts">
	import BracesIcon from '@lucide/svelte/icons/braces';
	import DownloadIcon from '@lucide/svelte/icons/download';
	import FileSpreadsheetIcon from '@lucide/svelte/icons/file-spreadsheet';
	import LoaderIcon from '@lucide/svelte/icons/loader-circle';
	import TablePropertiesIcon from '@lucide/svelte/icons/table-properties';
	import { SvelteMap } from 'svelte/reactivity';

	import { Button } from '../../button';
	import * as DropdownMenu from '../../dropdown-menu';
	import { Switch } from '../../switch';
	import { getDataTable } from '../data-table-context.svelte';
	import {
		buildDownloadFilename,
		type DownloadColumnOptions,
		type DownloadData,
		type DownloadFormatKey,
		downloadFormats
	} from './download-data';

	type Props = {
		formats?: readonly DownloadFormatKey[];
		filename?: string;
	};

	let { formats = ['excel', 'json', 'csv'], filename = 'table' }: Props = $props();

	const { table } = getDataTable();
	const pendingDownloads = new SvelteMap<DownloadFormatKey, string>();
	const formatIcons = {
		braces: BracesIcon,
		'file-spreadsheet': FileSpreadsheetIcon,
		'table-properties': TablePropertiesIcon
	};
	let filteredOnly = $state(true);

	const enabledFormats = $derived(formats.map((key) => [key, downloadFormats[key]] as const));
	const exportableColumns = $derived(
		table.getVisibleLeafColumns().filter((column) => {
			const options = (
				column.columnDef.meta as { download?: DownloadColumnOptions } | undefined
			)?.download;
			return column.accessorFn !== undefined && options?.exclude !== true;
		})
	);
	const isDownloadDisabled = $derived(
		enabledFormats.length === 0 || exportableColumns.length === 0
	);

	function getDownloadData(): DownloadData {
		const headers = exportableColumns.map((column) => {
			const options = (
				column.columnDef.meta as { download?: DownloadColumnOptions } | undefined
			)?.download;
			return {
				id: column.id,
				label: options?.label ?? column.id
			};
		});
		const rows = (
			filteredOnly ? table.getFilteredRowModel().rows : table.getCoreRowModel().rows
		).map((row) =>
			Object.fromEntries(headers.map((header) => [header.id, row.getValue(header.id)]))
		);

		return { headers, rows };
	}

	async function startDownload(key: DownloadFormatKey) {
		if (pendingDownloads.has(key)) return;

		const format = downloadFormats[key];
		const downloadFilename = buildDownloadFilename(filename, format.extension, filteredOnly);
		pendingDownloads.set(key, downloadFilename);

		try {
			const blob = await format.getBlob(getDownloadData());
			const url = URL.createObjectURL(blob);
			const anchor = document.createElement('a');
			anchor.href = url;
			anchor.download = downloadFilename;

			try {
				document.body.appendChild(anchor);
				anchor.click();
			} finally {
				anchor.remove();
				URL.revokeObjectURL(url);
			}
		} catch (error) {
			console.error(`Failed to download ${format.label}.`, error);
		} finally {
			pendingDownloads.delete(key);
		}
	}
</script>

<DropdownMenu.Root>
	<DropdownMenu.Trigger disabled={isDownloadDisabled}>
		{#snippet child({ props })}
			<Button variant="outline" {...props}>
				<DownloadIcon />
				Download{pendingDownloads.size > 0 ? `ing (${pendingDownloads.size})` : ''}
				{#if pendingDownloads.size > 0}
					<LoaderIcon class="animate-spin" />
				{/if}
			</Button>
		{/snippet}
	</DropdownMenu.Trigger>
	<DropdownMenu.Content align="end" class="min-w-56">
		<div class="flex items-center justify-between gap-4 px-2 py-1.5 text-sm font-medium">
			<span>Download filtered only</span>
			<Switch
				bind:checked={filteredOnly}
				aria-label="Download filtered only"
				data-dropdown-menu-item
			/>
		</div>
		<DropdownMenu.Separator />
		{#each enabledFormats as [key, format] (key)}
			{@const Icon = formatIcons[format.icon]}
			<DropdownMenu.Item
				disabled={pendingDownloads.has(key)}
				onclick={() => startDownload(key)}
			>
				{#if pendingDownloads.has(key)}
					<LoaderIcon class="animate-spin" />
				{:else}
					<Icon />
				{/if}
				{format.label}
			</DropdownMenu.Item>
		{/each}
	</DropdownMenu.Content>
</DropdownMenu.Root>
