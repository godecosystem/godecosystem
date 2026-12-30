<script lang="ts">
	import type { ComponentProps } from 'svelte';

	import { cn } from '..';
	import TabsIndicator from '../tabs/tabs-indicator.svelte';

	let {
		ref = $bindable(null),
		class: className,
		...restProps
	}: ComponentProps<typeof TabsIndicator> = $props();
</script>

<TabsIndicator
	bind:ref
	data-slot="code-group-indicator"
	class={cn('bg-background', className)}
	{...restProps}
/>
