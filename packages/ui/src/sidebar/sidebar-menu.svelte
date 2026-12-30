<script lang="ts">
	import type { WithElementRef } from 'bits-ui';
	import type { Attachment } from 'svelte/attachments';
	import type { HTMLAttributes } from 'svelte/elements';

	import { cn } from '..';
	import { CollapsibleContent } from '../collapsible';
	import { getSidebarGroup } from './sidebar-group-collapsible-context.svelte';

	type Props = WithElementRef<HTMLAttributes<HTMLUListElement>> & {
		disableCollapsible?: boolean;
	};

	let {
		ref = $bindable(null),
		class: className,
		children,
		disableCollapsible = false,
		...restProps
	}: Props = $props();

	const sidebar = getSidebarGroup();
	const useCollapsibleContent = $derived(sidebar?.isCollapsible && !disableCollapsible);

	const mergedProps = $derived({
		class: cn(
			'flex w-full min-w-0 flex-col gap-px',
			useCollapsibleContent && 'pt-1',
			className
		),
		'data-slot': 'sidebar-menu',
		...restProps
	});

	const setRef: Attachment<HTMLUListElement> = (node) => {
		ref = node;

		return () => {
			if (ref === node) {
				ref = null;
			}
		};
	};
</script>

{#if useCollapsibleContent}
	<CollapsibleContent>
		<ul {...mergedProps} {@attach setRef}>
			{@render children?.()}
		</ul>
	</CollapsibleContent>
{:else}
	<ul {...mergedProps} {@attach setRef}>
		{@render children?.()}
	</ul>
{/if}
