<script lang="ts">
	import { cn } from '@repo/ui';

	import Heading from './heading.svelte';
	import type { HeadingProps } from './types.js';
	let { children, class: className, ...restProps }: HeadingProps = $props();
</script>

<Heading {...restProps} element="h1" class={cn('mt-12 mb-4 text-3xl sm:text-4xl', className)}>
	{@render children?.()}
</Heading>
