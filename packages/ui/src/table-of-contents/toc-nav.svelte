<script lang="ts">
	import type { ClassValue } from 'clsx';
	import type { Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';

	import { cn } from '..';

	type Props = {
		class?: ClassValue;
		children?: Snippet;
	} & HTMLAttributes<HTMLElement>;

	let { class: className, children, ...restProps }: Props = $props();
</script>

<nav
	aria-label="Table of contents"
	class={cn('flex flex-col gap-4', className)}
	data-slot="toc-nav"
	{...restProps}
>
	{@render children?.()}
</nav>
