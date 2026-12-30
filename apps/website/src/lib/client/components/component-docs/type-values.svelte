<script lang="ts">
	import InfoIcon from '@lucide/svelte/icons/info';
	import { Button } from '@repo/ui/button';
	import * as Tooltip from '@repo/ui/tooltip';

	type Props = {
		typeName: string;
		values: readonly string[];
	};

	let { typeName, values }: Props = $props();

	let open = $state(false);
	let formattedValues = $derived(values.map((value) => `'${value}'`).join(', '));
</script>

<Tooltip.Root bind:open disableCloseOnTriggerClick>
	<Tooltip.Trigger aria-label="{typeName} values" class="noscript:hidden">
		{#snippet child({ props })}
			<Button {...props} variant="ghost" size="icon-sm" onclick={() => (open = !open)}>
				<InfoIcon aria-hidden="true" />
			</Button>
		{/snippet}
	</Tooltip.Trigger>
	<Tooltip.Content role="tooltip">{formattedValues}</Tooltip.Content>
</Tooltip.Root>
<noscript> ({formattedValues})</noscript>
