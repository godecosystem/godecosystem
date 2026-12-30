<script lang="ts">
	import { Tabs as TabsPrimitive } from 'bits-ui';

	import { cn } from '..';
	import './tabs.css';

	let {
		ref = $bindable(null),
		class: className,
		...restProps
	}: TabsPrimitive.TriggerProps = $props();
</script>

<TabsPrimitive.Trigger
	bind:ref
	data-slot="tabs-trigger"
	class={cn(
		'text-muted-foreground hover:text-foreground data-[state=active]:text-foreground border border-transparent',
		'data-[state=active]:bg-card data-[state=active]:border-border data-[state=active]:shadow-sm',
		'supports-[(anchor-name:--active-tab)_and_(position-anchor:--active-tab)]:[[data-slot=tabs-list]:has(>[data-slot=tabs-list-indicator])>&]:data-[state=active]:bg-transparent',
		'supports-[(anchor-name:--active-tab)_and_(position-anchor:--active-tab)]:[[data-slot=tabs-list]:has(>[data-slot=tabs-list-indicator])>&]:data-[state=active]:shadow-none',
		'supports-[(anchor-name:--active-tab)_and_(position-anchor:--active-tab)]:[[data-slot=tabs-list]:has(>[data-slot=tabs-list-indicator])>&]:data-[state=active]:border-transparent',
		'relative inline-flex items-center justify-center gap-2 rounded-md px-2 py-1 text-sm font-medium whitespace-nowrap transition-[color,box-shadow] disabled:pointer-events-none',
		'[&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0',
		className
	)}
	{...restProps}
/>
