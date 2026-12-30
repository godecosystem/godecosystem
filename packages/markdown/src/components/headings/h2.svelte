<script lang="ts">
	import { cn } from '@repo/ui';

	import Heading from './heading.svelte';
	import type { HeadingProps } from './types.js';
	let { children, class: className, ...restProps }: HeadingProps = $props();
</script>

<Heading {...restProps} element="h2" class={cn('mt-10 mb-4 text-2xl sm:text-3xl', className)}>
	{@render children?.()}
</Heading>
