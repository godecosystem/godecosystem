<script lang="ts">
	import PropsTableRow from './props-table-row.svelte';
	import PropsTable from './props-table.svelte';
</script>

<PropsTable>
	<PropsTableRow property="disabled">
		{#snippet type()}<code>boolean</code>{/snippet}
		{#snippet description()}Prevents interaction.{/snippet}
		{#snippet defaultValue()}<code>false</code>{/snippet}
	</PropsTableRow>
	<PropsTableRow property="variant">
		{#snippet type()}<code>BadgeVariant</code>{/snippet}
		{#snippet typeDetails()}<code>BadgeVariant</code> (default, success){/snippet}
		{#snippet description()}Visual style preset.{/snippet}
		{#snippet defaultValue()}<code>default</code>{/snippet}
	</PropsTableRow>
</PropsTable>
