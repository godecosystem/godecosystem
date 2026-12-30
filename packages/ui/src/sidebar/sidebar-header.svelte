<script lang="ts">
	import type { WithElementRef } from 'bits-ui';
	import type { Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';

	import { cn } from '..';
	import { type SidebarSectionVariant, sidebarSectionVariants } from './sidebar-section-variants';

	type ChildProps = {
		props: HTMLAttributes<HTMLElement>;
		children?: Snippet;
	};

	type Props = WithElementRef<HTMLAttributes<HTMLElement>, HTMLDivElement> & {
		variant?: SidebarSectionVariant;
		child?: Snippet<[ChildProps]>;
	};

	let {
		ref = $bindable(null),
		class: className,
		children,
		child,
		variant = 'background',
		...restProps
	}: Props = $props();

	const styles = $derived(sidebarSectionVariants({ variant }));

	const headerProps = $derived({
		'data-slot': 'sidebar-header',
		class: cn(styles.surface(), className),
		...restProps
	});
</script>

{#if child || children}
	<div class="pointer-events-none sticky top-0 z-10">
		{#if child}
			{@render child({ props: headerProps, children })}
		{:else}
			<div bind:this={ref} {...headerProps}>
				{@render children?.()}
			</div>
		{/if}
		<div class={cn(styles.fade(), 'bg-linear-to-b')}></div>
	</div>
{:else}
	<div class={cn(styles.fade(), 'pointer-events-none sticky top-0 z-10 bg-linear-to-b')}></div>
{/if}
