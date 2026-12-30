<script lang="ts">
	import { cn } from '@repo/ui';

	import Heading from './heading.svelte';
	import type { HeadingProps } from './types.js';
	let { children, class: className, ...restProps }: HeadingProps = $props();
</script>

<Heading {...restProps} element="h4" class={cn('mt-6 mb-4 text-lg', className)}>
	{@render children?.()}
</Heading>
