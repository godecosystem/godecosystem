<script lang="ts">
	import { Tabs as TabsPrimitive } from 'bits-ui';

	import { cn } from '..';
	import { getSharedValueContext } from '../shared-value-context.svelte';
	import TabsRoot from '../tabs/tabs.svelte';

	let {
		ref = $bindable(null),
		value = $bindable(''),
		contextId,
		class: className,
		activationMode = 'automatic',
		...restProps
	}: TabsPrimitive.RootProps & { contextId?: string } = $props();

	const ctx = getSharedValueContext<string>(() => contextId);

	const resolvedValue = $derived(ctx ? ctx.value : value);

	function onValueChange(v: string) {
		value = v;
		if (ctx) ctx.value = v;
	}
</script>

<TabsRoot
	bind:ref
	value={resolvedValue}
	{onValueChange}
	{activationMode}
	data-slot="code-group"
	class={cn('bg-card flex flex-col gap-2 rounded-lg border p-2 shadow', className)}
	{...restProps}
/>
