<script lang="ts">
	import type { Snippet } from 'svelte';

	let { children }: { children: Snippet } = $props();
</script>

<div class="@container/props-table min-w-0">
	<table class="w-full table-fixed border-collapse text-left">
		<thead>
			<tr>
				<th
					scope="col"
					class="border-border text-muted-foreground border-b pr-2 pb-3 text-sm font-medium wrap-anywhere"
					>Property</th
				>
				<th
					scope="col"
					class="border-border text-muted-foreground hidden border-b pr-2 pb-3 text-sm font-medium wrap-anywhere @min-[40rem]/props-table:table-cell [@media(scripting:none)]:table-cell"
					>Type</th
				>
				<th
					scope="col"
					class="border-border text-muted-foreground hidden border-b pr-2 pb-3 text-sm font-medium wrap-anywhere @min-[40rem]/props-table:table-cell [@media(scripting:none)]:table-cell"
					>Description</th
				>
				<th
					scope="col"
					class="border-border text-muted-foreground hidden border-b pr-2 pb-3 text-sm font-medium wrap-anywhere @min-[40rem]/props-table:table-cell [@media(scripting:none)]:table-cell"
					>Default</th
				>
			</tr>
		</thead>
		<tbody>{@render children()}</tbody>
	</table>
</div>
