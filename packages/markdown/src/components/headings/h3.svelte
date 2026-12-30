<script lang="ts">
	import { cn } from '@repo/ui';

	import Heading from './heading.svelte';
	import type { HeadingProps } from './types.js';
	let { children, class: className, ...restProps }: HeadingProps = $props();
</script>

<Heading {...restProps} element="h3" class={cn('mt-8 mb-4 text-xl sm:text-2xl', className)}>
	{@render children?.()}
</Heading>
