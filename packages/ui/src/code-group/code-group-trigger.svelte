<script lang="ts">
	import { Tabs as TabsPrimitive } from 'bits-ui';

	import { cn } from '..';
	import TabsTrigger from '../tabs/tabs-trigger.svelte';

	let {
		ref = $bindable(null),
		class: className,
		...restProps
	}: TabsPrimitive.TriggerProps = $props();
</script>

<TabsTrigger
	bind:ref
	data-slot="code-group-trigger"
	class={cn(
		'data-[state=active]:bg-background',
		'supports-[(anchor-name:--active-tab)_and_(position-anchor:--active-tab)]:[[data-slot=code-group-list]:has(>[data-slot=code-group-indicator])>&]:data-[state=active]:bg-transparent',
		'supports-[(anchor-name:--active-tab)_and_(position-anchor:--active-tab)]:[[data-slot=code-group-list]:has(>[data-slot=code-group-indicator])>&]:data-[state=active]:shadow-none',
		'supports-[(anchor-name:--active-tab)_and_(position-anchor:--active-tab)]:[[data-slot=code-group-list]:has(>[data-slot=code-group-indicator])>&]:data-[state=active]:border-transparent',
		className
	)}
	{...restProps}
/>
