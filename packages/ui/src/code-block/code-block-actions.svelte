<script lang="ts">
	import type { WithElementRef } from 'bits-ui';
	import type { HTMLAttributes } from 'svelte/elements';

	import { cn } from '..';

	let {
		ref = $bindable(null),
		class: className,
		style,
		children,
		...restProps
	}: WithElementRef<HTMLAttributes<HTMLDivElement>> = $props();

	let scrollbarWidth = $state(0);

	$effect(() => {
		scrollbarWidth = 0;
		const parent = ref?.parentElement;
		if (parent?.dataset.slot !== 'code-block') return;
		const content = parent.querySelector<HTMLElement>(
			':scope > [data-slot="code-block-content"]'
		);
		if (!content) return;

		const measure = () => {
			const styles = getComputedStyle(content);
			scrollbarWidth = Math.max(
				0,
				content.offsetWidth -
					content.clientWidth -
					parseFloat(styles.borderLeftWidth) -
					parseFloat(styles.borderRightWidth)
			);
		};
		measure();
		const observer = new ResizeObserver(measure);
		observer.observe(content);
		return () => observer.disconnect();
	});
</script>

<div
	bind:this={ref}
	data-slot="code-block-actions"
	style={`--code-block-scrollbar-width:${scrollbarWidth}px;${style ?? ''}`}
	class={cn(
		'flex items-center gap-2',
		'group-[&>]/code-block:bg-card/50 group-[&:focus-within>]/code-block:opacity-100 group-[&:hover>]/code-block:opacity-100 group-[&>]/code-block:absolute group-[&>]/code-block:top-0 group-[&>]/code-block:right-[var(--code-block-scrollbar-width,0px)] group-[&>]/code-block:z-1 group-[&>]/code-block:p-2 group-[&>]/code-block:opacity-0 group-[&>]/code-block:transition-opacity',
		className
	)}
	{...restProps}
>
	{@render children?.()}
</div>
