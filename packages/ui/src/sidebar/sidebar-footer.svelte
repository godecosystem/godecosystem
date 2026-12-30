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

	const footerProps = $derived({
		'data-slot': 'sidebar-footer',
		class: cn(styles.surface(), className),
		...restProps
	});
</script>

{#if child || children}
	<div class="pointer-events-none sticky bottom-0 z-10">
		<div class={cn(styles.fade(), 'bg-linear-to-t')}></div>
		{#if child}
			{@render child({ props: footerProps, children })}
		{:else}
			<div bind:this={ref} {...footerProps}>
				{@render children?.()}
			</div>
		{/if}
	</div>
{:else}
	<div class={cn(styles.fade(), 'pointer-events-none sticky bottom-0 z-10 bg-linear-to-t')}></div>
{/if}
